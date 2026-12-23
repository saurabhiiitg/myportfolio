import fs from "node:fs/promises";
import path from "node:path";
import {
  aboutContent,
  achievementStats,
  additionalProjects,
  customSections,
  experiences,
  featuredProjects,
  heroContent,
  personalInfo,
  sectionCustomTabs,
  skillCategories,
  type AchievementStat,
  type AdditionalProjectItem,
  type CustomSection,
  type ExperienceItem,
  type ProjectItem,
  type SectionCustomTab,
  type SkillCategory,
} from "@/data/portfolio";

export interface PortfolioData {
  personalInfo: typeof personalInfo;
  heroContent: typeof heroContent;
  aboutContent: typeof aboutContent;
  experiences: ExperienceItem[];
  featuredProjects: ProjectItem[];
  additionalProjects: AdditionalProjectItem[];
  skillCategories: SkillCategory[];
  achievementStats: AchievementStat[];
  customSections: CustomSection[];
  sectionCustomTabs?: SectionCustomTab[];
  hiddenSections?: string[];
}

const DATA_FILE_PATH = path.join(process.cwd(), "data", "portfolio.json");

export function getDefaultPortfolioData(): PortfolioData {
  return {
    personalInfo,
    heroContent,
    aboutContent,
    experiences,
    featuredProjects,
    additionalProjects,
    skillCategories,
    achievementStats,
    customSections,
    sectionCustomTabs,
    hiddenSections: [],
  };
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const defaults = getDefaultPortfolioData();
  try {
    const raw = await fs.readFile(DATA_FILE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      personalInfo: { ...defaults.personalInfo, ...parsed.personalInfo },
      heroContent: { ...defaults.heroContent, ...parsed.heroContent },
      aboutContent: { ...defaults.aboutContent, ...parsed.aboutContent },
      experiences: Array.isArray(parsed.experiences)
        ? parsed.experiences
        : defaults.experiences,
      featuredProjects: Array.isArray(parsed.featuredProjects)
        ? parsed.featuredProjects
        : defaults.featuredProjects,
      additionalProjects: Array.isArray(parsed.additionalProjects)
        ? parsed.additionalProjects
        : defaults.additionalProjects,
      skillCategories: Array.isArray(parsed.skillCategories)
        ? parsed.skillCategories
        : defaults.skillCategories,
      achievementStats: Array.isArray(parsed.achievementStats)
        ? parsed.achievementStats
        : defaults.achievementStats,
      customSections: Array.isArray(parsed.customSections)
        ? parsed.customSections
        : defaults.customSections,
      sectionCustomTabs: Array.isArray(parsed.sectionCustomTabs)
        ? parsed.sectionCustomTabs
        : defaults.sectionCustomTabs,
      hiddenSections: Array.isArray(parsed.hiddenSections)
        ? parsed.hiddenSections
        : [],
    };
  } catch {
    return defaults;
  }
}

export async function savePortfolioData(data: PortfolioData): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(data, null, 2), "utf8");
}
