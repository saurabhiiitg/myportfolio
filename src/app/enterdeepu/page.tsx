import { AdminDashboard } from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export default async function EnterDeepuPage() {
  const authenticated = await isAdminAuthenticated();
  const data = authenticated ? await getPortfolioData() : null;

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialData={data}
    />
  );
}
