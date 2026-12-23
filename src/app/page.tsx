import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { ExperienceTimeline } from "@/components/ExperienceTimeline";
import { Projects } from "@/components/Projects";
import { Skills } from "@/components/Skills";
import { Achievements } from "@/components/Achievements";
import { CustomSections } from "@/components/CustomSections";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { getPortfolioData } from "@/lib/portfolio-store";
import type { BuiltinSectionId } from "@/data/portfolio";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPortfolioData();
  const hidden = new Set(data.hiddenSections ?? []);
  const customTabs = data.sectionCustomTabs ?? [];
  const tabsFor = (id: BuiltinSectionId) =>
    customTabs.filter((tab) => tab.sectionId === id);

  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar hiddenSections={data.hiddenSections ?? []} />
      <main className="flex-1">
        <Hero personal={data.personalInfo} hero={data.heroContent} />
        {!hidden.has("about") ? (
          <About
            about={data.aboutContent}
            personal={data.personalInfo}
            customTabs={tabsFor("about")}
          />
        ) : null}
        {!hidden.has("experience") ? (
          <ExperienceTimeline
            items={data.experiences}
            customTabs={tabsFor("experience")}
          />
        ) : null}
        {!hidden.has("projects") ? (
          <Projects
            featured={data.featuredProjects}
            additional={data.additionalProjects}
            customTabs={tabsFor("projects")}
          />
        ) : null}
        {!hidden.has("skills") ? (
          <Skills
            categories={data.skillCategories}
            customTabs={tabsFor("skills")}
          />
        ) : null}
        {!hidden.has("achievements") ? (
          <Achievements
            stats={data.achievementStats}
            customTabs={tabsFor("achievements")}
          />
        ) : null}
        <CustomSections sections={data.customSections} />
        {!hidden.has("contact") ? (
          <Contact
            personal={data.personalInfo}
            customTabs={tabsFor("contact")}
          />
        ) : null}
      </main>
      <Footer
        personal={data.personalInfo}
        hiddenSections={data.hiddenSections ?? []}
      />
    </div>
  );
}
