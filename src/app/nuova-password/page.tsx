import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NewPasswordPage } from "@/features/auth/components/new-password-page";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Nuova password | Chess Studio",
};

export default async function NuovaPasswordPage() {
  if (!isSupabaseConfigured()) redirect("/accedi");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/accedi");
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    redirect("/accedi?error=recovery-expired&next=%2Fnuova-password");
  }
  return <NewPasswordPage />;
}
