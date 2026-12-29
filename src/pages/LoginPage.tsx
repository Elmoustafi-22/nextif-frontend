import { useState } from "react";
import LoginShell from "../components/LoginShell";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowRight } from "../components/NextIFIcons";
import Input from "../components/Input";
import Button from "../components/Button";
import axiosInstance from "../api/axiosInstance";
import { useAuthStore } from "../store/useAuthStore";

const LoginPage = () => {
  const [role, setRole] = useState<"ambassador" | "admin">("ambassador");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await axiosInstance.post(`/auth/${role}/login`, {
        email: formData.email,
        password: formData.password,
      });
      const { user, token } = response.data;

      setAuth(user, token);
      navigate("/dashboard");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LoginShell portal="Ambassadors" description="Manage tasks, events, submissions, and portal activities.">
      <header className="mb-7">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Sign in
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Access the NextIF Ambassadors Portal.
        </p>
      </header>

      <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        {(["ambassador", "admin"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => { setRole(r); setError(""); }}
            className={`rounded-lg py-2 text-sm font-semibold capitalize transition ${
              role === r ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="name@nextif.com"
          required
          value={formData.email}
          onChange={e => setFormData({ ...formData, email: e.target.value })}
          icon={<Mail className="h-4 w-4 text-slate-500" />}
        />
        <div>
          <Input label="Password" type="password" autoComplete="current-password" required
            placeholder="Enter your password" value={formData.password}
            onChange={e => setFormData({ ...formData, password: e.target.value })}
            icon={<Lock className="h-4 w-4 text-slate-500" />} />
          <div className="mt-2 text-right">
            <button type="button" onClick={() => navigate("/forgot-password", { state: { role } })}
              className="text-sm font-semibold text-blue-700 hover:underline">Forgot password?</button>
          </div>
        </div>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <Button type="submit" className="w-full" isLoading={isLoading} rightIcon={<ArrowRight size={18} />}>
          Sign in
        </Button>
      </form>
    </LoginShell>
  );
};

export default LoginPage;
