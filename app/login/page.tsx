import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage() {
  let user: { id: string } | null = null;

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user: fetchedUser },
    } = await supabase.auth.getUser();
    user = fetchedUser;
  } catch {
    throw new Error("Failed to load login session");
  }

  if (user) {
    redirect("/");
  }

  return (
    <main className="page-bg min-h-screen">
      <div className="relative mx-auto flex min-h-screen w-full max-w-md items-center justify-center px-6 py-10">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="glass-card relative w-full p-8">
          <p className="mb-2 text-center text-xs uppercase tracking-[0.2em] text-fuchsia-200/90">
            Welcome Back
          </p>
          <h1 className="gradient-text mb-1 text-center text-3xl font-semibold tracking-tight">
            AI Interview Prep
          </h1>
          <p className="mb-6 text-center text-sm text-slate-300">
            Sign in to your account and continue your interview journey.
          </p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
