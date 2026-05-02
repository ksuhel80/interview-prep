import { redirect } from "next/navigation";

import { SetupForm } from "@/components/SetupForm";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function HomePage() {
  let user: { email?: string | null } | null = null;

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user: fetchedUser },
    } = await supabase.auth.getUser();
    user = fetchedUser;
  } catch {
    // If auth fails during build or runtime, we'll handle it by redirecting below
  }

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="page-bg min-h-screen">
      <div className="relative mx-auto flex min-h-screen w-full max-w-md items-center justify-center px-6 py-10">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="glass-card relative w-full p-8">
          <p className="mb-2 text-center text-xs uppercase tracking-[0.2em] text-fuchsia-200/90">
            Session Setup
          </p>
          <h1 className="gradient-text mb-2 text-center text-3xl font-semibold tracking-tight">
            Interview Setup
          </h1>
          <p className="mb-6 text-center text-sm text-slate-300">
            Choose your role, level, and focus area to begin.
          </p>
          <SetupForm />
        </div>
      </div>
    </main>
  );
}
