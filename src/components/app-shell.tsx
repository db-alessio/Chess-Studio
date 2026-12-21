"use client";

import {
  ChartBar,
  ClockCounterClockwise,
  Crown,
  House,
  Play,
} from "@/components/ui/phosphor-icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  type MouseEvent,
  type ReactNode,
  useContext,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AuthNavStatus } from "@/features/auth";

type NavigationGuard = {
  hasActiveGame: boolean;
  setHasActiveGame: (active: boolean) => void;
};

const NavigationGuardContext = createContext<NavigationGuard | null>(null);

function useNavigationGuard() {
  const context = useContext(NavigationGuardContext);
  if (!context) {
    throw new Error("I link protetti devono essere renderizzati dentro AppShell.");
  }
  return context;
}

export function GuardedLink({
  href,
  children,
  className,
  ariaCurrent,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  ariaCurrent?: "page";
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { hasActiveGame, setHasActiveGame } = useNavigationGuard();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
      || !hasActiveGame
      || href === pathname
    ) {
      return;
    }

    event.preventDefault();
    setPendingHref(href);
  }

  function leaveGame() {
    if (!pendingHref) {
      return;
    }
    setHasActiveGame(false);
    router.push(pendingHref);
    setPendingHref(null);
  }

  return (
    <>
      <Link href={href} className={className} aria-current={ariaCurrent} onClick={handleClick}>
        {children}
      </Link>
      <Dialog
        open={pendingHref !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingHref(null);
          }
        }}
      >
        <DialogContent className="exit-game-dialog">
          <DialogHeader>
            <DialogTitle>Hai una partita in corso. Uscire?</DialogTitle>
            <DialogDescription>
              Se esci, la partita corrente non verrà salvata.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingHref(null)}>
              Resta
            </Button>
            <Button className="exit-game-confirm" onClick={leaveGame}>
              Esci
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DesktopNavigation({ pathname }: { pathname: string }) {
  const isGameRoute = pathname === "/gioca" || pathname.startsWith("/gioca/");
  return (
    <aside className="desktop-sidebar" aria-label="Navigazione principale">
      <GuardedLink href="/" className="nav-brand-link">
        <span className="nav-brand" aria-hidden="true">
          <Crown size={24} weight="duotone" />
        </span>
        <span className="nav-brand-name">Chess Studio</span>
      </GuardedLink>
      <nav className="desktop-nav">
        <GuardedLink
          href="/"
          className={`desktop-nav-link${pathname === "/" ? " desktop-nav-link--active" : ""}`}
          ariaCurrent={pathname === "/" ? "page" : undefined}
        >
          <span className="nav-icon-tile nav-icon-tile--home" aria-hidden="true">
            <House size={24} weight="duotone" />
          </span>
          <span>Home</span>
        </GuardedLink>

        <GuardedLink
          href="/gioca"
          className={`desktop-nav-link${isGameRoute ? " desktop-nav-link--active" : ""}`}
          ariaCurrent={isGameRoute ? "page" : undefined}
        >
          <span className="nav-icon-tile nav-icon-tile--bot" aria-hidden="true">
            <Play size={24} weight="duotone" />
          </span>
          <span>Gioca</span>
        </GuardedLink>

        <GuardedLink
          href="/analisi"
          className={`desktop-nav-link desktop-nav-link--analysis${pathname === "/analisi" ? " desktop-nav-link--active" : ""}`}
          ariaCurrent={pathname === "/analisi" ? "page" : undefined}
        >
          <span className="nav-icon-tile nav-icon-tile--analysis" aria-hidden="true">
            <ChartBar size={24} weight="duotone" />
          </span>
          <span>Analisi</span>
        </GuardedLink>
        <GuardedLink
          href="/storico"
          className={`desktop-nav-link desktop-nav-link--history${pathname === "/storico" ? " desktop-nav-link--active" : ""}`}
          ariaCurrent={pathname === "/storico" ? "page" : undefined}
        >
          <span className="nav-icon-tile nav-icon-tile--history" aria-hidden="true">
            <ClockCounterClockwise size={24} weight="duotone" />
          </span>
          <span>Storico</span>
        </GuardedLink>

      </nav>
      <AuthNavStatus />
    </aside>
  );
}

function MobileNavigation({ pathname }: { pathname: string }) {
  const isGameRoute = pathname === "/gioca" || pathname.startsWith("/gioca/");
  const items = [
    { label: "Home", href: "/", Icon: House, active: pathname === "/", tone: "home" },
    { label: "Analisi", href: "/analisi", Icon: ChartBar, active: pathname === "/analisi", tone: "analysis" },
    { label: "Storico", href: "/storico", Icon: ClockCounterClockwise, active: pathname === "/storico", tone: "history" },
    {
      label: "Gioca",
      href: "/gioca",
      Icon: Play,
      active: isGameRoute,
      tone: pathname === "/gioca/locale" ? "local" : "bot",
    },
  ];

  return (
    <nav className="mobile-navigation" aria-label="Navigazione principale">
      {items.map(({ label, href, Icon, active, tone }) => (
        <GuardedLink
          key={label}
          href={href}
          className={`mobile-nav-link mobile-nav-link--${tone}${active ? " mobile-nav-link--active" : ""}`}
          ariaCurrent={active ? "page" : undefined}
        >
          <Icon size={24} weight="duotone" aria-hidden="true" />
          <span>{label}</span>
        </GuardedLink>
      ))}
    </nav>
  );
}

function ShellContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [hasActiveGame, setHasActiveGame] = useState(false);
  const isGameRoute = pathname.startsWith("/gioca/");

  return (
    <NavigationGuardContext.Provider value={{
      hasActiveGame: isGameRoute && hasActiveGame,
      setHasActiveGame,
    }}>
      <div className="app-shell">
        <DesktopNavigation pathname={pathname} />
        <div className="shell-main">{children}</div>
        <MobileNavigation pathname={pathname} />
        <div className="mobile-auth-status"><AuthNavStatus /></div>
      </div>
    </NavigationGuardContext.Provider>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return <ShellContent>{children}</ShellContent>;
}

export function useActiveGameStatus() {
  return useNavigationGuard().setHasActiveGame;
}
