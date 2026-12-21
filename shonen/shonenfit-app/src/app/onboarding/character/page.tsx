"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import TrainingRoster from "@/app/training/training-roster";
import styles from "../onboarding.module.css";

type PageState = "checking" | "ready" | "error";

export default function OnboardingCharacterPage() {
  const [state, setState] = useState<PageState>("checking");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/me", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          window.location.replace("/auth");
          return null;
        }
        return response.json() as Promise<{
          status?: string;
          user?: {
            profileComplete?: boolean;
            onboardingComplete?: boolean;
            activeCharacter?: string | null;
          };
        }>;
      })
      .then((result) => {
        if (cancelled || !result) return;
        if (result.status !== "ok") {
          window.location.replace("/auth");
          return;
        }
        if (!result.user?.profileComplete) {
          window.location.replace("/auth/profile");
          return;
        }
        if (result.user.onboardingComplete) {
          window.location.replace("/dashboard");
          return;
        }
        if (result.user.activeCharacter) {
          window.location.replace("/onboarding/tour");
          return;
        }
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMessage("Your account could not be checked. Return to sign-in and try again.");
          setState("error");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/" aria-label="SHONENFIT home">
          SHONEN<span>FIT</span>
        </Link>
        <span className={styles.step}>YOUR FIRST ARC · STEP 1 OF 2</span>
      </header>
      <section className={styles.content}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>CHOOSE YOUR STARTING POINT</span>
          <h1>Choose your <span>warrior.</span></h1>
          <p>
            Pick the character whose training style motivates you. Next, we&apos;ll walk you through
            the tools and training flow you&apos;ll use across SHONENFIT.
          </p>
        </div>
        {state === "checking" && <p className={styles.status}>Preparing your character roster…</p>}
        {state === "error" && (
          <p className={styles.error} role="alert">
            {errorMessage} <Link href="/auth">Return to Google sign-in</Link>
          </p>
        )}
        {state === "ready" && <TrainingRoster onboarding />}
      </section>
    </main>
  );
}
