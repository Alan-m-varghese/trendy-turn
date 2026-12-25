"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/account";
  const callbackError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    callbackError === "admin_required"
      ? "Admin privileges are required to access the Merchant Console."
      : callbackError
        ? "Authentication failed. Please try again."
        : null
  );

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError(
        "Supabase environment variables are not configured in .env.local yet."
      );
      return;
    }

    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    router.push(nextPath);
    router.refresh();
  };

  const handleGoogleLogin = async () => {
    setError(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError(
        "Supabase environment variables are not configured in .env.local yet."
      );
      return;
    }

    setOauthLoading(true);
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
      nextPath
    )}`;
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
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
          Member Access
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-obsidian">
          Sign In to Trendy Turn
        </h1>
        <p className="mt-1.5 text-xs text-plum-muted">
          Track orders, manage saved delivery addresses, and checkout faster.
        </p>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-crimson-800/25 bg-crimson-50 p-3 text-xs text-crimson-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson-800" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6">
          <button
            type="button"
            disabled={oauthLoading}
            onClick={handleGoogleLogin}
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
            {oauthLoading ? "Connecting Google..." : "Continue with Google"}
          </button>
        </div>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-sand-border" />
          <span className="text-[10px] font-semibold uppercase tracking-widest text-plum-muted">
            Or with Email
          </span>
          <div className="h-px flex-1 bg-sand-border" />
        </div>

        <form onSubmit={handleEmailLogin} className="space-y-4">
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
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
            Sign In <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-plum-muted">
          New to Trendy Turn?{" "}
          <Link
            href="/signup"
            className="font-semibold text-crimson-800 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center text-xs text-plum-muted">
          Loading sign-in...
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
