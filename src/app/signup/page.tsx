"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError(
        "Supabase environment variables are not configured in .env.local yet."
      );
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
        },
      },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data.user && data.session) {
      await supabase
        .from("profiles")
        .update({ full_name: fullName.trim(), phone: phone.trim() })
        .eq("id", data.user.id);
      window.location.href = "/account";
      return;
    }

    setSuccessMsg(
      "Account created! Check your inbox for the verification link to activate your Trendy Turn account."
    );
  };

  const handleGoogleSignup = async () => {
    setError(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError(
        "Supabase environment variables are not configured in .env.local yet."
      );
      return;
    }

    setOauthLoading(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/account`,
      },
    });
    if (oauthError) {
      setOauthLoading(false);
      setError(oauthError.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6 lg:py-20">
      <div className="rounded-2xl border border-sand-border bg-white p-6 sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-crimson-800">
          Join Trendy Turn
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-obsidian">
          Create Your Account
        </h1>
        <p className="mt-1.5 text-xs text-plum-muted">
          Save Indian shipping addresses and view live courier tracking.
        </p>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-crimson-800/25 bg-crimson-50 p-3 text-xs text-crimson-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson-800" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="mt-6">
          <button
            type="button"
            disabled={oauthLoading}
            onClick={handleGoogleSignup}
            className="flex w-full items-center justify-center gap-2.5 rounded-full border border-sand-border bg-alabaster/60 px-4 py-3 text-xs font-semibold text-obsidian transition hover:border-obsidian/40 hover:bg-alabaster disabled:opacity-50 cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            {oauthLoading ? "Connecting Google..." : "Sign up with Google"}
          </button>
        </div>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-sand-border" />
          <span className="text-[10px] font-semibold uppercase tracking-widest text-plum-muted">
            Or with Email
          </span>
          <div className="h-px flex-1 bg-sand-border" />
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-obsidian">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-plum-muted" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ananya Sharma"
                className="w-full rounded-xl border border-sand-border bg-alabaster/50 py-3 pl-10 pr-4 text-sm text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-obsidian">
              Mobile Number
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-plum-muted" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98201 45678"
                className="w-full rounded-xl border border-sand-border bg-alabaster/50 py-3 pl-10 pr-4 text-sm text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-obsidian">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-plum-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-xl border border-sand-border bg-alabaster/50 py-3 pl-10 pr-4 text-sm text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-obsidian">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-plum-muted" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-sand-border bg-alabaster/50 py-3 pl-10 pr-4 text-sm text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="crimson"
            size="lg"
            fullWidth
            isLoading={loading}
          >
            Create Account <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-plum-muted">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-crimson-800 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
