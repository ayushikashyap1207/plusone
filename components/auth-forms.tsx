"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { demoAccounts, type DemoAccount } from "@/lib/demo";
import { cn } from "@/lib/utils";

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-[11px] leading-4 text-ink-500">{hint}</span> : null}
    </label>
  );
}

export function DemoButtons({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function enterDemo(account: DemoAccount) {
    setPending(account.email);
    setError("");
    const res = await fetch("/api/auth/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: account.email }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not open the demo account.");
      setPending(null);
      return;
    }
    router.push("/app");
    router.refresh();
  }

  return (
    <div className={cn("grid gap-2", compact ? "grid-cols-3" : "grid-cols-1 sm:grid-cols-3")}>
      {demoAccounts().map((account) => (
        <button
          key={account.email}
          type="button"
          onClick={() => enterDemo(account)}
          disabled={Boolean(pending)}
          className={cn(
            "group flex items-center justify-between gap-3 rounded-2xl border border-ink-950/10 bg-paper-50 px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-ink-950/25 hover:bg-white disabled:opacity-60",
            compact && "flex-col items-start gap-1 px-3 py-2.5",
          )}
        >
          <span>
            <span className="block text-xs font-bold text-ink-950">{account.name}</span>
            <span className="mt-0.5 block text-[10px] leading-3 text-ink-500">{account.label}</span>
          </span>
          {pending === account.email ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-coral-500" />
          ) : (
            <ArrowRight className="h-3.5 w-3.5 text-ink-400 transition group-hover:translate-x-0.5 group-hover:text-coral-500" />
          )}
        </button>
      ))}
      {error ? <p className="col-span-full text-xs font-semibold text-coral-600">{error}</p> : null}
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("aarav@demo.com");
  const [password, setPassword] = useState("demo1234");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setPending(false);
    if (!res.ok) {
      setError(data.error || "Could not log you in.");
      return;
    }
    router.push("/app");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <Field label="Email">
        <input
          className="input"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
        />
      </Field>
      <Field label="Password">
        <input
          className="input"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Your password"
          required
        />
      </Field>
      {error ? <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-semibold text-coral-600">{error}</p> : null}
      <button className="btn-coral mt-2 w-full" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
        {pending ? "Opening your account" : "Log in"}
      </button>
      <p className="text-center text-xs text-ink-500">
        New here?{" "}
        <Link href="/signup" className="font-bold text-ink-950 underline decoration-coral-500 decoration-2 underline-offset-4">
          Create a profile
        </Link>
      </p>
    </form>
  );
}

export function SignupForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    gender: "woman",
    interested_in: "men",
    city: "Bengaluru",
    area: "",
    intent: "Dating with intention",
    bio: "",
  });

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, age: Number(form.age), age_confirmed: ageConfirmed }),
    });
    const data = await res.json();
    setPending(false);
    if (!res.ok) {
      setError(data.error || "Could not create your account.");
      return;
    }
    router.push("/app");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name">
          <input className="input" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Ayushi" required />
        </Field>
        <Field label="Age" hint="18+ only">
          <input
            className="input"
            type="number"
            min={18}
            max={99}
            value={form.age}
            onChange={(e) => update("age", e.target.value)}
            placeholder="24"
            required
          />
        </Field>
      </div>
      <Field label="Email">
        <input className="input" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" required />
      </Field>
      <Field label="Password">
        <input className="input" type="password" minLength={8} value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="At least 8 characters" required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="I am a">
          <select className="input" value={form.gender} onChange={(e) => update("gender", e.target.value)}>
            <option value="woman">Woman</option>
            <option value="man">Man</option>
            <option value="non-binary">Non-binary</option>
            <option value="other">Prefer to self-describe</option>
          </select>
        </Field>
        <Field label="Interested in">
          <select className="input" value={form.interested_in} onChange={(e) => update("interested_in", e.target.value)}>
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="everyone">Everyone</option>
          </select>
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="City">
          <input className="input" value={form.city} onChange={(e) => update("city", e.target.value)} placeholder="Bengaluru" required />
        </Field>
        <Field label="Neighbourhood">
          <input className="input" value={form.area} onChange={(e) => update("area", e.target.value)} placeholder="Indiranagar" required />
        </Field>
      </div>
      <Field label="What are you looking for?">
        <select className="input" value={form.intent} onChange={(e) => update("intent", e.target.value)}>
          <option>Dating with intention</option>
          <option>Long-term, open to friends first</option>
          <option>Dating, open to something real</option>
          <option>Friends first</option>
        </select>
      </Field>
      <Field label="A short introduction" hint="No résumé. What would you actually want someone to know?">
        <textarea className="textarea" value={form.bio} onChange={(e) => update("bio", e.target.value)} placeholder="New to the city, looking for the best filter coffee and someone to try a pottery class with." required />
      </Field>
      <label className="flex items-start gap-2.5 rounded-xl border border-ink-950/10 bg-paper-100 p-3 text-[11px] leading-5 text-ink-600">
        <input
          type="checkbox"
          checked={ageConfirmed}
          onChange={(event) => setAgeConfirmed(event.target.checked)}
          required
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#BF2B54]"
        />
        <span>
          I confirm I am 18 or older and accept the <Link href="/legal" className="font-semibold underline">terms, privacy, and safety assumptions</Link>. This demo uses fictional seed data.
        </span>
      </label>
      {error ? <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-semibold text-coral-600">{error}</p> : null}
      <button className="btn-coral mt-2 w-full" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
        {pending ? "Creating your profile" : "Create profile and enter"}
      </button>
    </form>
  );
}
