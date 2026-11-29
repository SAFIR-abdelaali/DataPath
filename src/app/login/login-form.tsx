"use client";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return setState("error");
    setState("sending");
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setState(error ? "error" : "sent");
  }

  return (
    <form onSubmit={onSubmit} className="max-w-sm">
      <label htmlFor="email" className="text-ink-secondary mb-1 block text-sm">
        Email
      </label>
      <input
        id="email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="border-line bg-surface-1 text-ink h-11 w-full rounded-md border px-3"
      />
      <Button type="submit" disabled={state === "sending"} className="mt-3 w-full">
        Email me a sign-in link
      </Button>
      <p role="status" aria-live="polite">
        {state === "sent" && "Check your inbox for the sign-in link."}
        {state === "error" && "Something went wrong. Please try again."}
      </p>
    </form>
  );
}
