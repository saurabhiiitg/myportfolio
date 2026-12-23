import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getPortfolioData,
  savePortfolioData,
  type PortfolioData,
} from "@/lib/portfolio-store";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getPortfolioData();
  return NextResponse.json(data);
}

export async function PUT(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = (await request.json()) as PortfolioData;
    if (
      !payload ||
      !payload.personalInfo ||
      !payload.heroContent ||
      !payload.aboutContent ||
      !Array.isArray(payload.experiences) ||
      !Array.isArray(payload.featuredProjects) ||
      !Array.isArray(payload.additionalProjects) ||
      !Array.isArray(payload.skillCategories) ||
      !Array.isArray(payload.achievementStats)
    ) {
      return NextResponse.json(
        { error: "Invalid portfolio payload structure." },
        { status: 400 }
      );
    }

    await savePortfolioData({
      ...payload,
      customSections: Array.isArray(payload.customSections)
        ? payload.customSections
        : [],
      sectionCustomTabs: Array.isArray(payload.sectionCustomTabs)
        ? payload.sectionCustomTabs
        : [],
      hiddenSections: Array.isArray(payload.hiddenSections)
        ? payload.hiddenSections
        : [],
    });
    revalidatePath("/");
    return NextResponse.json({ saved: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save portfolio data.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
