import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <>
      <h1>Sign in</h1>
      {isSupabaseConfigured ? (
        <LoginForm />
      ) : (
        <p>
          Accounts are not enabled on this deployment yet. Everything works without an account, and your
          progress is kept in this browser.
        </p>
      )}
    </>
  );
}
