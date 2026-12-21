"use client";

import {
  BookOpen,
  ChartBar,
  ClockCounterClockwise,
  Crown,
  GraduationCap,
  House,
  Play,
  Robot,
  UsersThree,
  GlobeHemisphereEast,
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
import { GAME_MODES, type GameModeId } from "@/lib/game-modes";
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

const comingSoonItems = [
  { label: "Teoria", Icon: BookOpen, tone: "theory" },
];

function DesktopNavigation({ pathname }: { pathname: string }) {
  const isGameRoute = pathname.startsWith("/gioca/");
  const gameIcons: Record<GameModeId, typeof Play> = {
    instructor: GraduationCap,
    bot: Robot,
    local: UsersThree,
    friend: UsersThree,
    online: GlobeHemisphereEast,
  };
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

        <div
          className={`desktop-nav-group${isGameRoute ? " desktop-nav-group--active" : ""}${pathname === "/gioca/locale" ? " desktop-nav-group--local" : ""}`}
        >
          <span className="desktop-nav-heading">
            <span
              className={`nav-icon-tile nav-icon-tile--${pathname === "/gioca/locale" ? "local" : "bot"}`}
              aria-hidden="true"
            >
              <Play size={24} weight="duotone" />
            </span>
            Gioca
          </span>
          <div className="desktop-nav-subitems">
              {GAME_MODES.filter((mode) => mode.href !== null).map((mode) => (
                <GuardedLink
                  key={mode.id}
                  href={mode.href as string}
                  className={`desktop-nav-sublink desktop-nav-sublink--${mode.id}${pathname === mode.href ? " desktop-nav-sublink--active" : ""}`}
                  ariaCurrent={pathname === mode.href ? "page" : undefined}
                >
                  {mode.id === "bot" || mode.id === "local" ? mode.title : mode.label}
                </GuardedLink>
              ))}
              {GAME_MODES.filter((mode) => mode.href === null).map((mode) => {
                const Icon = gameIcons[mode.id];
                return (
                  <button
                    key={mode.id}
                    type="button"
                    className="desktop-nav-sublink desktop-nav-sublink--disabled"
                    aria-disabled="true"
                    disabled
                  >
                    <Icon size={16} weight="duotone" aria-hidden="true" />
                    <span>{mode.label}</span>
                    <span className="nav-coming-soon">In arrivo</span>
                  </button>
                );
              })}
          </div>
        </div>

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

        {comingSoonItems.map(({ label, Icon, tone }) => (
          <button
            key={label}
            type="button"
            className={`desktop-nav-link desktop-nav-link--disabled desktop-nav-link--${tone}`}
            aria-disabled="true"
            disabled
          >
            <span className={`nav-icon-tile nav-icon-tile--${tone}`} aria-hidden="true">
              <Icon size={24} weight="duotone" />
            </span>
            <span>{label}</span>
            <span className="nav-coming-soon">In arrivo</span>
          </button>
        ))}
      </nav>
      <AuthNavStatus />
    </aside>
  );
}

function MobileNavigation({ pathname }: { pathname: string }) {
  const isGameRoute = pathname.startsWith("/gioca/");
  const items = [
    { label: "Home", href: "/", Icon: House, active: pathname === "/", tone: "home" },
    { label: "Analisi", href: "/analisi", Icon: ChartBar, active: pathname === "/analisi", tone: "analysis" },
    { label: "Storico", href: "/storico", Icon: ClockCounterClockwise, active: pathname === "/storico", tone: "history" },
    {
      label: "Gioca",
      href: "/gioca/bot",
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
      {comingSoonItems.map(({ label, Icon, tone }) => (
        <button
          key={label}
          type="button"
          className={`mobile-nav-link mobile-nav-link--disabled mobile-nav-link--${tone}`}
          aria-disabled="true"
          disabled
          title="In arrivo"
        >
          <Icon size={24} weight="duotone" aria-hidden="true" />
          <span>{label}</span>
          <span className="mobile-nav-coming-soon">In arrivo</span>
        </button>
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
