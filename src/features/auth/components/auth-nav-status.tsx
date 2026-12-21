"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { signOut } from "../server/actions";

export function AuthNavStatus() {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    void supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;
  return email ? (
    <div className="auth-nav-status">
      <span title={email}>{email.length > 24 ? `${email.slice(0, 21)}…` : email}</span>
      <form action={signOut}><button type="submit">Esci</button></form>
    </div>
  ) : (
    <Link className="auth-nav-status" href="/accedi">Accedi</Link>
  );
}
