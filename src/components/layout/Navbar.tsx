"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Home, PlusSquare, ListTodo, UserCircle, Briefcase, LogOut, ChevronDown } from "lucide-react";
import { useState } from "react";

const navItems = [
  { name: "Home", href: "/", icon: Home },
  { name: "Report", href: "/raise-issue", icon: PlusSquare },
  { name: "My Issues", href: "/my-complaints", icon: ListTodo },
  { name: "Admin", href: "/admin", icon: Briefcase },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (status === "loading" || status === "unauthenticated") {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-surface border-t border-border-light pb-safe md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="hidden md:flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-white font-bold text-sm">
              P
            </div>
            <span className="font-bold text-primary tracking-tight">Gram Panchayat Portal</span>
          </div>

          {/* Nav Links */}
          <div className="flex justify-around w-full md:w-auto md:gap-8">
            {navItems.map((item) => {
              if (item.name === "Admin" && (session?.user as any)?.role !== "admin") {
                return null;
              }
              
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col md:flex-row items-center gap-1 md:gap-2 px-2 py-1 transition-colors",
                    isActive
                      ? "text-primary md:border-b-2 md:border-primary"
                      : "text-text-muted hover:text-primary"
                  )}
                >
                  <Icon size={20} />
                  <span className="text-[10px] md:text-sm font-medium">{item.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Auth section (desktop only) */}
          <div className="hidden md:block relative">
            {status === "loading" ? (
              <div className="w-24 h-8 rounded-md bg-border-light/50 animate-pulse" />
            ) : session?.user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 text-text-main hover:text-primary transition-colors"
                >
                  <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-sm">
                    {session.user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium max-w-[120px] truncate">{session.user.name}</span>
                  <ChevronDown size={16} />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 top-10 w-44 bg-surface border border-border-light rounded-lg shadow-lg py-1 z-50">
                    <div className="px-4 py-2 border-b border-border-light">
                      <p className="text-xs font-bold text-text-main truncate">{session.user.name}</p>
                      <p className="text-[10px] text-text-muted capitalize">{(session.user as any).role || "Citizen"}</p>
                    </div>
                    <Link
                      href="/my-complaints"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-text-main hover:bg-background transition-colors"
                    >
                      My Issues
                    </Link>
                    <button
                      onClick={() => { signOut({ callbackUrl: "/" }); setDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <LogOut size={14} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 text-text-muted hover:text-primary transition-colors"
              >
                <UserCircle size={24} />
                <span className="text-sm font-medium">Citizen Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
