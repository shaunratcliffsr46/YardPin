import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import BottomNav from "@/components/BottomNav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-dvh pb-[72px]">
      {children}
      <BottomNav />
    </div>
  );
}
