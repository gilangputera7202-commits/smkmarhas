import CurriculumSection from "@/components/CurriculumSection";
import FacilitiesSection from "@/components/FacilitiesSection";
import FaqSection from "@/components/FaqSection";
import HeroSection from "@/components/HeroSection";
import HomeAchievementsSection from "@/components/HomeAchievementsSection";
import JsonLd, { buildOrganizationJsonLd } from "@/components/JsonLd";
import PartnersMarqueeSection from "@/components/PartnersMarqueeSection";
import PrincipalWelcomeSection from "@/components/PrincipalWelcomeSection";
import ProgramsShowcaseSection from "@/components/ProgramsShowcaseSection";
import ReusableEmbedShowcase from "@/components/ReusableEmbedShowcase";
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
      <ReusableEmbedShowcase
        pageKey="home"
        eyebrow="Instagram Reels & Video"
        title="Sorotan Kegiatan & Info SPMB @marhasupdate"
        subtitle="Cuplikan profil jurusan, karya praktik siswa, dan informasi terbaru SMK Marhas Margahayu."
        maxItems={4}
      />
      <FaqSection />
    </main>
  );
}
