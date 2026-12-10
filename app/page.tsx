import LandingPage from "./components/layout/landing-page/LandingPage";
import { getProjects } from "./public/datas/projects";
import { getExperiences } from "./public/datas/experiences";
import { getPageSettings, getFeatureSettings, HomePageSettings, CapabilityGroup, PortfolioSkills } from "./public/datas/pages";

export default async function Home() {
  const [projects, homeSettings, experiences, capabilities, features, skills] = await Promise.all([
    getProjects(),
    getPageSettings<HomePageSettings>("home"),
    getExperiences(),
    getPageSettings<CapabilityGroup[]>("capabilities"),
    getFeatureSettings(),
    getPageSettings<PortfolioSkills>('skills'),
  ]);

  return (
    <>
      <LandingPage
        features={features}
        initialProjects={projects}
        pageSettings={homeSettings || undefined}
        experiences={experiences}
        capabilities={capabilities || undefined}
        skills={skills || undefined}
      />
    </>
  );
}

