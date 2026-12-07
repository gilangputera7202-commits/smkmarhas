import CurriculumSection from "@/components/CurriculumSection";
import FacilitiesSection from "@/components/FacilitiesSection";
import FaqSection from "@/components/FaqSection";
import HeroSection from "@/components/HeroSection";
import HomeAchievementsSection from "@/components/HomeAchievementsSection";
import JsonLd, { buildOrganizationJsonLd } from "@/components/JsonLd";
import PartnersMarqueeSection from "@/components/PartnersMarqueeSection";
import PrincipalWelcomeSection from "@/components/PrincipalWelcomeSection";
import ProgramsShowcaseSection from "@/components/ProgramsShowcaseSection";
import TestimonialsSection from "@/components/TestimonialsSection";

export default function Home() {
  return (
    <main className="min-h-screen w-full">
      <JsonLd data={buildOrganizationJsonLd()} />
      <HeroSection />
      <PrincipalWelcomeSection />
      <ProgramsShowcaseSection />
      <CurriculumSection />
      <FacilitiesSection />
      <HomeAchievementsSection />
      <PartnersMarqueeSection />
      <TestimonialsSection />
      <FaqSection />
    </main>
  );
}
