import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { PageHeader } from "@/components/layout/page-header";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <>
      <PageHeader title="Sign in">
        {isSupabaseConfigured
          ? "We email you a sign-in link. There is no password."
          : "Accounts are not enabled on this deployment yet. Everything works without an account, and your progress is kept in this browser."}
      </PageHeader>
      {isSupabaseConfigured && <LoginForm />}
    </>
  );
}
