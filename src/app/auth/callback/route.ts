import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSafeRedirectPath } from "@/features/auth";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextParam = url.searchParams.get("next");
  const nextPath = getSafeRedirectPath(nextParam);
  const recoveryExpiredUrl = new URL("/accedi?error=recovery-expired", request.url);
  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(new URL("/accedi", request.url));
  }
  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(nextPath, request.url));
    }
  }
  return NextResponse.redirect(code ? recoveryExpiredUrl : new URL("/accedi?error=callback", request.url));
}
