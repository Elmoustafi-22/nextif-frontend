import { useEffect, useRef, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Button from "./Button";
import { AmbassadorClassSelect, type AmbassadorClass } from "./AmbassadorClassManager";

export interface ClassSelection {
  allMatching: boolean;
  ids: string[];
  excludedIds: string[];
  filters: { search: string; status: string; class: string };
}

export default function BulkAssignAmbassadorClassDialog({ classes, selection, count, onClose, onAssigned }: {
  classes: AmbassadorClass[]; selection: ClassSelection; count: number;
  onClose: () => void; onAssigned: (assigned: number, matched: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [classId, setClassId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!classId || !count) return;
    setBusy(true); setError("");
    try {
      const response = await axiosInstance.post("/admin/ambassadors/assign-class", { ...selection, classId });
      onAssigned(response.data.assignedCount, response.data.matchedCount);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not assign ambassadors.");
    } finally { setBusy(false); }
  }
  return <dialog ref={ref} aria-labelledby="bulk-class-title"
    onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}
    className="m-auto w-[min(94vw,440px)] rounded-2xl bg-white p-6 shadow-xl backdrop:bg-neutral-900/50">
    <form onSubmit={submit} className="space-y-4">
      <h2 id="bulk-class-title" className="text-lg font-bold">Assign ambassadors to a class</h2>
      <p className="text-sm text-neutral-600">{count} ambassadors selected. Existing memberships will be retained. No emails will be sent.</p>
      <AmbassadorClassSelect classes={classes} value={classId} onChange={setClassId} />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={!classId || busy}>Assign selected</Button>
      </div>
    </form>
  </dialog>;
}
