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

        <form onSubmit={handleEmailLogin} className="mt-6 space-y-4">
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
