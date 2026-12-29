import { useEffect, useRef, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Button from "./Button";
import { AmbassadorClassSelect, type AmbassadorClass } from "./AmbassadorClassManager";

export default function AssignAmbassadorClassDialog({ ambassador, classes, onClose, onAssigned }: {
  ambassador: { _id: string; firstName: string; lastName: string };
  classes: AmbassadorClass[]; onClose: () => void; onAssigned: () => void;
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
    if (!classId) return;
    setBusy(true); setError("");
    try {
      await axiosInstance.post("/admin/ambassadors/" + ambassador._id + "/ambassador-classes", { classId });
      onAssigned(); onClose();
    } catch (err: any) { setError(err.response?.data?.message || "Could not assign class."); }
    finally { setBusy(false); }
  }
  return <dialog ref={ref} aria-labelledby="assign-class-title" onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}
    className="m-auto w-[min(94vw,440px)] rounded-2xl bg-white p-6 shadow-xl backdrop:bg-neutral-900/50">
    <form onSubmit={submit} className="space-y-4">
      <h2 id="assign-class-title" className="text-lg font-bold">Assign class</h2>
      <p className="text-sm text-neutral-600">{ambassador.firstName} {ambassador.lastName} · Existing memberships are retained.</p>
      <AmbassadorClassSelect classes={classes} value={classId} onChange={setClassId} />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={!classId || busy}>Assign</Button>
      </div>
    </form>
  </dialog>;
}
