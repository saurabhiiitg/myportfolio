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
  type BuiltinSectionId,
  type CustomSection,
  type CustomSectionItem,
  type ExperienceItem,
  type ProjectItem,
  type SectionCustomTab,
  type SkillCategory,
} from "@/data/portfolio";
import { getSupabaseAdmin } from "./supabase-server";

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
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return defaults;
  }

  try {
    const [
      profileRes,
      expRes,
      projRes,
      skillsRes,
      achRes,
      customSecRes,
      customSecItemsRes,
      tabsRes,
      tabItemsRes,
      settingsRes,
    ] = await Promise.all([
      supabase.from("portfolio_profile").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("portfolio_experiences")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_projects")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_skill_categories")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_achievements")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_custom_sections")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_custom_section_items")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_section_custom_tabs")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_section_custom_tab_items")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("portfolio_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

    if (profileRes.error) {
      return defaults;
    }

    // Seed Supabase tables on first run if profile row does not exist yet
    if (!profileRes.data) {
      await savePortfolioData(defaults);
      return defaults;
    }

    const p = profileRes.data;
    const loadedPersonal: typeof personalInfo = {
      name: p.name,
      shortName: p.short_name,
      title: p.title,
      location: p.location,
      email: p.email,
      resumePath: p.resume_path,
      availabilityText: p.availability_text,
      education: {
        institution: p.education_institution,
        degree: p.education_degree,
        duration: p.education_duration,
      },
      social: {
        github: p.social_github,
        linkedin: p.social_linkedin,
        leetcode: p.social_leetcode,
        codeforces: p.social_codeforces,
      },
    };

    const loadedHero: typeof heroContent = {
      headline: p.hero_headline,
      intro: p.hero_intro,
      supporting: p.hero_supporting,
    };

    const loadedAbout: typeof aboutContent = {
      paragraphs: Array.isArray(p.about_paragraphs) ? p.about_paragraphs : [],
    };

    const loadedExperiences: ExperienceItem[] = (expRes.data ?? []).map((e) => ({
      id: e.id,
      company: e.company,
      monogram: e.monogram,
      logoUrl: e.logo_url ?? undefined,
      role: e.role,
      kind: e.kind === "open-source" ? "open-source" : "work",
      duration: e.duration,
      location: e.location,
      accent: e.accent,
      responsibilities: Array.isArray(e.responsibilities)
        ? e.responsibilities
        : [],
    }));

    const allProjRows = projRes.data ?? [];
    const loadedFeatured: ProjectItem[] = allProjRows
      .filter((row) => row.is_featured)
      .map((row) => ({
        id: row.id,
        title: row.title,
        subtitle: row.subtitle,
        description: row.description,
        date: row.project_date,
        dateLabel: row.date_label,
        categories: Array.isArray(row.categories) ? row.categories : [],
        languages: Array.isArray(row.languages) ? row.languages : [],
        techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
        features: Array.isArray(row.features) ? row.features : [],
        githubUrl: row.github_url ?? null,
        liveUrl: row.live_url ?? null,
        isLive: Boolean(row.is_live),
        accent:
          row.accent === "violet" || row.accent === "cyan" ? row.accent : "blue",
      }));

    const loadedAdditional: AdditionalProjectItem[] = allProjRows
      .filter((row) => !row.is_featured)
      .map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        date: row.project_date,
        dateLabel: row.date_label,
        categories: Array.isArray(row.categories) ? row.categories : [],
        languages: Array.isArray(row.languages) ? row.languages : [],
        techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
        githubUrl: row.github_url ?? null,
        liveUrl: row.live_url ?? null,
        isLive: Boolean(row.is_live),
      }));

    const loadedSkills: SkillCategory[] = (skillsRes.data ?? []).map((s) => ({
      id: s.id,
      label: s.label,
      skills: Array.isArray(s.skills) ? s.skills : [],
    }));

    const loadedAchievements: AchievementStat[] = (achRes.data ?? []).map(
      (a) => ({
        id: a.id,
        platform: a.platform,
        metric: a.metric,
        badge: a.badge,
        highlights: Array.isArray(a.highlights) ? a.highlights : [],
        profileUrl: a.profile_url ?? null,
        profileLabel: a.profile_label ?? null,
      })
    );

    const customItemsBySection = new Map<string, CustomSectionItem[]>();
    (customSecItemsRes.data ?? []).forEach((item) => {
      const list = customItemsBySection.get(item.section_id) ?? [];
      const rawId = item.id as string;
      const prefix = `${item.tab_id}::`;
      list.push({
        id: rawId.startsWith(prefix) ? rawId.slice(prefix.length) : rawId,
        title: item.title,
        subtitle: item.subtitle ?? "",
        badge: item.badge ?? "",
        description: item.description,
        tags: Array.isArray(item.tags) ? item.tags : [],
        linkUrl: item.link_url ?? null,
        linkLabel: item.link_label ?? null,
      });
      customItemsBySection.set(item.section_id, list);
    });

    const loadedCustomSections: CustomSection[] = (
      customSecRes.data ?? []
    ).map((sec) => ({
      id: sec.id,
      eyebrow: sec.eyebrow,
      title: sec.title,
      description: sec.description,
      items: customItemsBySection.get(sec.id) ?? [],
    }));

    const tabItemsByTab = new Map<string, CustomSectionItem[]>();
    (tabItemsRes.data ?? []).forEach((item) => {
      const list = tabItemsByTab.get(item.tab_id) ?? [];
      const rawId = item.id as string;
      const prefix = `${item.tab_id}::`;
      list.push({
        id: rawId.startsWith(prefix) ? rawId.slice(prefix.length) : rawId,
        title: item.title,
        subtitle: item.subtitle ?? "",
        badge: item.badge ?? "",
        description: item.description,
        tags: Array.isArray(item.tags) ? item.tags : [],
        linkUrl: item.link_url ?? null,
        linkLabel: item.link_label ?? null,
      });
      tabItemsByTab.set(item.tab_id, list);
    });

    const loadedSectionTabs: SectionCustomTab[] = (tabsRes.data ?? []).map(
      (tab) => ({
        id: tab.id,
        sectionId: tab.section_id as BuiltinSectionId,
        label: tab.label,
        items: tabItemsByTab.get(tab.id) ?? [],
      })
    );

    return {
      personalInfo: loadedPersonal,
      heroContent: loadedHero,
      aboutContent: loadedAbout,
      experiences: loadedExperiences,
      featuredProjects: loadedFeatured,
      additionalProjects: loadedAdditional,
      skillCategories: loadedSkills,
      achievementStats: loadedAchievements,
      customSections: loadedCustomSections,
      sectionCustomTabs: loadedSectionTabs,
      hiddenSections: Array.isArray(settingsRes.data?.hidden_sections)
        ? settingsRes.data.hidden_sections
        : [],
    };
  } catch {
    return defaults;
  }
}

export async function savePortfolioData(data: PortfolioData): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local."
    );
  }

  const profileRow = {
    id: 1,
    name: data.personalInfo.name,
    short_name: data.personalInfo.shortName,
    title: data.personalInfo.title,
    location: data.personalInfo.location,
    email: data.personalInfo.email,
    resume_path: data.personalInfo.resumePath,
    availability_text: data.personalInfo.availabilityText,
    education_institution: data.personalInfo.education.institution,
    education_degree: data.personalInfo.education.degree,
    education_duration: data.personalInfo.education.duration,
    social_github: data.personalInfo.social.github,
    social_linkedin: data.personalInfo.social.linkedin,
    social_leetcode: data.personalInfo.social.leetcode,
    social_codeforces: data.personalInfo.social.codeforces,
    hero_headline: data.heroContent.headline,
    hero_intro: data.heroContent.intro,
    hero_supporting: data.heroContent.supporting,
    about_paragraphs: data.aboutContent.paragraphs,
    updated_at: new Date().toISOString(),
  };

  const { error: profileErr } = await supabase
    .from("portfolio_profile")
    .upsert(profileRow, { onConflict: "id" });
  if (profileErr) throw new Error(profileErr.message);

  const { error: settingsErr } = await supabase
    .from("portfolio_settings")
    .upsert(
      { id: 1, hidden_sections: data.hiddenSections ?? [] },
      { onConflict: "id" }
    );
  if (settingsErr) throw new Error(settingsErr.message);

  // Sync collection tables
  await supabase.from("portfolio_experiences").delete().neq("id", "");
  if (data.experiences.length > 0) {
    const { error } = await supabase.from("portfolio_experiences").insert(
      data.experiences.map((e, idx) => ({
        id: e.id,
        sort_order: idx,
        company: e.company,
        monogram: e.monogram,
        logo_url: e.logoUrl ?? null,
        role: e.role,
        kind: e.kind ?? "work",
        duration: e.duration,
        location: e.location,
        accent: e.accent,
        responsibilities: e.responsibilities,
      }))
    );
    if (error) throw new Error(error.message);
  }

  await supabase.from("portfolio_projects").delete().neq("id", "");
  const projectRows = [
    ...data.featuredProjects.map((p, idx) => ({
      id: p.id,
      sort_order: idx,
      is_featured: true,
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      project_date: p.date,
      date_label: p.dateLabel,
      categories: p.categories,
      languages: p.languages,
      tech_stack: p.techStack,
      features: p.features,
      github_url: p.githubUrl,
      live_url: p.liveUrl,
      is_live: p.isLive ?? Boolean(p.liveUrl),
      accent: p.accent,
    })),
    ...data.additionalProjects.map((p, idx) => ({
      id: p.id,
      sort_order: data.featuredProjects.length + idx,
      is_featured: false,
      title: p.title,
      subtitle: p.categories.join(" · "),
      description: p.description,
      project_date: p.date,
      date_label: p.dateLabel,
      categories: p.categories,
      languages: p.languages,
      tech_stack: p.techStack,
      features: [],
      github_url: p.githubUrl,
      live_url: p.liveUrl ?? null,
      is_live: p.isLive ?? Boolean(p.liveUrl),
      accent: "blue",
    })),
  ];
  if (projectRows.length > 0) {
    const { error } = await supabase
      .from("portfolio_projects")
      .insert(projectRows);
    if (error) throw new Error(error.message);
  }

  await supabase.from("portfolio_skill_categories").delete().neq("id", "");
  if (data.skillCategories.length > 0) {
    const { error } = await supabase.from("portfolio_skill_categories").insert(
      data.skillCategories.map((s, idx) => ({
        id: s.id,
        sort_order: idx,
        label: s.label,
        skills: s.skills,
      }))
    );
    if (error) throw new Error(error.message);
  }

  await supabase.from("portfolio_achievements").delete().neq("id", "");
  if (data.achievementStats.length > 0) {
    const { error } = await supabase.from("portfolio_achievements").insert(
      data.achievementStats.map((a, idx) => ({
        id: a.id,
        sort_order: idx,
        platform: a.platform,
        metric: a.metric,
        badge: a.badge,
        highlights: a.highlights,
        profile_url: a.profileUrl,
        profile_label: a.profileLabel,
      }))
    );
    if (error) throw new Error(error.message);
  }

  await supabase.from("portfolio_custom_sections").delete().neq("id", "");
  if (data.customSections.length > 0) {
    const { error: secErr } = await supabase
      .from("portfolio_custom_sections")
      .insert(
        data.customSections.map((sec, idx) => ({
          id: sec.id,
          sort_order: idx,
          eyebrow: sec.eyebrow,
          title: sec.title,
          description: sec.description,
        }))
      );
    if (secErr) throw new Error(secErr.message);

    const customItemRows = data.customSections.flatMap((sec) =>
      sec.items.map((item, idx) => ({
        id: item.id,
        section_id: sec.id,
        sort_order: idx,
        title: item.title,
        subtitle: item.subtitle ?? null,
        badge: item.badge ?? null,
        description: item.description,
        tags: item.tags,
        link_url: item.linkUrl,
        link_label: item.linkLabel,
      }))
    );
    if (customItemRows.length > 0) {
      const { error: itemErr } = await supabase
        .from("portfolio_custom_section_items")
        .insert(customItemRows);
      if (itemErr) throw new Error(itemErr.message);
    }
  }

  await supabase.from("portfolio_section_custom_tabs").delete().neq("id", "");
  const tabs = data.sectionCustomTabs ?? [];
  if (tabs.length > 0) {
    const { error: tabErr } = await supabase
      .from("portfolio_section_custom_tabs")
      .insert(
        tabs.map((tab, idx) => ({
          id: tab.id,
          sort_order: idx,
          section_id: tab.sectionId,
          label: tab.label,
        }))
      );
    if (tabErr) throw new Error(tabErr.message);

    const tabItemRows = tabs.flatMap((tab) =>
      tab.items.map((item, idx) => ({
        id: `${tab.id}::${item.id}`,
        tab_id: tab.id,
        sort_order: idx,
        title: item.title,
        subtitle: item.subtitle ?? null,
        badge: item.badge ?? null,
        description: item.description,
        tags: item.tags,
        link_url: item.linkUrl,
        link_label: item.linkLabel,
      }))
    );
    if (tabItemRows.length > 0) {
      const { error: tabItemErr } = await supabase
        .from("portfolio_section_custom_tab_items")
        .insert(tabItemRows);
      if (tabItemErr) throw new Error(tabItemErr.message);
    }
  }
}
