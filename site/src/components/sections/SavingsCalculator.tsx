"use client";

import { useEffect, useMemo, useState } from "react";
import type { SavingsBenchmark, HomeCountry } from "@/lib/uiTypes";
import { getBenchmarks } from "@/lib/dataSource";
import { money } from "@/lib/format";
import { Exhibit } from "@/components/site/Exhibit";

const COUNTRY_LABEL: Record<HomeCountry, string> = {
  US: "United States",
  UK: "United Kingdom",
  AU: "Australia",
};

function Bar({
  label,
  lowPct,
  highPct,
  color,
  valueLabel,
}: {
  label: string;
  lowPct: number;
  highPct: number;
  color: string;
  valueLabel: string;
}) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
        <span className="font-mono t-small" style={{ color: "var(--ink)" }}>{label}</span>
        <span className="font-mono t-small" style={{ color: "var(--ink-soft)" }}>{valueLabel}</span>
      </div>
      <div style={{ position: "relative", height: 14, background: "var(--paper-3)", borderRadius: 2 }}>
        <div
          style={{
            position: "absolute",
            left: `${lowPct}%`,
            width: `${Math.max(1.5, highPct - lowPct)}%`,
            top: 0,
            bottom: 0,
            background: color,
            borderRadius: 2,
          }}
        />
      </div>
    </div>
  );
}

export function SavingsCalculator() {
  const [bench, setBench] = useState<SavingsBenchmark | null>(null);
  const [procKey, setProcKey] = useState("two_implant_crown");
  const [country, setCountry] = useState<HomeCountry>("US");

  useEffect(() => {
    getBenchmarks().then(setBench);
  }, []);

  const result = useMemo(() => {
    if (!bench) return null;
    const proc = bench.procedures.find((p) => p.key === procKey) ?? bench.procedures[0];
    const travel = bench.travelTHB[country];
    const stay = bench.stayTHB;
    const hidden = bench.hiddenVisitsTHB;
    const fx = bench.fx[country];

    const thaiLow = proc.thailandTHB.low + travel.flightsLow + stay.hotelPerNightLow * stay.nightsLow + hidden.low;
    const thaiHigh = proc.thailandTHB.high + travel.flightsHigh + stay.hotelPerNightHigh * stay.nightsHigh + hidden.high;
    const home = proc.homeTHB[country];

    const axisMax = home.high;
    const toHome = (thb: number) => thb / fx.thbPerUnit;
    const pct = (thb: number) => Math.min(100, (thb / axisMax) * 100);

    const savingsLow = Math.max(0, home.low - thaiHigh);
    const savingsHigh = Math.max(0, home.high - thaiLow);

    return {
      fx,
      thai: { low: thaiLow, high: thaiHigh, lowPct: pct(thaiLow), highPct: pct(thaiHigh) },
      home: { low: home.low, high: home.high, lowPct: pct(home.low), highPct: pct(home.high) },
      savings: { low: savingsLow, high: savingsHigh },
      toHome,
    };
  }, [bench, procKey, country]);

  return (
    <Exhibit
      id="savings"
      letter="F"
      label="Savings estimator"
      title="An honest range — flights, hotel, and the visits nobody quotes."
      lede="No dashboard, no false precision. Pick a procedure and where you're travelling from; the estimate is a band, because an honest number is."
    >
      <div className="two-up" style={{ alignItems: "start" }}>
        <div className="paper-card" style={{ padding: "clamp(1.4rem, 3vw, 2rem)" }}>
          <div style={{ display: "grid", gap: "1.2rem" }}>
            <label style={{ display: "grid", gap: "0.4rem" }}>
              <span className="t-eyebrow">Procedure</span>
              <select
                value={procKey}
                onChange={(e) => setProcKey(e.target.value)}
                style={selectStyle}
              >
                {bench?.procedures.map((p) => (
                  <option key={p.key} value={p.key}>{p.name}</option>
                ))}
              </select>
            </label>
            <label style={{ display: "grid", gap: "0.4rem" }}>
              <span className="t-eyebrow">Travelling from</span>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value as HomeCountry)}
                style={selectStyle}
              >
                {(Object.keys(COUNTRY_LABEL) as HomeCountry[]).map((c) => (
                  <option key={c} value={c}>{COUNTRY_LABEL[c]}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="disclosure" style={{ marginTop: "1.4rem" }}>
            {bench?.freshnessLabel}. {bench?.fxNote}
          </p>
        </div>

        <div className="paper-raised" style={{ padding: "clamp(1.4rem, 3vw, 2rem)" }}>
          {!result ? (
            <p className="font-mono t-small" style={{ color: "var(--ink-soft)" }}>Loading benchmark…</p>
          ) : (
            <>
              <div style={{ display: "grid", gap: "1.3rem" }}>
                <Bar
                  label={`Typical ${country} quote`}
                  lowPct={result.home.lowPct}
                  highPct={result.home.highPct}
                  color="var(--ink-soft)"
                  valueLabel={`${money(result.toHome(result.home.low), result.fx.symbol)}–${money(result.toHome(result.home.high), result.fx.symbol)}`}
                />
                <Bar
                  label="Thailand, all-in"
                  lowPct={result.thai.lowPct}
                  highPct={result.thai.highPct}
                  color="var(--jade)"
                  valueLabel={`${money(result.toHome(result.thai.low), result.fx.symbol)}–${money(result.toHome(result.thai.high), result.fx.symbol)}`}
                />
              </div>

              <div className="paper-card" style={{ marginTop: "1.6rem", padding: "1.1rem 1.3rem", background: "var(--jade-tint)" }}>
                <p className="t-eyebrow" style={{ marginBottom: "0.5rem" }}>Estimated savings</p>
                <p className="font-display" style={{ fontSize: "clamp(1.75rem, 4vw, 2.4rem)", color: "var(--jade)", fontWeight: 460, lineHeight: 1 }}>
                  {money(result.toHome(result.savings.low), result.fx.symbol)}–{money(result.toHome(result.savings.high), result.fx.symbol)}
                </p>
                <p className="t-small" style={{ color: "var(--ink-soft)", marginTop: "0.6rem" }}>
                  All-in for Thailand already includes return flights, {money(result.toHome(bench!.stayTHB.hotelPerNightLow * bench!.stayTHB.nightsLow), result.fx.symbol)}+ of hotel, and {bench!.hiddenVisitsTHB.note.toLowerCase()}
                </p>
              </div>
              <p className="disclosure" style={{ marginTop: "1rem" }}>
                Ranges for planning, not a quote. Flagged for your review — not medical or financial advice.
              </p>
            </>
          )}
        </div>
      </div>
    </Exhibit>
  );
}

const selectStyle: React.CSSProperties = {
  fontFamily: "var(--font-sans), system-ui, sans-serif",
  fontSize: "1rem",
  padding: "0.7rem 0.8rem",
  borderRadius: "2px",
  border: "1px solid var(--hairline)",
  background: "var(--paper)",
  color: "var(--ink)",
  appearance: "none",
  width: "100%",
};
