"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function FloatingLogout() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await supabase.auth.signOut();
      localStorage.removeItem("interviewSession");
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="fixed top-6 right-6 z-50">
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2 pr-4 backdrop-blur-md shadow-xl transition-all hover:bg-white/10">
        <div className="flex flex-col items-end px-2">
          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Signed in as</p>
          <p className="text-xs text-white font-medium truncate max-w-[150px]">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 hover:text-fuchsia-300 disabled:cursor-not-allowed disabled:opacity-70 border border-white/10"
        >
          {loading ? "..." : "Logout"}
        </button>
      </div>
    </div>
  );
}
