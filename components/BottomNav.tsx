"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Map, Route, PlusCircle, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/map", label: "Map", icon: Map },
  { href: "/plan", label: "Plan", icon: Route },
  { href: "/new", label: "List", icon: PlusCircle },
  { href: "/profile", label: "You", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-line bg-bg/95 backdrop-blur">
      <ul className="grid grid-cols-4 h-[72px] pb-[env(safe-area-inset-bottom)]">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "h-full flex flex-col items-center justify-center gap-1 text-xs transition",
                  active ? "text-brand" : "text-sub"
                )}
              >
                <Icon className={cn("h-6 w-6", active && "scale-110")} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
