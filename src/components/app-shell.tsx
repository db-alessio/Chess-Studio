"use client";

import {
  ClockCounterClockwise,
  ChartBar,
  DotsThree,
  GraduationCap,
  GearSix,
  House,
  MagnifyingGlass,
  SidebarSimple,
  Sword,
  UserCircle,
} from "@/components/ui/phosphor-icons";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  type MouseEvent,
  type ReactNode,
  useContext,
  useState,
  useSyncExternalStore,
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
  title,
  ariaLabel,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  ariaCurrent?: "page";
  title?: string;
  ariaLabel?: string;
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
      <Link
        href={href}
        className={className}
        aria-current={ariaCurrent}
        aria-label={ariaLabel}
        title={title}
        onClick={handleClick}
      >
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

const SIDEBAR_STORAGE_KEY = "chess-studio:sidebar";

function subscribeSidebar(onStoreChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SIDEBAR_STORAGE_KEY || event.key === null) onStoreChange();
  };
  const onSidebarChange = () => onStoreChange();
  window.addEventListener("storage", onStorage);
  window.addEventListener("resize", onStoreChange);
  window.addEventListener("chess-studio:sidebar", onSidebarChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("resize", onStoreChange);
    window.removeEventListener("chess-studio:sidebar", onSidebarChange);
  };
}

function getSidebarSnapshot() {
  try {
    const preference = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (preference === "collapsed") return true;
    if (preference === "expanded") return false;
  } catch {
    // localStorage may be unavailable in privacy modes.
  }
  return window.innerWidth >= 1024 && window.innerWidth < 1200;
}

function getSidebarServerSnapshot() {
  return false;
}

function DesktopNavigation({
  pathname,
  collapsed,
  onToggle,
}: {
  pathname: string;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const isGameRoute = pathname === "/gioca" || pathname.startsWith("/gioca/");
  return (
    <aside className="desktop-sidebar" aria-label="Navigazione principale">
      <div className="sidebar-header">
        <GuardedLink href="/" className="nav-brand-link" ariaLabel="Chess Studio">
          <span className="nav-brand" aria-hidden="true">
            <Image src="/pieces/cburnett/wN.svg" alt="" width={32} height={32} />
          </span>
          <span className="nav-brand-name nav-label">Chess Studio</span>
        </GuardedLink>
        <button
          type="button"
          className="sidebar-toggle"
          aria-label={collapsed ? "Espandi navigazione" : "Comprimi navigazione"}
          aria-expanded={!collapsed}
          title={collapsed ? "Espandi navigazione" : "Comprimi navigazione"}
          onClick={onToggle}
        >
          <SidebarSimple size={22} weight="regular" aria-hidden="true" />
        </button>
      </div>
      <nav className="desktop-nav">
        <GuardedLink
          href="/"
          className={`desktop-nav-link${pathname === "/" ? " desktop-nav-link--active" : ""}`}
          ariaCurrent={pathname === "/" ? "page" : undefined}
          title={collapsed ? "Home" : undefined}
        >
          <House
            size={22}
            weight={pathname === "/" ? "fill" : "regular"}
            aria-hidden="true"
          />
          <span className="nav-label">Home</span>
        </GuardedLink>

        <GuardedLink
          href="/gioca"
          className={`desktop-nav-link${isGameRoute ? " desktop-nav-link--active" : ""}`}
          ariaCurrent={isGameRoute ? "page" : undefined}
          title={collapsed ? "Gioca" : undefined}
        >
          <Sword
            size={22}
            weight={isGameRoute ? "fill" : "regular"}
            aria-hidden="true"
          />
          <span className="nav-label">Gioca</span>
        </GuardedLink>

        <div className="nav-section" role="group" aria-label="Migliora">
          <span className="nav-section-title" aria-hidden={collapsed}>Migliora</span>
          <GuardedLink
            href="/analisi"
            className={`desktop-nav-link${pathname === "/analisi" ? " desktop-nav-link--active" : ""}`}
            ariaCurrent={pathname === "/analisi" ? "page" : undefined}
            ariaLabel="Analisi"
            title={collapsed ? "Analisi" : undefined}
          >
            <MagnifyingGlass
              size={22}
              weight={pathname === "/analisi" ? "fill" : "regular"}
              aria-hidden="true"
            />
            <span className="nav-label">Analisi</span>
          </GuardedLink>
          <GuardedLink
            href="/studia"
            className={`desktop-nav-link${pathname.startsWith("/studia") ? " desktop-nav-link--active" : ""}`}
            ariaCurrent={pathname.startsWith("/studia") ? "page" : undefined}
            ariaLabel="Studia"
            title={collapsed ? "Studia" : undefined}
          >
            <GraduationCap
              size={22}
              weight={pathname.startsWith("/studia") ? "fill" : "regular"}
              aria-hidden="true"
            />
            <span className="nav-label">Studia</span>
          </GuardedLink>
        </div>

        <div className="nav-section" role="group" aria-label="I tuoi dati">
          <span className="nav-section-title" aria-hidden={collapsed}>I tuoi dati</span>
          <GuardedLink
            href="/storico"
            className={`desktop-nav-link${pathname === "/storico" ? " desktop-nav-link--active" : ""}`}
            ariaCurrent={pathname === "/storico" ? "page" : undefined}
            ariaLabel="Storico"
            title={collapsed ? "Storico" : undefined}
          >
            <ClockCounterClockwise
              size={22}
              weight={pathname === "/storico" ? "fill" : "regular"}
              aria-hidden="true"
            />
            <span className="nav-label">Storico</span>
          </GuardedLink>
          <GuardedLink
            href="/progressi"
            className={`desktop-nav-link${pathname === "/progressi" ? " desktop-nav-link--active" : ""}`}
            ariaCurrent={pathname === "/progressi" ? "page" : undefined}
            ariaLabel="Progressi"
            title={collapsed ? "Progressi" : undefined}
          >
            <ChartBar
              size={22}
              weight={pathname === "/progressi" ? "fill" : "regular"}
              aria-hidden="true"
            />
            <span className="nav-label">Progressi</span>
          </GuardedLink>
        </div>
      </nav>
      <GuardedLink
        href="/impostazioni"
        className={`desktop-nav-link${pathname === "/impostazioni" ? " desktop-nav-link--active" : ""}`}
        ariaCurrent={pathname === "/impostazioni" ? "page" : undefined}
        ariaLabel="Impostazioni"
        title={collapsed ? "Impostazioni" : undefined}
      >
        <GearSix
          size={22}
          weight={pathname === "/impostazioni" ? "fill" : "regular"}
          aria-hidden="true"
        />
        <span className="nav-label">Impostazioni</span>
      </GuardedLink>
      <AuthNavStatus
        showProfileLink
        ProfileLink={GuardedLink}
        LoginLink={GuardedLink}
      />
    </aside>
  );
}

function MobileNavigation({ pathname }: { pathname: string }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const isGameRoute = pathname === "/gioca" || pathname.startsWith("/gioca/");
  const moreActive = ["/storico", "/progressi", "/profilo", "/impostazioni"].some(
    (href) => pathname === href,
  );

  return (
    <>
      <nav className="mobile-navigation" aria-label="Navigazione principale">
        <GuardedLink
          href="/"
          className={`mobile-nav-link mobile-nav-link--home${pathname === "/" ? " mobile-nav-link--active" : ""}`}
          ariaCurrent={pathname === "/" ? "page" : undefined}
        >
          <House size={22} weight={pathname === "/" ? "fill" : "regular"} aria-hidden="true" />
          <span>Home</span>
        </GuardedLink>
        <GuardedLink
          href="/gioca"
          className={`mobile-nav-link mobile-nav-link--bot${isGameRoute ? " mobile-nav-link--active" : ""}`}
          ariaCurrent={isGameRoute ? "page" : undefined}
        >
          <Sword size={22} weight={isGameRoute ? "fill" : "regular"} aria-hidden="true" />
          <span>Gioca</span>
        </GuardedLink>
        <GuardedLink
          href="/analisi"
          className={`mobile-nav-link mobile-nav-link--analysis${pathname === "/analisi" ? " mobile-nav-link--active" : ""}`}
          ariaCurrent={pathname === "/analisi" ? "page" : undefined}
        >
          <MagnifyingGlass size={22} weight={pathname === "/analisi" ? "fill" : "regular"} aria-hidden="true" />
          <span>Analisi</span>
        </GuardedLink>
        <GuardedLink
          href="/studia"
          className={`mobile-nav-link mobile-nav-link--study${pathname.startsWith("/studia") ? " mobile-nav-link--active" : ""}`}
          ariaCurrent={pathname.startsWith("/studia") ? "page" : undefined}
        >
          <GraduationCap size={22} weight={pathname.startsWith("/studia") ? "fill" : "regular"} aria-hidden="true" />
          <span>Studia</span>
        </GuardedLink>
        <button
          type="button"
          className={`mobile-nav-link mobile-nav-link--settings${moreActive ? " mobile-nav-link--active" : ""}`}
          aria-label="Altro"
          aria-haspopup="dialog"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen(true)}
        >
          <DotsThree size={22} weight={moreActive ? "fill" : "regular"} aria-hidden="true" />
          <span>Altro</span>
        </button>
      </nav>
      <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
        <DialogContent className="mobile-more-dialog">
          <DialogHeader>
            <DialogTitle>Altro</DialogTitle>
            <DialogDescription>Storico, progressi, profilo e impostazioni.</DialogDescription>
          </DialogHeader>
          <nav className="mobile-more-links" aria-label="Altre pagine">
            <GuardedLink href="/storico" className="mobile-more-link">
              <ClockCounterClockwise size={22} aria-hidden="true" />
              <span>Storico</span>
            </GuardedLink>
            <GuardedLink href="/progressi" className="mobile-more-link">
              <ChartBar size={22} aria-hidden="true" />
              <span>Progressi</span>
            </GuardedLink>
            <GuardedLink href="/profilo" className="mobile-more-link">
              <UserCircle size={22} aria-hidden="true" />
              <span>Profilo</span>
            </GuardedLink>
            <GuardedLink href="/impostazioni" className="mobile-more-link">
              <GearSix size={22} aria-hidden="true" />
              <span>Impostazioni</span>
            </GuardedLink>
          </nav>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ShellContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [hasActiveGame, setHasActiveGame] = useState(false);
  const sidebarCollapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot,
  );
  const isGameRoute = pathname.startsWith("/gioca/");
  function toggleSidebar() {
    try {
      localStorage.setItem(
        SIDEBAR_STORAGE_KEY,
        sidebarCollapsed ? "expanded" : "collapsed",
      );
    } catch {
      // localStorage may be unavailable in privacy modes.
    }
    window.dispatchEvent(new Event("chess-studio:sidebar"));
  }

  return (
    <NavigationGuardContext.Provider value={{
      hasActiveGame: isGameRoute && hasActiveGame,
      setHasActiveGame,
    }}>
      <div className={`app-shell${sidebarCollapsed ? " app-shell--collapsed" : ""}`}>
        <DesktopNavigation
          pathname={pathname}
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
        />
        <div className="shell-main">{children}</div>
        <MobileNavigation pathname={pathname} />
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
