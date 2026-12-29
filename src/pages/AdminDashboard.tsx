import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users, UserPlus, CheckSquare, MessageSquare, AlertCircle, Bell,
  Upload, ArrowRight, RefreshCcw,
} from "../components/NextIFIcons";
import Button from "../components/Button";
import axiosInstance from "../api/axiosInstance";
import { cn } from "../utils/cn";

interface DashboardData {
  stats: {
    activeAmbassadors: number;
    pendingSubmissions: number;
    openComplaints: number;
    messagesSent: number;
  };
  recentActivity: {
    id: string;
    ambassadorName: string;
    taskTitle: string;
    status: string;
    time: string;
  }[];
}

const numberFormat = new Intl.NumberFormat();
const dateFormat = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });
function formatActivityDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : dateFormat.format(date);
}

function StatCard({ title, value, icon: Icon, tone, to }: {
  title: string; value: number; icon: typeof Users; tone: string; to?: string;
}) {
  const content = <>
    <div className="flex items-start justify-between gap-2">
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tone)}>
        <Icon size={22} aria-hidden="true" />
      </span>
      {to && <ArrowRight size={18} aria-hidden="true" className="text-neutral-400" />}
    </div>
    <div className="mt-3">
      <p className="text-sm font-medium leading-5 text-neutral-600">{title}</p>
      <p className="mt-1 font-heading text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
        {numberFormat.format(value)}
      </p>
    </div>
  </>;
  const style = "block min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5";
  return to
    ? <Link to={to} className={cn(style, "transition-colors hover:border-blue-300 hover:bg-blue-50/40")}>{content}</Link>
    : <div className={style}>{content}</div>;
}

function StatusBadge({ status }: { status: string }) {
  const label = status === "SUBMITTED" ? "Pending review" : status.toLowerCase().replaceAll("_", " ");
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
    status === "COMPLETED" || status === "APPROVED" ? "bg-green-100 text-green-800"
      : status === "REJECTED" ? "bg-red-100 text-red-800"
      : "bg-blue-100 text-blue-800")}>{label}</span>;
}

const actions = [
  { title: "Add ambassador", description: "Create an individual account", to: "/ambassadors?add=1", icon: UserPlus },
  { title: "Bulk onboarding", description: "Import ambassadors from CSV", to: "/ambassadors?bulk=1", icon: Upload },
  { title: "Manage tasks", description: "View and create assignments", to: "/tasks", icon: CheckSquare },
  { title: "Announcements", description: "Manage platform announcements", to: "/announcements", icon: MessageSquare },
];

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState<Date | null>(null);
  const fetchStats = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await axiosInstance.get<DashboardData>("/admin/stats");
      setData(response.data); setUpdated(new Date());
    } catch {
      setError("Could not load dashboard data. Please try again.");
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void fetchStats(); }, [fetchStats]);

  return <div className="@container space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Administration</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">Admin Overview</h1>
        <p className="mt-1 text-base text-neutral-600">Monitor the ambassador program and access daily actions.</p>
      </div>
      <div className="flex items-center gap-3">
        {updated && <span className="text-xs text-neutral-600">Updated {updated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>}
        <Button variant="outline" className="gap-2 px-4" disabled={loading} onClick={() => void fetchStats()}>
          <RefreshCcw size={17} aria-hidden="true" /> {loading ? "Refreshing…" : "Refresh"}
        </Button>
      </div>
    </header>

    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
      <p className="text-sm font-medium">{error}</p>
      <Button variant="outline" className="px-4" onClick={() => void fetchStats()}>Retry</Button>
    </div>}

    {!data && loading && <div role="status" className="grid gap-3 @min-[340px]:grid-cols-2 @min-[960px]:grid-cols-4">
      <span className="sr-only">Loading dashboard</span>
      {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-36 rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="size-11 rounded-xl bg-neutral-100" /><div className="mt-4 h-4 w-28 rounded bg-neutral-100" />
        <div className="mt-2 h-6 w-16 rounded bg-neutral-100" />
      </div>)}
    </div>}

    {data && <>
      <section aria-label="Program statistics" className="grid gap-3 sm:gap-4 @min-[340px]:grid-cols-2 @min-[960px]:grid-cols-4">
        <StatCard title="Active ambassadors" value={data.stats.activeAmbassadors} icon={Users} tone="bg-blue-100 text-blue-700" to="/ambassadors" />
        <StatCard title="Pending submissions" value={data.stats.pendingSubmissions} icon={CheckSquare} tone="bg-amber-100 text-amber-800" to="/tasks" />
        <StatCard title="Open complaints" value={data.stats.openComplaints} icon={AlertCircle} tone="bg-red-100 text-red-700" to="/complaints" />
        <StatCard title="Ambassador notifications" value={data.stats.messagesSent} icon={Bell} tone="bg-purple-100 text-purple-700" />
      </section>

      <div className="grid items-start gap-6 @min-[900px]:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 p-5">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-neutral-900">Recent activity</h2>
              <p className="mt-1 text-sm text-neutral-600">Latest ambassador task submissions</p>
            </div>
            <Link to="/tasks" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-blue-700 hover:bg-blue-50">
              View tasks <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {data.recentActivity.length ? <ul className="divide-y divide-neutral-100">
            {data.recentActivity.map(row => <li key={row.id} className="grid gap-2 p-5 @min-[700px]:grid-cols-[minmax(0,1fr)_auto] @min-[700px]:items-center">
              <div className="min-w-0">
                <p className="break-words font-semibold text-neutral-900">{row.ambassadorName}</p>
                <p className="mt-1 break-words text-sm text-neutral-600">{row.taskTitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={row.status} />
                <time dateTime={row.time} className="text-xs text-neutral-600">{formatActivityDate(row.time)}</time>
              </div>
            </li>)}
          </ul> : <p className="px-5 py-12 text-center text-sm text-neutral-600">No recent task submissions yet.</p>}
        </section>

        <section className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight text-neutral-900">Quick actions</h2>
          <p className="mt-1 text-sm text-neutral-600">Common administration tasks</p>
          <div className="mt-4 space-y-2">
            {actions.map(({ title, description, to, icon: Icon }) => <Link key={title} to={to}
              className="group flex min-h-16 items-center gap-3 rounded-xl border border-neutral-200 p-3 transition-colors hover:border-blue-300 hover:bg-blue-50">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><Icon size={20} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-neutral-900">{title}</span>
                <span className="mt-0.5 block text-xs leading-5 text-neutral-600">{description}</span>
              </span>
              <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-neutral-400 group-hover:text-blue-700" />
            </Link>)}
          </div>
        </section>
      </div>
    </>}
  </div>;
}
