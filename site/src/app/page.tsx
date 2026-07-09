import { Header } from "@/components/site/Header";
import { HeroSection } from "@/components/hero/HeroSection";
import { ConflictStory } from "@/components/story/ConflictStory";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { TrueCostDeepDive } from "@/components/sections/TrueCostDeepDive";
import { Dossiers } from "@/components/sections/Dossiers";
import { SavingsCalculator } from "@/components/sections/SavingsCalculator";
import { AftercareBridge } from "@/components/sections/AftercareBridge";
import { Pricing } from "@/components/sections/Pricing";
import { FounderTrust } from "@/components/sections/FounderTrust";
import { Faq } from "@/components/sections/Faq";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <a href="#analyzer" className="skip-link">Skip to the quote analyzer</a>
      <Header />
      <main id="top">
        {/* A — Hero + live analyzer */}
        <HeroSection />
        {/* B — The Conflict (scroll story mount point / stacked-poster fallback) */}
        <ConflictStory />
        {/* C — How it works */}
        <HowItWorks />
        {/* D — True-Cost deep-dive */}
        <TrueCostDeepDive />
        {/* E — Verified dossiers */}
        <Dossiers />
        {/* F — Savings calculator */}
        <SavingsCalculator />
        {/* G — Aftercare bridge + Records bridge */}
        <AftercareBridge />
        {/* H — Pricing */}
        <Pricing />
        {/* I — Founder / trust */}
        <FounderTrust />
        {/* J — FAQ + disclosures */}
        <Faq />
      </main>
      {/* K — Footer */}
      <Footer />
    </>
  );
}
