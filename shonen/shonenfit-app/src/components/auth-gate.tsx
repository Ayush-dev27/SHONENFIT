"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LockKeyhole, ShieldCheck } from "lucide-react";

/**
 * Wraps a page that requires auth. If the user isn't logged in,
 * shows an access gate with login/signup CTAs instead of children.
 */
export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"loading" | "ok" | "gate">("loading");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.status !== "ok") {
          setState("gate");
          return;
        }
        if (data.user?.profileComplete === false) {
          window.location.replace("/auth/profile");
          return;
        }
        if (!data.user?.onboardingComplete) {
          window.location.replace(
            data.user?.activeCharacter ? "/onboarding/tour" : "/onboarding/character",
          );
          return;
        }
        setState("ok");
      })
      .catch(() => !cancelled && setState("gate"));
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === "loading") {
    return (
      <div className="auth-gate">
        <div className="icon" style={{ animation: "spin 1.4s linear infinite" }}>
          <ShieldCheck size={26} />
        </div>
        <p style={{ color: "var(--text-muted)" }}>VERIFYING CREDENTIALS...</p>
      </div>
    );
  }
  if (state === "gate") {
    return (
      <div className="auth-gate">
        <div className="icon">
          <LockKeyhole size={26} />
        </div>
        <h2>ACCESS RESTRICTED</h2>
        <p>
          You must join the corps to access the training grounds, dashboards, and warrior chat. Your progression ledger starts the moment you authenticate.
        </p>
        <div className="btns">
          <Link href="/auth" className="mini-btn">
            LOG IN WITH GOOGLE
          </Link>
          <Link href="/auth?mode=signup" className="mini-btn primary">
            SIGN UP WITH GOOGLE
          </Link>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
