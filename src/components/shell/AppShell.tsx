'use client';
import { AnimatePresence, useAnimate, useReducedMotion } from 'motion/react';
import { AnimatedSurface } from '@/components/ui/AnimatedSurface';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import {
  ChevronDown,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { Avatar, Badge } from '@/components/ui/primitives';
import { ConfirmDialog, useToast } from '@/components/ui/overlay';
import { createClient } from '@/lib/supabase/client';
import {
  ADMIN_NAV,
  ADMIN_TABS,
  USER_NAV,
  USER_TABS,
  isActive,
  overflowGroups,
  type NavGroup,
  type NavItem,
} from '@/components/shell/nav-config';
import { useNotifications, useProfile } from '@/lib/queries/hooks';

/** Brand wordmark. Note the spelling: Monetiq — see the Phase 2 report. */
function Wordmark({ onDark = false }: { onDark?: boolean }) {
  return (
    <span
      className={cn(
        'text-h4 font-semibold tracking-tight',
        onDark ? 'text-white' : 'text-heading',
      )}
    >
      Monetiq
    </span>
  );
}

function SidebarRail({
  groups,
  pathname,
  isAdmin,
  collapsed = false,
  unread = 0,
  onToggleCollapse,
}: {
  groups: NavGroup[];
  pathname: string;
  isAdmin: boolean;
  /** Desktop only. The drawer is never collapsed — it is dismissed instead. */
  unread?: number;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}) {
  return (
    <nav
      aria-label={isAdmin ? 'Admin sections' : 'Main'}
      className={cn(
        'flex h-full shrink-0 flex-col border-r border-hairline bg-surface py-5',
        'overflow-hidden transition-[width,padding,background-color,border-color] duration-surface ease-standard',
        collapsed ? 'w-sidebar-collapsed px-2' : 'w-sidebar px-3',
      )}
    >
      <div
        className={cn(
          'mb-6 flex min-h-9 items-center gap-2',
          collapsed ? 'justify-center px-0' : 'px-2',
        )}
      >
        {!collapsed && (
          <>
            <Wordmark />
            {isAdmin && (
              <span className="rounded-pill bg-action px-2 py-0.5 text-caption font-medium text-white">
                Admin
              </span>
            )}
          </>
        )}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            className={cn(
              'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control',
              'text-muted transition-colors duration-control ease-standard',
              'hover:bg-sunken hover:text-heading',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action',
              !collapsed && 'ml-auto',
            )}
          >
            {collapsed ? (
              <PanelLeftOpen aria-hidden strokeWidth={1.75} className="h-5 w-5" />
            ) : (
              <PanelLeftClose aria-hidden strokeWidth={1.75} className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto">
        {groups.map((group) => (
          <div key={group.section}>
            {collapsed ? (
              // The label is still needed by a screen reader; only the visual
              // heading goes away, and a divider keeps the grouping legible.
              <>
                <span className="sr-only">{group.section}</span>
                <div aria-hidden className="mx-2 mb-1.5 h-px bg-hairline" />
              </>
            ) : (
              <p className="px-2 pb-1.5 text-caption font-semibold uppercase tracking-wide text-muted">
                {group.section}
              </p>
            )}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      // Collapsed, the icon is the only visible affordance, so
                      // the label has to survive as a tooltip and for AT.
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'relative flex items-center rounded-control py-2.5 text-body-1 transition-colors duration-control ease-standard',
                        collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5',
                        active
                          ? 'bg-action text-white'
                          : 'text-muted hover:bg-sunken hover:text-heading',
                      )}
                    >
                      <item.icon
                        aria-hidden
                        strokeWidth={1.75}
                        className="h-[18px] w-[18px] shrink-0"
                      />
                      {collapsed ? (
                        <span className="sr-only">{item.label}</span>
                      ) : (
                        <span className="rail-label truncate">{item.label}</span>
                      )}
                      {item.href === '/alerts' && unread > 0 && (
                        <span className={collapsed ? 'absolute right-0 top-0' : 'ml-auto'}>
                          <Badge tone="error">{unread}<span className="sr-only"> unread alerts</span></Badge>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

function MobileTabBar({
  tabs, pathname, onMore, unread,
}: {
  tabs: NavItem[];
  pathname: string;
  onMore: () => void;
  unread: number;
}) {
  const moreActive = !tabs.some((tab) => !tab.href.endsWith('/more') && isActive(pathname, tab));
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-hairline bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {tabs.map((tab) => {
        if (tab.href.endsWith('/more')) {
          return (
            <button
              key={tab.href}
              type="button"
              aria-label="More — Open navigation"
              aria-haspopup="dialog"
              onClick={onMore}
              className={cn(
                'flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-caption',
                moreActive ? 'text-action' : 'text-muted',
              )}
            >
              <tab.icon aria-hidden className="h-5 w-5" />
              {tab.label}
            </button>
          );
        }
        const active = isActive(pathname, tab);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            // 44px minimum touch target.
            className={cn(
              'relative flex min-h-[56px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 py-2 text-caption',
              active ? 'text-action' : 'text-muted',
            )}
          >
            <tab.icon aria-hidden strokeWidth={1.75} className="h-5 w-5" />
            <span className="max-w-full truncate">{tab.label}</span>
            {tab.href === '/alerts' && unread > 0 && (
              <span className="absolute right-0 top-0 rounded-full bg-error-tint px-1 text-error-text">
                {unread}<span className="sr-only"> unread</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Global search.
 *
 * The topbar had a wide empty gap and no way to look anything up — every
 * search lived inside the ledger screen, so finding a transaction meant
 * navigating there first and knowing that was where to go. This submits into
 * the ledger's own filtered view rather than inventing a second search index.
 */
function GlobalSearch({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter();
  const [term, setTerm] = useState('');

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = term.trim();
    if (!q) return;
    router.push(
      isAdmin ? `/admin/users?q=${encodeURIComponent(q)}` : `/ledger?q=${encodeURIComponent(q)}`,
    );
  }

  return (
    <form onSubmit={onSubmit} role="search" className="hidden min-w-0 flex-1 sm:block">
      <label htmlFor="global-search" className="sr-only">
        {isAdmin ? 'Search users' : 'Search expenses'}
      </label>
      <div className="relative max-w-sm">
        <Search
          aria-hidden
          strokeWidth={1.75}
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        />
        <input
          id="global-search"
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={isAdmin ? 'Search users…' : 'Search expenses…'}
          className={cn(
            'h-10 w-full rounded-control border border-hairline bg-surface pl-9 pr-3',
            'text-body-2 text-body placeholder:text-muted',
            'transition-colors duration-control ease-standard',
            'hover:border-border-default focus:border-action focus:outline-none',
          )}
        />
      </div>
    </form>
  );
}

function AccountMenu({
  isAdmin,
  isSuperAdmin,
  name,
}: {
  isAdmin: boolean;
  isSuperAdmin: boolean;
  name: string;
}) {
  const { toast } = useToast();
  const [signingOut, setSigningOut] = useState(false);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Click-away and Escape. Bound only while the menu is open so the app is not
  // carrying two document listeners for the entire session.
  useEffect(() => {
    if (!open) return;

    function onPointerDown(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) throw error;
      // Providers handles SIGNED_OUT for this tab and all other open tabs.
    } catch {
      setSigningOut(false);
      setConfirming(false);
      toast('Sign out failed. Check your connection and try again.', 'error');
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        className={cn(
          'flex items-center gap-2.5 rounded-full border border-hairline bg-surface px-2.5 py-1.5',
          'transition-all duration-200 hover:border-action hover:bg-sunken',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action',
          open && 'border-action bg-sunken',
        )}
      >
        <Avatar name={name} size="sm" />
        <span className="hidden max-w-[14ch] truncate text-body-2 font-semibold text-heading sm:block">
          {name}
        </span>
        <ChevronDown
          aria-hidden
          strokeWidth={1.75}
          className={cn(
            'h-4 w-4 shrink-0 text-muted transition-transform duration-control ease-standard',
            open && 'rotate-180',
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <AnimatedSurface
            role="menu"
            aria-label="Account"
            className={cn(
              'absolute right-0 top-[calc(100%+8px)] z-50 w-56 overflow-hidden',
              'rounded-card border border-hairline bg-surface py-1 shadow-md',
            )}
          >
            <p className="truncate px-4 py-2 text-caption text-muted">
              Signed in as <span className="text-heading">{name}</span>
            </p>
            <div aria-hidden className="my-1 h-px bg-hairline" />

            {isSuperAdmin && !isAdmin && (
              <Link
                href="/admin"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-body-2 text-body hover:bg-sunken"
              >
                <ShieldCheck aria-hidden strokeWidth={1.75} className="h-4 w-4 text-muted" />
                Admin area
              </Link>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                setConfirming(true);
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-body-2 text-error-text hover:bg-error-tint"
            >
              <LogOut aria-hidden strokeWidth={1.75} className="h-4 w-4" />
              Sign out
            </button>
          </AnimatedSurface>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Sign out?"
        confirmLabel="Sign out"
        description="You will need to sign in again to get back to your account."
        loading={signingOut}
        onConfirm={signOut}
      />
    </div>
  );
}

export function AppShell({
  children,
  variant = 'user',
}: {
  children: ReactNode;
  variant?: 'user' | 'admin';
}) {
  const pathname = usePathname() ?? '';
  const isAdmin = variant === 'admin';
  const tabs = isAdmin ? ADMIN_TABS : USER_TABS;
  const rail = isAdmin ? ADMIN_NAV : USER_NAV;
  // Direct More URLs already render all the secondary links in the page.
  const groups = pathname === (isAdmin ? '/admin/more' : '/more')
    ? [{ section: 'Primary', items: tabs.filter((item) => item.href !== pathname) }]
    : rail;

  const { data: profile } = useProfile();
  const { data: notifications } = useNotifications();
  const unread = notifications?.filter((n) => !n.is_read).length ?? 0;

  const drawer = useRef<HTMLDialogElement>(null);
  const [content, animate] = useAnimate<HTMLDivElement>();
  const reduced = useReducedMotion();

  // Animate the existing container without remounting forms or delaying navigation.
  // Dashboard sections already have their own coordinated entrances.
  useEffect(() => {
    if (reduced || pathname === '/dashboard' || !content.current) return;
    const entrance = animate(content.current, {
      opacity: [0.75, 1],
      transform: ['translateY(4px)', 'none'],
    }, { duration: 0.2, ease: 'easeOut' });
    return () => entrance.cancel();
  }, [animate, content, pathname, reduced]);

  const [collapsed, setCollapsed] = useState(false);

  // A route change should never leave the drawer hanging open behind the new
  // screen.
  useEffect(() => {
    drawer.current?.close?.();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const close = () => drawer.current?.close?.();
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  /*
    The collapsed state is remembered per browser. Read in an effect rather
    than in the initial state so the server and the first client render agree —
    seeding useState from localStorage hydrates to a different tree and React
    discards it.

    Storage can throw outright (Safari private mode, blocked site data), and a
    remembered sidebar width is not worth a crash.
  */
  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem('monetiq:nav-collapsed') === '1');
    } catch {
      /* keep the default */
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('monetiq:nav-collapsed', next ? '1' : '0');
      } catch {
        /* the toggle still works for this page load */
      }
      return next;
    });
  }

  return (
    <div className="flex min-h-screen bg-page">
      {/* Desktop rail */}
      <div className="hidden lg:block">
        <div className="sticky top-0 h-dvh">
          <SidebarRail
            groups={groups}
            pathname={pathname}
            isAdmin={isAdmin}
            unread={unread}
            collapsed={collapsed}
            onToggleCollapse={toggleCollapsed}
          />
        </div>
      </div>

      {/* Mobile drawer */}
      <dialog
        ref={drawer}
        aria-label="More navigation"
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-black/50"
        onClick={(event) => {
          if (event.target === event.currentTarget || (event.target as Element).closest('a')) {
            drawer.current?.close();
          }
        }}
      >
        <div className="relative h-full w-fit">
          <button
            type="button"
            onClick={() => drawer.current?.close()}
            aria-label="Close navigation"
            className="absolute right-2 top-3 inline-flex h-11 w-11 items-center justify-center rounded-control text-heading"
          >
            <X aria-hidden strokeWidth={1.75} className="h-5 w-5" />
          </button>
          <SidebarRail groups={overflowGroups(isAdmin)} pathname={pathname} isAdmin={isAdmin} />
        </div>
      </dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-topbar items-center gap-3 border-b border-hairline bg-page/90 px-4 backdrop-blur lg:px-8">
          <div className="lg:hidden">
            <Wordmark />
          </div>

          {!['/ledger', '/statements', '/admin/users', '/admin/audit'].includes(pathname) && (
            <GlobalSearch isAdmin={isAdmin} />
          )}

          <div className="ml-auto flex shrink-0 items-center gap-3">
            <ThemeToggle />
            <AccountMenu
              isAdmin={isAdmin}
              isSuperAdmin={profile?.role === 'super_admin'}
              name={profile?.full_name ?? (isAdmin ? 'Administrator' : 'Monetiq user')}
            />
          </div>
        </header>

        {/* pb-20 leaves room for the mobile tab bar. */}
        <main id="main" className="min-w-0 flex-1 px-4 pb-24 pt-6 lg:px-8 lg:pb-12">
          <div ref={content} className="mx-auto w-full max-w-app">{children}</div>
        </main>

        {/*
          The privacy policy and terms existed as public routes but nothing
          inside the signed-in app ever linked to them, so a user had no way to
          reach either without typing the URL. A footer is the conventional
          place to look for both.
        */}
        <footer className="mt-auto border-t border-hairline px-4 pb-24 pt-5 lg:px-8 lg:pb-6">
          <div className="mx-auto flex w-full max-w-app flex-wrap items-center gap-x-5 gap-y-2">
            <p className="text-caption text-muted">© {new Date().getFullYear()} Monetiq</p>
            <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
              <Link
                href="/privacy"
                className="text-caption text-muted hover:text-heading hover:underline"
              >
                Privacy policy
              </Link>
              <Link
                href="/terms"
                className="text-caption text-muted hover:text-heading hover:underline"
              >
                Terms &amp; conditions
              </Link>
            </nav>
          </div>
        </footer>
      </div>

      <MobileTabBar tabs={tabs} pathname={pathname} unread={unread} onMore={() => drawer.current?.showModal()} />
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-h2 sm:text-h1">{title}</h1>
        {description && <p className="mt-1 text-body-1 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex max-w-full flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
