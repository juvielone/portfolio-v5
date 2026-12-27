import SiteHeader from "@/components/portfolio/SiteHeader";
import AboutSection from "@/components/portfolio/AboutSection";
import ExperienceSection from "@/components/portfolio/ExperienceSection";
import ProjectsSection from "@/components/portfolio/ProjectsSection";
import ContactSection from "@/components/portfolio/ContactSection";
import IntroLoader from "@/components/portfolio/IntroLoader";
import BackgroundSwitcher from "@/components/portfolio/BackgroundSwitcher";
import { SITE_NAME, SITE_ROLE, SITE_URL } from "@/content/site";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  alternateName: "Juvie Lagos",
  jobTitle: SITE_ROLE,
  url: SITE_URL,
  image: `${SITE_URL}/hero/profile.png`,
  address: { "@type": "PostalAddress", addressLocality: "Sydney", addressCountry: "AU" },
};

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <IntroLoader />
      <BackgroundSwitcher />
      <SiteHeader />
      <div className="relative z-10 mx-auto max-w-[42rem] px-6">
        <main>
          <AboutSection />
          <ExperienceSection />
          <ProjectsSection />
          <ContactSection />
        </main>
        <footer className="mt-24 border-t py-8 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Juvie Lagos · Built with care in Sydney
        </footer>
      </div>
    </div>
  );
}
