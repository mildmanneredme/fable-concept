"use client";

import { useState } from "react";
import { recordedAnalysis, recordedComparison } from "@/lib/dataSource";
import { Exhibit } from "@/components/site/Exhibit";
import { ComparisonTable } from "@/components/ledger/ComparisonTable";
import { TrueCostDelta } from "@/components/ledger/TrueCostDelta";
import { CopilotPanel } from "@/components/ledger/CopilotPanel";

/**
 * EXHIBIT D — True-Cost deep-dive. The three fictional Bangkok quotes aligned on
 * normalized procedures (red missing cells), the cheapest-looking quote audited
 * to its true cost, and the consultation copilot ("Prepare for the consultation").
 *
 * This is a static exhibit of the canonical case, so it renders from B1's
 * RECORDED real-Gemini outputs (deterministic, no live calls on page load). The
 * copilot below still fires a live gemini-pro call when the reader asks for it.
 */
export function TrueCostDeepDive() {
  const [comparison] = useState(() => recordedComparison());
  const [cheapest] = useState(() => recordedAnalysis("s2"));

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
