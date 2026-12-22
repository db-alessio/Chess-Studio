"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { signOut } from "../server/actions";
import { SignOut, UserCircle } from "@/components/ui/phosphor-icons";

export function AuthNavStatus({ showProfileLink = false }: { showProfileLink?: boolean }) {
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
      {showProfileLink && (
        <Link className="auth-profile-link" href="/profilo" title="Profilo" aria-label="Profilo">
          <UserCircle size={22} weight="regular" aria-hidden="true" />
          <span className="auth-nav-label">Profilo</span>
        </Link>
      )}
      <span className="auth-nav-email" title={email}>
        {email.length > 24 ? `${email.slice(0, 21)}…` : email}
      </span>
      <form action={signOut}>
        <button type="submit" aria-label="Esci" title="Esci">
          <SignOut size={22} weight="regular" aria-hidden="true" />
          <span className="auth-nav-label">Esci</span>
        </button>
      </form>
    </div>
  ) : (
    <Link className="auth-nav-status" href="/accedi" aria-label="Accedi" title="Accedi">
      <UserCircle size={22} weight="regular" aria-hidden="true" />
      <span className="auth-nav-label">Accedi</span>
    </Link>
  );
}
