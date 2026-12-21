import type { Metadata } from "next";
import { AuthPage } from "@/features/auth/components/auth-page";
import { isSafeRedirectPath } from "@/features/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Accedi | Chess Studio",
};

export default async function AccediPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <main className="auth-page">
        <p>Accesso e storico non sono configurati su questo ambiente.</p>
      </main>
    );
  }
  const params = await searchParams;
  const nextPath = isSafeRedirectPath(params.next) ? params.next : "/";
  return <AuthPage nextPath={nextPath} />;
}
