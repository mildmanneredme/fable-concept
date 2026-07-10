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
  valueLabel,
  widthPct,
  tone,
}: {
  label: string;
  valueLabel: string;
  widthPct: number;
  tone: "accent" | "muted";
}) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
        <span className="t-ui" style={{ color: "var(--ink-secondary)" }}>{label}</span>
        <span className="t-ui tnum" style={{ color: "var(--ink)", fontWeight: 600 }}>{valueLabel}</span>
      </div>
      <div className="bar-track">
        <div
          className="bar-fill"
          style={{
            width: `${Math.max(6, widthPct)}%`,
            background: tone === "accent" ? "var(--accent)" : "var(--ink-tertiary)",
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
    const toHome = (v: number) => v / fx.thbPerUnit;
    const pct = (v: number) => Math.min(100, (v / axisMax) * 100);

    const savingsLow = Math.max(0, home.low - thaiHigh);
    const savingsHigh = Math.max(0, home.high - thaiLow);

    return {
      fx,
      thai: { low: thaiLow, high: thaiHigh, pct: pct(thaiHigh) },
      home: { low: home.low, high: home.high, pct: pct(home.high) },
      savings: { low: savingsLow, high: savingsHigh },
      toHome,
    };
  }, [bench, procKey, country]);

  return (
    <Exhibit
      id="savings"
      label="Savings estimator"
      title="An honest range — flights, hotel, and the visits nobody quotes."
      lede="No dashboard, no false precision. Pick a procedure and where you're travelling from; the estimate is a band, because an honest number is."
    >
      <div className="two-up" style={{ alignItems: "start" }}>
        <div className="card" style={{ padding: "clamp(1.4rem, 3vw, 1.8rem)" }}>
          <div style={{ display: "grid", gap: "1.1rem" }}>
            <label style={{ display: "grid", gap: "0.4rem" }}>
              <span className="t-ui" style={{ color: "var(--ink-secondary)" }}>Procedure</span>
              <select className="field" value={procKey} onChange={(e) => setProcKey(e.target.value)}>
                {bench?.procedures.map((p) => (
                  <option key={p.key} value={p.key}>{p.name}</option>
                ))}
              </select>
            </label>
            <label style={{ display: "grid", gap: "0.4rem" }}>
              <span className="t-ui" style={{ color: "var(--ink-secondary)" }}>Travelling from</span>
              <select className="field" value={country} onChange={(e) => setCountry(e.target.value as HomeCountry)}>
                {(Object.keys(COUNTRY_LABEL) as HomeCountry[]).map((c) => (
                  <option key={c} value={c}>{COUNTRY_LABEL[c]}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="disclosure" style={{ marginTop: "1.3rem" }}>
            {bench?.freshnessLabel}. {bench?.fxNote}
          </p>
        </div>

        <div className="card" style={{ padding: "clamp(1.4rem, 3vw, 1.8rem)" }}>
          {!result ? (
            <p className="t-small" style={{ color: "var(--ink-secondary)" }}>Loading benchmark…</p>
          ) : (
            <>
              {/* Stat-card pair */}
              <div style={{ display: "grid", gap: "0.85rem", gridTemplateColumns: "1fr 1fr" }}>
                <div className="stat-card">
                  <span className="stat-label">Thailand, all-in</span>
                  <span className="stat-value" style={{ fontSize: "clamp(1.25rem, 2.6vw, 1.6rem)" }}>
                    {money(result.toHome(result.thai.low), result.fx.symbol)}–{money(result.toHome(result.thai.high), result.fx.symbol)}
                  </span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Estimated savings</span>
                  <span className="stat-value" style={{ fontSize: "clamp(1.25rem, 2.6vw, 1.6rem)" }}>
                    {money(result.toHome(result.savings.low), result.fx.symbol)}–{money(result.toHome(result.savings.high), result.fx.symbol)}
                  </span>
                  <span className="trend trend-up" style={{ alignSelf: "flex-start" }}>you keep</span>
                </div>
              </div>

              {/* Blue bar comparison */}
              <div style={{ marginTop: "1.4rem", display: "grid", gap: "0.9rem" }}>
                <Bar
                  label={`Typical ${country} quote`}
                  valueLabel={`${money(result.toHome(result.home.low), result.fx.symbol)}–${money(result.toHome(result.home.high), result.fx.symbol)}`}
                  widthPct={result.home.pct}
                  tone="muted"
                />
                <Bar
                  label="Thailand, all-in"
                  valueLabel={`${money(result.toHome(result.thai.low), result.fx.symbol)}–${money(result.toHome(result.thai.high), result.fx.symbol)}`}
                  widthPct={result.thai.pct}
                  tone="accent"
                />
              </div>

              <p className="t-small" style={{ color: "var(--ink-secondary)", marginTop: "1.2rem" }}>
                All-in for Thailand already includes return flights, {money(result.toHome(bench!.stayTHB.hotelPerNightLow * bench!.stayTHB.nightsLow), result.fx.symbol)}+ of hotel, and {bench!.hiddenVisitsTHB.note.toLowerCase()}
              </p>
              <p className="disclosure" style={{ marginTop: "0.8rem" }}>
                Ranges for planning, not a quote. Flagged for your review — not medical or financial advice.
              </p>
            </>
          )}
        </div>
      </div>
    </Exhibit>
  );
}
