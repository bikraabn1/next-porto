import LandingPage from "./components/layout/landing-page/LandingPage";
import { getProjects } from "./public/datas/projects";
import { getExperiences } from "./public/datas/experiences";
import { getPageSettings, getFeatureSettings, HomePageSettings, CapabilityGroup } from "./public/datas/pages";

export default async function Home() {
  const [projects, homeSettings, experiences, capabilities, features] = await Promise.all([
    getProjects(),
    getPageSettings<HomePageSettings>("home"),
    getExperiences(),
    getPageSettings<CapabilityGroup[]>("capabilities"),
    getFeatureSettings(),
  ]);

  return (
    <>
      <LandingPage
        features={features}
        initialProjects={projects}
        pageSettings={homeSettings || undefined}
        experiences={experiences}
        capabilities={capabilities || undefined}
      />
    </>
  );
}

