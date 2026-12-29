import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  CheckSquare, Bell, User as UserIcon, LogOut, X, ShieldCheck,
  PlusCircle, Menu, Calendar, Users,
} from "./NextIFIcons";
import { cn } from "../utils/cn";
import { useAuthStore } from "../store/useAuthStore";
import { useNotificationStore } from "../store/useNotificationStore";
import { useClassStore } from "../store/useClassStore";
import NotificationDropdown from "./NotificationDropdown";

const links = [
  { name: "Dashboard", href: "/dashboard", icon: ShieldCheck },
  { name: "Manage Ambassadors", href: "/ambassadors", icon: UserIcon },
  { name: "Manage Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Complaints", href: "/complaints", icon: PlusCircle },
  { name: "Team", href: "/team", icon: Users },
  { name: "Events", href: "/events", icon: Calendar },
  { name: "Announcements", href: "/announcements", icon: Bell },
];

export default function Layout({ children }: { children: ReactNode }) {
  const [desktopOpen, setDesktopOpen] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia("(min-width: 768px)").matches);
  const menuRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { unreadCount, toggleDropdown, fetchNotifications } = useNotificationStore();
  const { classes, selectedClassId, setSelectedClassId, fetchClasses } = useClassStore();

  useEffect(() => { void fetchNotifications(); }, [fetchNotifications]);
  useEffect(() => { void fetchClasses(); }, [fetchClasses]);
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const onChange = () => { setIsDesktop(media.matches); if (media.matches) setMobileOpen(false); };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setMobileOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); menuRef.current?.focus(); };
  }, [mobileOpen]);

  const compactLabel = !desktopOpen ? "md:sr-only" : "";
  return <div className="flex min-h-dvh bg-slate-50">
    {mobileOpen && <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)}
      className="fixed inset-0 z-40 bg-black/45 md:hidden" />}
    <aside id="admin-navigation" aria-label="Administrator navigation" className={cn(
      "fixed inset-y-0 left-0 z-50 flex h-dvh flex-col bg-prussian-blue text-white [&_:focus-visible]:outline-white md:sticky md:top-0 md:shrink-0",
      mobileOpen ? "visible w-72" : "invisible -translate-x-full md:visible md:translate-x-0",
      desktopOpen ? "md:w-64" : "md:w-20"
    )}>
      <div className="flex min-h-20 items-center justify-between gap-2 border-b border-white/10 px-4">
        <Link to="/dashboard" aria-label="NextIF dashboard" className="flex min-w-0 items-center justify-center">
          <img src="/images/nextif-logo-lg.png" alt="" className={cn("h-10 w-auto max-w-full", !desktopOpen && "md:hidden")} />
          {!desktopOpen && <img src="/nextif-mark.svg" alt="" className="hidden size-11 md:block" />}
        </Link>
        <button ref={closeRef} type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)}
          className="flex size-11 items-center justify-center rounded-xl text-blue-100 hover:bg-white/10 md:hidden"><X size={22} /></button>
      </div>
      <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {links.map(({ name, href, icon: Icon }) => {
          const active = location.pathname === href || location.pathname.startsWith(href + "/");
          return <Link key={href} to={href} aria-label={name} title={!desktopOpen ? name : undefined}
            aria-current={active ? "page" : undefined}
            className={cn("flex min-h-12 items-center gap-3 rounded-xl px-3 font-heading text-sm font-semibold transition-colors",
              !desktopOpen && "md:justify-center md:px-0",
              active ? "bg-blue-600 text-white shadow-sm" : "text-blue-100 hover:bg-white/10 hover:text-white")}>
            <Icon size={20} aria-hidden="true" className="shrink-0" />
            <span className={compactLabel}>{name}</span>
          </Link>;
        })}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button type="button" aria-label="Sign out" onClick={() => { logout(); navigate("/login"); }}
          className={cn("flex min-h-12 w-full items-center gap-3 rounded-xl px-3 font-heading text-sm font-semibold text-blue-100 hover:bg-white/10 hover:text-white",
            !desktopOpen && "md:justify-center md:px-0")}>
          <LogOut size={20} aria-hidden="true" /><span className={compactLabel}>Sign out</span>
        </button>
      </div>
    </aside>
    <main inert={mobileOpen && !isDesktop} className="flex min-w-0 flex-1 flex-col">
      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 md:min-h-20 md:px-8">
        <div className="flex items-center gap-3">
          <button ref={menuRef} type="button" aria-label="Toggle navigation" aria-controls="admin-navigation" aria-expanded={isDesktop ? desktopOpen : mobileOpen}
            onClick={() => { if (window.matchMedia("(min-width: 768px)").matches) setDesktopOpen(v => !v); else setMobileOpen(v => !v); }}
            className="flex size-11 items-center justify-center rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-50">
            <Menu size={22} aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2">
            <span className="hidden text-[10px] font-black uppercase tracking-wider text-neutral-400 sm:block">
              Class
            </span>
            <div className="relative">
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                aria-label="Select active class"
                className="max-w-[130px] cursor-pointer appearance-none truncate rounded-lg border border-neutral-200 bg-neutral-50 py-1.5 pl-3 pr-7 text-xs font-bold text-neutral-700 transition-colors hover:border-neutral-300 focus:outline-none focus:ring-1 focus:ring-prussian-blue/30 min-[380px]:max-w-[170px] sm:max-w-none"
              >
                <option value="">All Classes</option>
                <option value="unassigned">Unassigned</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
              <svg className="pointer-events-none absolute right-2 top-1/2 size-3 -translate-y-1/2 text-neutral-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <button type="button" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
              onMouseDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); toggleDropdown(); }}
              className="relative flex size-11 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 hover:bg-neutral-50">
              <Bell size={20} aria-hidden="true" />
              {unreadCount > 0 && <span className="absolute right-2 top-2 size-2.5 rounded-full border-2 border-white bg-red-500" />}
            </button>
            <NotificationDropdown />
          </div>
          <Link to="/profile" className="flex min-h-11 items-center gap-3 rounded-xl px-1.5 py-1 hover:bg-neutral-50" aria-label="Open profile">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-neutral-900">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs font-medium text-blue-700">{user?.title || "Administrator"}</p>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-prussian-blue text-sm font-bold text-white">
              {user?.avatar ? <img src={user.avatar} alt="" className="size-full object-cover" /> : <>{user?.firstName?.[0]}{user?.lastName?.[0]}</>}
            </span>
          </Link>
        </div>
      </header>
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 md:px-8 md:py-8 pb-12">{children}</div>
    </main>
  </div>;
}
