"use client";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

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
    <form onSubmit={onSubmit}>
      <label htmlFor="email">Email</label>
      <br />
      <input
        id="email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ padding: "0.5rem", width: "100%", maxWidth: "24rem" }}
      />
      <br />
      <button
        type="submit"
        disabled={state === "sending"}
        style={{ marginTop: "0.75rem", padding: "0.5rem 1rem" }}
      >
        Email me a sign-in link
      </button>
      <p role="status" aria-live="polite">
        {state === "sent" && "Check your inbox for the sign-in link."}
        {state === "error" && "Something went wrong. Please try again."}
      </p>
    </form>
  );
}
