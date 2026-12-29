import { useEffect, useRef, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Button from "./Button";
import Input from "./Input";

export default function InviteAdminDialog({ onClose, onCreated }: {
  onClose: () => void;
  onCreated: (emailSent: boolean) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", title: "" });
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
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await axiosInstance.post("/admin/invitations", form);
      onCreated(response.data.emailSent);
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not create the invitation.");
    } finally { setBusy(false); }
  };
  return <dialog ref={ref} aria-labelledby="invite-admin-title" onCancel={event => {
    event.preventDefault();
    if (!busy) onClose();
  }} className="m-auto w-[min(92vw,480px)] rounded-2xl bg-white p-6 text-neutral-900 shadow-xl backdrop:bg-neutral-900/50">
    <form onSubmit={submit} className="space-y-4">
      <div>
        <h2 id="invite-admin-title" className="text-xl font-bold">Invite administrator</h2>
        <p className="mt-1 text-sm text-neutral-600">The recipient gets a link to set their own password. It expires in 24 hours.</p>
      </div>
      {([ ["firstName", "First name"], ["lastName", "Last name"], ["email", "Email address"], ["title", "Job title"] ] as const).map(([key, label]) =>
        <Input key={key} label={label} type={key === "email" ? "email" : "text"} required
          maxLength={key === "email" ? 254 : 100} value={form[key]}
          onChange={event => setForm({ ...form, [key]: event.target.value })} />)}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
        <Button type="submit" isLoading={busy}>Send invitation</Button>
      </div>
    </form>
  </dialog>;
}
