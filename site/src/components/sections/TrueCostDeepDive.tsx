"use client";

import { useEffect, useState } from "react";
import type { QuoteAnalysis, QuoteComparison } from "@/lib/types";
import { analyzeSample, compareQuotes } from "@/lib/dataSource";
import { Exhibit } from "@/components/site/Exhibit";
import { ComparisonTable } from "@/components/ledger/ComparisonTable";
import { TrueCostDelta } from "@/components/ledger/TrueCostDelta";
import { CopilotPanel } from "@/components/ledger/CopilotPanel";

/**
 * EXHIBIT D — True-Cost deep-dive. The three fictional Bangkok quotes aligned on
 * normalized procedures (red missing cells), the cheapest-looking quote audited
 * to its true cost, and the consultation copilot ("Prepare for the consultation").
 */
export function TrueCostDeepDive() {
  const [comparison, setComparison] = useState<QuoteComparison | null>(null);
  const [cheapest, setCheapest] = useState<QuoteAnalysis | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [a1, a2, a3] = await Promise.all([
        analyzeSample("s1"),
        analyzeSample("s2"),
        analyzeSample("s3"),
      ]);
      if (!alive) return;
      setCheapest(a2);
      setComparison(await compareQuotes([a1, a2, a3]));
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Exhibit
      id="true-cost"
      letter="D"
      label="True-cost"
      title="What the quote shows vs. what you'll actually pay."
      lede="The same case — two upper-molar implants and crowns — quoted by three fictional Bangkok clinics, lined up on the items that actually move the price."
    >
      {!comparison ? (
        <p className="font-mono t-small" style={{ color: "var(--ink-soft)" }}>Aligning the three quotes…</p>
      ) : (
        <ComparisonTable comparison={comparison} />
      )}

      <div className="two-up" style={{ marginTop: "3rem", alignItems: "start" }}>
        <div>
          <p className="t-eyebrow" style={{ marginBottom: "1rem" }}>The cheapest-looking quote, audited</p>
          <p className="t-body" style={{ color: "var(--ink-soft)", maxWidth: "46ch", marginBottom: "1.4rem" }}>
            Sukhumvit 33 is the lowest number on paper. Here is what it never priced.
          </p>
          {cheapest && (
            <TrueCostDelta
              quotedTHB={cheapest.trueCost.quotedTHB}
              missingLowTHB={cheapest.trueCost.estimatedMissingTHB.lowTHB}
              missingHighTHB={cheapest.trueCost.estimatedMissingTHB.highTHB}
              assumptions={cheapest.trueCost.estimatedMissingTHB.assumptions}
            />
          )}
        </div>
        <div>
          {cheapest && <CopilotPanel analysis={cheapest} />}
        </div>
      </div>
    </Exhibit>
  );
}
