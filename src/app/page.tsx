import { SiteShell } from "@/components/layout/site-shell";
import { HomepageIntro } from "@/components/sections/homepage-intro";

export default function Home() {
  return <SiteShell intro={<HomepageIntro />} />;
}
