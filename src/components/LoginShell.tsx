import type { ReactNode } from "react";

export default function LoginShell({ portal, description, children }: {
  portal: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-dvh bg-slate-50 lg:grid lg:grid-cols-2">
      <aside className="relative hidden lg:flex min-h-dvh flex-col justify-between overflow-hidden bg-gradient-to-br from-[#002d62] via-[#003370] to-[#001d42] px-12 xl:px-20 py-12 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <img src="/nextif-mark.svg" alt="" className="h-10 w-10 rounded-xl shadow-sm" />
          <span className="text-xl font-bold tracking-tight">NextIF</span>
        </div>

        <div className="relative max-w-lg py-12">
          <span className="inline-flex items-center rounded-full border border-blue-300/25 bg-blue-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-blue-100">
            {portal} Portal
          </span>
          <h2 className="mt-5 text-4xl xl:text-5xl font-bold leading-tight tracking-tight">
            Welcome to NextIF
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-blue-100/90">
            {description}
          </p>
        </div>

        <p className="relative text-xs text-blue-200/70">
          &copy; {new Date().getFullYear()} NextIF. All rights reserved.
        </p>
      </aside>

      <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[440px]">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-9 shadow-lg shadow-slate-200/60">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <img src="/nextif-mark.svg" alt="NextIF" className="h-10 w-10 rounded-xl" />
              <div>
                <span className="block text-base font-bold tracking-tight text-slate-900">NextIF</span>
                <span className="block text-xs font-medium text-slate-500">{portal} Portal</span>
              </div>
            </div>
            {children}
          </div>
          <footer className="mt-6 text-center text-xs leading-relaxed text-slate-500 lg:hidden">
            &copy; {new Date().getFullYear()} NextIF {portal} Portal. All rights reserved.
          </footer>
        </div>
      </div>
    </main>
  );
}
