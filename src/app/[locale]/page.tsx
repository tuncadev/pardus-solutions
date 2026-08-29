import { SiteShell } from "@/components/layout/site-shell";
import { HomepageCaseStudies } from "@/components/sections/homepage-case-studies";
import { HomepageHero } from "@/components/sections/homepage-hero";

export default function HomePage() {
  return (
    <SiteShell activeTab="home">
      <div className="w-full">
        <HomepageHero />
        <HomepageCaseStudies />
      </div>
    </SiteShell>
  );
}
