"use client";

import type { ComponentType, ReactNode } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { signOut } from "../server/actions";
import { SignOut, UserCircle } from "@/components/ui/phosphor-icons";

type NavigationLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  title?: string;
  ariaLabel?: string;
};

export function AuthNavStatus({
  showProfileLink = false,
  ProfileLink,
  LoginLink,
}: {
  showProfileLink?: boolean;
  ProfileLink?: ComponentType<NavigationLinkProps>;
  LoginLink?: ComponentType<NavigationLinkProps>;
}) {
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
  if (!email) {
    if (!LoginLink) {
      return (
        <Link className="auth-nav-status" href="/accedi" aria-label="Accedi" title="Accedi">
          <UserCircle size={22} weight="regular" aria-hidden="true" />
          <span className="auth-nav-label">Accedi</span>
        </Link>
      );
    }
    const Login = LoginLink;
    return (
      <Login className="auth-nav-status" href="/accedi" ariaLabel="Accedi" title="Accedi">
        <UserCircle size={22} weight="regular" aria-hidden="true" />
        <span className="auth-nav-label">Accedi</span>
      </Login>
    );
  }

  if (showProfileLink) {
    const displayName = email.length > 24 ? `${email.slice(0, 21)}…` : email;
    const initial = email.trim().charAt(0).toUpperCase() || "U";
    const profileLink = ProfileLink ? (
      <ProfileLink
        className="auth-profile-link"
        href="/profilo"
        title="Vedi profilo"
        ariaLabel="Vedi profilo"
      >
        Vedi profilo
      </ProfileLink>
    ) : (
      <Link className="auth-profile-link" href="/profilo" title="Vedi profilo" aria-label="Vedi profilo">
        Vedi profilo
      </Link>
    );
    return (
      <div className="auth-nav-status auth-profile-card">
        <div className="auth-profile-avatar" aria-hidden="true">{initial}</div>
        <div className="auth-profile-copy">
          <span className="auth-profile-name" title={email}>{displayName}</span>
          {profileLink}
        </div>
        <form action={signOut}>
          <button type="submit" aria-label="Esci" title="Esci">
            <SignOut size={22} weight="regular" aria-hidden="true" />
            <span className="auth-nav-label">Esci</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="auth-nav-status">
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
  );
}
