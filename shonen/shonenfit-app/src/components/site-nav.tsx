"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Shield } from "lucide-react";

type Me = {
  username: string;
  totalExp: number;
  grade: string;
  logCount: number;
};

export default function SiteNav() {
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.status === "ok") {
          if (data.user.profileComplete === false) {
            window.location.replace("/auth/profile");
            return;
          }
          if (!data.user.onboardingComplete) {
            window.location.replace(
              data.user.activeCharacter ? "/onboarding/tour" : "/onboarding/character",
            );
            return;
          }
          setMe({
            username: data.user.username,
            totalExp: data.user.totalExp,
            grade: data.user.grade,
            logCount: data.user.logCount,
          });
        }
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const links = [
    { href: "/training", label: "Training Arcs" },
    { href: "/chat", label: "Warrior Chat" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/analytics", label: "Analytics" },
  ];

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    setMe(null);
    window.location.href = "/";
  }

  return (
    <nav className="app-nav">
      <Link href="/" className="logo" aria-label="SHONENFIT home">
        <span>SHONEN</span>
        <span className="fit-badge">FIT</span>
      </Link>
      <div className="links">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={pathname === l.href || pathname.startsWith(l.href + "/") ? "active" : ""}
          >
            {l.label}
          </Link>
        ))}
      </div>
      <div className="actions">
        {loaded && me ? (
          <>
            <span className="callsign">
              <span className="dot" />
              {me.username.toUpperCase()} · {me.grade}
            </span>
            <button className="mini-btn" onClick={logout} aria-label="Log out">
              <LogOut size={13} />
              <span style={{ marginLeft: 6 }}>EXIT</span>
            </button>
          </>
        ) : loaded ? (
          <>
            <Link href="/auth" className="mini-btn">
              LOGIN
            </Link>
            <Link href="/auth?mode=signup" className="mini-btn primary">
              <Shield size={13} />
              <span style={{ marginLeft: 6 }}>JOIN</span>
            </Link>
          </>
        ) : (
          <span className="callsign">
            <span className="dot" style={{ background: "var(--text-muted)" }} />
            SYNCING...
          </span>
        )}
      </div>
    </nav>
  );
}
