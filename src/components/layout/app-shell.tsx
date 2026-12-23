import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  Compass,
  Database,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { APP_NAV_ITEMS, findNavItemByPath, NAV_GROUPS } from "@/config/navigation";
import { BrandMark } from "@/components/shared/brand-mark";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/features/auth/use-auth";
import { getDisplayInitials, getFriendlyAuthError } from "@/features/auth/validation";
import { cn } from "@/lib/utils";

const SIDEBAR_STORAGE_KEY = "studysync-sidebar-collapsed";

function readCollapsedState(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, profileStatus, profileError, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState<boolean>(() => readCollapsedState());
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocusedPath, setSearchFocusedPath] = useState<string | null>(null);
  const [activeSearchIndex, setActiveSearchIndex] = useState(0);
  const [notificationsOpenPath, setNotificationsOpenPath] = useState<string | null>(null);
  const [profileOpenPath, setProfileOpenPath] = useState<string | null>(null);

  const displayName =
    profile?.full_name ||
    (typeof user?.user_metadata?.full_name === "string" && user.user_metadata.full_name) ||
    user?.email ||
    "StudySync Student";
  const displayInitials = getDisplayInitials(displayName);
  const shortLabel = displayName.includes("@")
    ? (displayName.split("@")[0] ?? "Account")
    : (displayName.split(/\s+/)[0] ?? "Account");

  async function handleSignOut() {
    setProfileOpenPath(null);
    try {
      await signOut();
      toast.success("Signed out safely");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(getFriendlyAuthError(error));
    }
  }

  const mobileOpen = mobileOpenPath === location.pathname;
  const searchFocused = searchFocusedPath === location.pathname;
  const notificationsOpen = notificationsOpenPath === location.pathname;
  const profileOpen = profileOpenPath === location.pathname;

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const activeItem = findNavItemByPath(location.pathname);

  const filteredModules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return APP_NAV_ITEMS;
    }
    return APP_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.group.toLowerCase().includes(query),
    );
  }, [searchQuery]);

  // Close popovers on outside click or Escape
  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setSearchFocusedPath(null);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setNotificationsOpenPath(null);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpenPath(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpenPath(null);
        setNotificationsOpenPath(null);
        setProfileOpenPath(null);
        setSearchFocusedPath(null);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleSearchSelect(path: string) {
    setSearchQuery("");
    setActiveSearchIndex(0);
    setSearchFocusedPath(null);
    navigate(path);
  }

  const safeActiveIndex =
    filteredModules.length > 0 ? Math.min(activeSearchIndex, filteredModules.length - 1) : -1;
  const activeOptionId =
    searchFocused && safeActiveIndex >= 0 && filteredModules[safeActiveIndex]
      ? `module-search-option-${filteredModules[safeActiveIndex].id}`
      : undefined;

  function renderNavList(isCompact: boolean, onItemClick?: () => void) {
    return (
      <nav aria-label="Primary navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => {
          const items = APP_NAV_ITEMS.filter((item) => item.group === group);
          return (
            <div key={group} className="space-y-1">
              {!isCompact && (
                <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {group}
                </p>
              )}
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    title={isCompact ? item.label : undefined}
                    onClick={onItemClick}
                    className={({ isActive }) =>
                      cn(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isCompact && "justify-center px-2",
                        isActive
                          ? "bg-[#701C39] text-[#FFF2CC] shadow-[2px_2px_0_#25216B] dark:bg-[#FFCC32] dark:text-[#25216B] dark:shadow-[2px_2px_0_#E72B78]"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <span aria-hidden="true" className="sr-only" />}
                        <Icon
                          className={cn(
                            "h-[18px] w-[18px] shrink-0 transition-colors",
                            isActive
                              ? "text-[#FFCC32] dark:text-[#25216B]"
                              : "text-muted-foreground group-hover:text-foreground",
                          )}
                        />
                        {!isCompact && (
                          <>
                            <span className="truncate">{item.label}</span>
                            {item.badge && (
                              <Badge
                                variant={item.badgeTone === "lavender" ? "lavender" : "teal"}
                                className="ml-auto px-2 py-0 text-[10px]"
                              >
                                {item.badge}
                              </Badge>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Workspace sidebar"
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 ease-out lg:flex",
          collapsed ? "w-[74px]" : "w-64",
        )}
      >
        <div
          className={cn(
            "flex h-[60px] shrink-0 items-center border-b border-border/80 px-4",
            collapsed ? "justify-center px-2" : "justify-between",
          )}
        >
          <Link
            to="/"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandMark showWordmark={!collapsed} />
          </Link>
        </div>

        {renderNavList(collapsed)}

        <div className="shrink-0 border-t border-border/80 p-3 space-y-1.5">
          {!collapsed && (
            <p className="px-2.5 pb-1 text-[11px] leading-snug text-muted-foreground/85">
              {profileStatus === "missing_schema"
                ? "Auth UI ready · Profiles migration pending"
                : "StudySync Workspace · v0.1.0"}
            </p>
          )}
          <Button
            variant="ghost"
            size={collapsed ? "icon" : "sm"}
            className={cn(
              "w-full text-muted-foreground",
              collapsed ? "mx-auto flex" : "justify-start",
            )}
            asChild
          >
            <Link to="/" aria-label="Back to landing page">
              <ArrowLeft className="h-4 w-4" />
              {!collapsed && <span>Back to Home</span>}
            </Link>
          </Button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-brand-navy/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpenPath(null)}
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-card shadow-2xl">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
              <Link to="/" onClick={() => setMobileOpenPath(null)}>
                <BrandMark subtitle="Student Life Organiser" />
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close menu"
                onClick={() => setMobileOpenPath(null)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            {renderNavList(false, () => setMobileOpenPath(null))}
            <div className="shrink-0 border-t border-border p-3">
              <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                <Link to="/" onClick={() => setMobileOpenPath(null)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back to Landing Page
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col retro-paper-grain">
        {/* Top Navigation Bar */}
        <div className="h-[3px] shrink-0 print-band" aria-hidden="true" />
        <header className="sticky top-0 z-30 flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-border/80 bg-background/88 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile Menu Button */}
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpenPath(location.pathname)}
            >
              <Menu className="h-4 w-4" />
            </Button>

            {/* Desktop Collapse Button */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden text-muted-foreground hover:text-foreground lg:inline-flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={toggleCollapsed}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </Button>

            {/* Breadcrumbs / Page Title */}
            <div className="min-w-0">
              <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
                <span>StudySync</span>
                {activeItem && (
                  <>
                    <ChevronRight className="h-3 w-3" />
                    <span>{activeItem.group}</span>
                  </>
                )}
              </div>
              <p className="truncate font-display text-sm font-semibold text-foreground sm:text-base">
                {activeItem?.label ?? "Workspace"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Search */}
            <div ref={searchContainerRef} className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                role="combobox"
                aria-expanded={searchFocused}
                aria-autocomplete="list"
                aria-controls="module-search-listbox"
                aria-activedescendant={activeOptionId}
                value={searchQuery}
                onFocus={() => {
                  setSearchFocusedPath(location.pathname);
                  setActiveSearchIndex(0);
                }}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setSearchFocusedPath(location.pathname);
                  setActiveSearchIndex(0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setSearchFocusedPath(location.pathname);
                    setActiveSearchIndex((prev) =>
                      filteredModules.length > 0 ? (prev + 1) % filteredModules.length : 0,
                    );
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setSearchFocusedPath(location.pathname);
                    setActiveSearchIndex((prev) =>
                      filteredModules.length > 0
                        ? (prev - 1 + filteredModules.length) % filteredModules.length
                        : 0,
                    );
                  } else if (event.key === "Enter" && filteredModules[safeActiveIndex]) {
                    event.preventDefault();
                    handleSearchSelect(filteredModules[safeActiveIndex].path);
                  } else if (event.key === "Escape") {
                    setSearchFocusedPath(null);
                  }
                }}
                placeholder="Search modules..."
                id="workspace-module-search"
                name="workspace-module-search"
                aria-label="Search modules"
                className="h-9 w-52 pl-9 lg:w-64"
              />
              {searchFocused && (
                <div
                  id="module-search-listbox"
                  role="listbox"
                  aria-label="Module search results"
                  className="absolute right-0 top-11 z-40 w-72 overflow-hidden rounded-2xl border border-border bg-popover p-1.5 studysync-floating-surface"
                >
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Jump to module
                  </p>
                  {filteredModules.length === 0 ? (
                    <p className="px-2.5 py-4 text-center text-xs text-muted-foreground">
                      No modules match &ldquo;{searchQuery}&rdquo;.
                    </p>
                  ) : (
                    <div className="max-h-64 space-y-0.5 overflow-y-auto">
                      {filteredModules.map((mod, idx) => {
                        const Icon = mod.icon;
                        const isSelected = idx === safeActiveIndex;
                        return (
                          <button
                            key={mod.id}
                            id={`module-search-option-${mod.id}`}
                            role="option"
                            aria-selected={isSelected}
                            type="button"
                            onMouseEnter={() => setActiveSearchIndex(idx)}
                            onClick={() => handleSearchSelect(mod.path)}
                            className={cn(
                              "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors cursor-pointer",
                              isSelected ? "bg-muted text-foreground" : "hover:bg-muted",
                            )}
                          >
                            <Icon className="h-4 w-4 shrink-0 text-primary" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium text-foreground">{mod.label}</p>
                              <p className="truncate text-[11px] text-muted-foreground">
                                {mod.group} · {mod.stageLabel}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <ThemeToggle variant="compact" className="hidden sm:inline-flex" />

            {/* Notifications */}
            <div ref={notificationsRef} className="relative">
              <Button
                variant="outline"
                size="icon"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => {
                  setNotificationsOpenPath((prev) =>
                    prev === location.pathname ? null : location.pathname,
                  );
                  setProfileOpenPath(null);
                }}
                className="relative"
              >
                <Bell className="h-4 w-4" />
              </Button>
              {notificationsOpen && (
                <div className="absolute right-0 top-11 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-popover p-4 studysync-floating-surface">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-foreground">
                      Notifications
                    </h3>
                    <Badge variant="outline">None</Badge>
                  </div>
                  <Separator className="my-3" />
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/45 p-3">
                      <p className="font-medium text-foreground">No live notifications yet</p>
                      <p className="mt-0.5 leading-relaxed text-muted-foreground">
                        Real deadline reminders and account alerts will appear here once database
                        modules connect.
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        setNotificationsOpenPath(null);
                        toast.info("Live notifications connect with future deadline modules.");
                      }}
                    >
                      Close
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Popover */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                onClick={() => {
                  setProfileOpenPath((prev) =>
                    prev === location.pathname ? null : location.pathname,
                  );
                  setNotificationsOpenPath(null);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card p-1 pr-2.5 text-left transition-colors hover:bg-muted cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Avatar initials={displayInitials} size="sm" />
                <span className="hidden max-w-[96px] truncate text-xs font-semibold text-foreground sm:inline">
                  {user ? shortLabel : "Account"}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-11 z-40 w-64 rounded-2xl border border-border bg-popover p-4 studysync-floating-surface">
                  <div className="flex items-center gap-3">
                    <Avatar initials={displayInitials} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {displayName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user?.email ?? "Not signed in"}
                      </p>
                    </div>
                  </div>
                  <Separator className="my-3" />
                  <div className="space-y-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => {
                        setProfileOpenPath(null);
                        navigate("/settings");
                      }}
                    >
                      <SettingsIcon className="h-4 w-4" />
                      Settings &amp; Security
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => {
                        setProfileOpenPath(null);
                        navigate("/onboarding");
                      }}
                    >
                      <Compass className="h-4 w-4" />
                      Student Onboarding
                    </Button>
                    {user && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => void handleSignOut()}
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </Button>
                    )}
                  </div>
                  <Separator className="my-3" />
                  <div className="sm:hidden">
                    <p className="mb-2 text-[11px] font-medium text-muted-foreground">Theme</p>
                    <ThemeToggle className="w-full justify-between" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content with smooth transition keyed on pathname */}
        <main
          key={location.pathname}
          className="studysync-page-enter mx-auto w-full max-w-[1380px] flex-1 space-y-6 px-4 py-7 sm:px-6 lg:px-10 lg:py-8"
        >
          {profileStatus === "missing_schema" && user && (
            <Alert variant="warning">
              <Database />
              <div className="text-xs sm:text-sm">
                <p className="font-semibold">Database schema pending Phase 2 migration</p>
                <p className="mt-0.5 text-muted-foreground">
                  {profileError ??
                    "Apply the Phase 2 Supabase profiles migration to enable persistent onboarding and settings."}
                </p>
              </div>
            </Alert>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function SettingsIcon({ className }: { className?: string }) {
  const settingsItem = APP_NAV_ITEMS.find((i) => i.id === "settings");
  const Icon = settingsItem?.icon;
  return Icon ? <Icon className={className} /> : null;
}
