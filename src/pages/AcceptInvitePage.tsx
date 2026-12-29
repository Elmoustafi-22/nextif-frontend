import { useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import Input from "../components/Input";
import Button from "../components/Button";

export default function AcceptInvitePage() {
  const [params] = useState(() => new URLSearchParams(window.location.hash.slice(1)));
  const token = params.get("token") || "";
  const role = params.get("role") === "ambassador" ? "ambassador" : "admin";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    setError("");
    try {
      await axiosInstance.post(
        role === "ambassador" ? "/auth/ambassador/accept-invite" : "/auth/admin/accept-invite",
        { token, password }
      );
      window.history.replaceState(null, "", window.location.pathname);
      setPassword(""); setConfirm(""); setDone(true);
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not accept the invitation.");
    } finally { setBusy(false); }
  };
  return <main className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
    <section className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-neutral-900">
        {role === "ambassador" ? "Set ambassador password" : "Set administrator password"}
      </h1>
      {done ? <div className="mt-4 space-y-4" role="status">
        <p>Your password has been set.</p><Link className="font-semibold text-blue-700 underline" to="/login">Sign in</Link>
      </div> : !/^[a-f0-9]{64}$/.test(token) ? <p className="mt-4 text-neutral-700">This invitation link is invalid. Ask an administrator to resend it.</p> :
        <form onSubmit={submit} className="mt-5 space-y-4">
          <p className="text-sm text-neutral-600">Choose a password with at least 8 characters.</p>
          <Input label="Password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required value={password} onChange={e => setPassword(e.target.value)} />
          <Input label="Confirm password" type="password" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} />
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <Button type="submit" isLoading={busy} className="w-full">Set password</Button>
        </form>}
    </section>
  </main>;
}
