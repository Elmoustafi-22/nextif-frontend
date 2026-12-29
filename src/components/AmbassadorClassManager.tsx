import { useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Button from "./Button";
import { Plus } from "./NextIFIcons";

export interface AmbassadorClass {
  _id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: "PLANNED" | "ACTIVE" | "CONCLUDED";
  ambassadorCount: number;
}

export function AmbassadorClassSelect({ classes, value, onChange }: {
  classes: AmbassadorClass[]; value: string; onChange: (id: string) => void;
}) {
  return <label className="block text-sm font-medium text-neutral-700">
    Ambassador Class
    <select className="mt-1 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5"
      value={value} onChange={e => onChange(e.target.value)}>
      <option value="">Unassigned</option>
      {classes.map(c => <option key={c._id} value={c._id}>{c.name} ({c.status.toLowerCase()})</option>)}
    </select>
  </label>;
}

export function AmbassadorClassManager({ classes, onRefresh }: { classes: AmbassadorClass[]; onRefresh: () => void }) {
  const year = new Date().getFullYear();
  const [name, setName] = useState("");
  const [start, setStart] = useState(year + "-01-01");
  const [end, setEnd] = useState(year + "-12-31");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function create(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      await axiosInstance.post("/admin/ambassador-classes", { name, startDate: start, endDate: end });
      setName(""); onRefresh();
    } catch (err: any) { setError(err.response?.data?.message || "Could not create class."); }
    finally { setBusy(false); }
  }
  async function conclude(id: string) {
    if (!confirm("Conclude this class? Membership history will be retained.")) return;
    setBusy(true); setError("");
    try { await axiosInstance.patch("/admin/ambassador-classes/" + id + "/conclude"); onRefresh(); }
    catch (err: any) { setError(err.response?.data?.message || "Could not conclude class."); }
    finally { setBusy(false); }
  }
  return <section className="space-y-4 rounded-2xl border border-neutral-100 bg-white p-5">
    <h2 className="text-lg font-bold text-neutral-900">Manage Ambassador Classes</h2>
    <p className="text-sm text-neutral-500">Create a yearly class and assign ambassadors to it. Classes conclude after their end date or when you conclude them early. Past members remain listed as alumni of that class. Account access remains unchanged.</p>
    <form onSubmit={create} className="grid gap-3 @min-[640px]:grid-cols-2 @min-[960px]:grid-cols-4 items-end">
      <label className="min-w-0 text-sm font-medium">Ambassador class name
        <input required maxLength={100} placeholder="e.g. Class of 2027" value={name} onChange={e => setName(e.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-neutral-200 px-3 py-2" />
      </label>
      <label className="min-w-0 text-sm font-medium">Start date
        <input required type="date" value={start} onChange={e => setStart(e.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-neutral-200 px-3 py-2" />
      </label>
      <label className="min-w-0 text-sm font-medium">End date
        <input required type="date" min={start} value={end} onChange={e => setEnd(e.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-neutral-200 px-3 py-2" />
      </label>
      <Button type="submit" disabled={busy} className="min-h-11 h-auto gap-2 px-4 @min-[640px]:col-span-2 @min-[960px]:col-span-1">
        <Plus size={18} aria-hidden="true" /> Create Class
      </Button>
    </form>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    {classes.length === 0 && <p className="text-sm text-neutral-500">No Ambassador Classes yet.</p>}
    {classes.map(c => <div key={c._id} className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
      <div><p className="flex flex-wrap items-center gap-2 font-semibold">{c.name} <span className={`rounded-full px-2 py-1 text-xs font-medium ${c.status === "CONCLUDED" ? "bg-neutral-100 text-neutral-700" : c.status === "ACTIVE" ? "bg-green-50 text-green-700" : "bg-blue-50 text-blue-700"}`}>{c.status}</span></p>
        <p className="text-xs text-neutral-500">{c.startDate.slice(0,10)} – {c.endDate.slice(0,10)} · {c.ambassadorCount} ambassadors</p></div>
      {c.status !== "CONCLUDED" && <Button variant="outline" size="sm" className="min-h-11 px-4 text-sm" disabled={busy} onClick={() => void conclude(c._id)}>Conclude Class</Button>}
    </div>)}
  </section>;
}
