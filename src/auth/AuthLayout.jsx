import { Headset, ShieldCheck, Sparkles, TicketCheck } from 'lucide-react'

export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1.05fr)_minmax(450px,0.95fr)]">
      <section className="relative hidden overflow-hidden bg-indigo-950 px-12 py-12 text-white lg:flex lg:flex-col xl:px-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_15%,rgba(129,140,248,0.36),transparent_42%),radial-gradient(ellipse_at_85%_85%,rgba(99,102,241,0.32),transparent_45%)]" />
        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <Headset size={23} />
          </span>
          <span className="text-lg font-semibold tracking-tight">HelpDesk</span>
        </div>

        <div className="relative my-auto max-w-xl py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-300/25 bg-white/5 px-3 py-1.5 text-xs font-medium text-indigo-100">
            <Sparkles size={14} />
            A clearer way to get support
          </span>
          <h1 className="mt-7 text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">
            Support that keeps your work moving.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-indigo-100/80">
            Bring every request into one focused workspace. Follow progress, share the details, and stay in the loop.
          </p>

          <div className="mt-10 space-y-4">
            <div className="flex items-center gap-3 text-sm text-indigo-50/90">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <TicketCheck size={17} />
              </span>
              Keep requests organized from start to resolution
            </div>
            <div className="flex items-center gap-3 text-sm text-indigo-50/90">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <ShieldCheck size={17} />
              </span>
              Secure access based on your account role
            </div>
          </div>
        </div>

        <p className="relative text-xs text-indigo-200/60">
          Secure support workspace · Role-aware access
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-9 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Headset size={21} />
            </span>
            <span className="font-semibold text-slate-900">HelpDesk</span>
          </div>
          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-[28px]">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>
          </div>
          {children}
          <div className="mt-7 text-center text-sm text-slate-500">{footer}</div>
        </div>
      </section>
    </main>
  )
}
