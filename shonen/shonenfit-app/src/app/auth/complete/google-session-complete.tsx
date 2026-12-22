"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { fetchMe } from "@/lib/api";
import { getSupabaseClient } from "@/lib/supabase";
import styles from "../auth.module.css";

export default function GoogleSessionComplete() {
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    let unsub: (() => void) | undefined;

    async function redirectAfterSession() {
      // Clean OAuth hash/code params from the URL to prevent replay loops
      if (typeof window !== "undefined" && (window.location.hash || window.location.search)) {
        window.history.replaceState(null, "", window.location.pathname);
      }

      const me = await fetchMe();
      if (cancelled) return;
      if (!me) {
        throw new Error("Could not load your profile from the backend server.");
      }

      const destination = !me.user.profileComplete
        ? "/auth/profile"
        : me.user.onboardingComplete
          ? "/dashboard"
          : me.user.activeCharacter
            ? "/onboarding/tour"
            : "/onboarding/character";
      window.location.replace(destination);
    }

    async function completeSignIn() {
      try {
        const client = getSupabaseClient();
        if (!client) {
          throw new Error("Supabase Auth is not configured on this app.");
        }

        const { data, error } = await client.auth.getSession();
        if (error) throw error;

        if (data.session?.access_token) {
          await redirectAfterSession();
          return;
        }

        // Wait briefly for Supabase OAuth hash/PKCE exchange to settle
        await new Promise<void>((resolve, reject) => {
          const timeout = window.setTimeout(() => {
            reject(new Error("Google sign-in timed out. Please try again."));
          }, 8000);

          const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
            if (session?.access_token) {
              window.clearTimeout(timeout);
              listener.subscription.unsubscribe();
              resolve();
            }
          });
          unsub = () => {
            window.clearTimeout(timeout);
            listener.subscription.unsubscribe();
          };
        });

        if (!cancelled) {
          await redirectAfterSession();
        }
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
      unsub?.();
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
