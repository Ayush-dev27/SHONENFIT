"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import styles from "../auth.module.css";

export default function GoogleSessionComplete() {
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function completeSignIn() {
      try {
        const response = await fetch("/api/auth/google/complete", {
          method: "POST",
          cache: "no-store",
        });
        const result = (await response.json()) as {
          status?: string;
          message?: string;
          profileComplete?: boolean;
          onboardingComplete?: boolean;
          activeCharacter?: string | null;
        };
        if (!response.ok || result.status !== "ok") {
          throw new Error(result.message || "Google sign-in could not be completed.");
        }
        if (cancelled) return;
        const destination = !result.profileComplete
          ? "/auth/profile"
          : result.onboardingComplete
            ? "/dashboard"
            : result.activeCharacter
              ? "/onboarding/tour"
              : "/onboarding/character";
        window.location.replace(destination);
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "Google sign-in could not be completed.",
          );
        }
      }
    }

    void completeSignIn();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className={styles.page}>
      <div className={styles.ambient} aria-hidden="true" />
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/" aria-label="SHONENFIT home">
          SHONEN<span>FIT</span>
        </Link>
      </header>
      <section className={styles.stage}>
        <div className={styles.profileCard} role="status" aria-live="polite">
          {errorMessage ? (
            <>
              <p className={styles.formKicker}>SIGN-IN COULD NOT BE COMPLETED</p>
              <h1>One more try.</h1>
              <p>{errorMessage}</p>
              <Link className={styles.submitButton} href="/auth">
                Return to Google sign-in
              </Link>
            </>
          ) : (
            <p className={styles.profileProgress}>
              <LoaderCircle className={styles.spinner} size={20} />
              <span>Verifying your Google account…</span>
            </p>
          )}
        </div>
      </section>
      <footer className={styles.pageFooter}>
        <span>© 2026 SHONENFIT</span>
        <span>TRAIN BEYOND THE LIMITS</span>
      </footer>
    </main>
  );
}
