"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Check, LoaderCircle, Ruler, Scale, UserRound } from "lucide-react";
import styles from "../auth.module.css";

type ProfileState = "loading" | "ready";

export default function ProfileSetupPage() {
  const [state, setState] = useState<ProfileState>("loading");
  const [isSubmitting, setIsSubmitting] = useState(false);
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
        if (result.user?.profileComplete) {
          window.location.replace(
            result.user.onboardingComplete
              ? "/dashboard"
              : result.user.activeCharacter
                ? "/onboarding/tour"
                : "/onboarding/character",
          );
          return;
        }
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMessage("Your profile could not be checked. Please return to sign-in and try again.");
          setState("ready");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const formData = new FormData(event.currentTarget);
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: Number(formData.get("age")),
          height: Number(formData.get("height")),
          weight: Number(formData.get("weight")),
        }),
      });
      const result = (await response.json()) as { status?: string; message?: string };
      if (!response.ok || result.status !== "ok") {
        throw new Error(result.message || "Your profile could not be saved.");
      }
      window.location.replace("/onboarding/character");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Your profile could not be saved.");
      setIsSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.ambient} aria-hidden="true" />
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/" aria-label="SHONENFIT home">
          SHONEN<span>FIT</span>
        </Link>
        <Link className={styles.backLink} href="/auth">
          <ArrowLeft size={15} />
          <span>Sign-in options</span>
        </Link>
      </header>
      <section className={styles.stage}>
        <div className={styles.profileCard}>
          <p className={styles.formKicker}>
            <Check size={13} />
            GOOGLE ACCOUNT VERIFIED
          </p>
          <h1>Set your baseline.</h1>
          <p>
            Add a few details so your training arc can start at the right level. You can update these
            measurements later.
          </p>
          {state === "loading" ? (
            <p className={styles.profileProgress}>
              <LoaderCircle className={styles.spinner} size={20} />
              Checking your profile…
            </p>
          ) : (
            <form className={styles.profileForm} onSubmit={saveProfile}>
              <div className={styles.profileFields}>
                <label className={styles.field}>
                  <span><UserRound size={12} /> Age <small>YEARS</small></span>
                  <input name="age" type="number" min="13" max="120" step="1" placeholder="25" required />
                </label>
                <label className={styles.field}>
                  <span><Ruler size={12} /> Height <small>CM</small></span>
                  <input name="height" type="number" min="1" max="300" step="0.1" placeholder="175" required />
                </label>
                <label className={styles.field}>
                  <span><Scale size={12} /> Weight <small>KG</small></span>
                  <input name="weight" type="number" min="0.1" max="500" step="0.1" placeholder="70" required />
                </label>
              </div>
              <p className={styles.profileError} role="alert" aria-live="polite">{errorMessage}</p>
              <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
                {isSubmitting ? <LoaderCircle className={styles.spinner} size={17} /> : null}
                <span>{isSubmitting ? "Saving baseline…" : "Continue to dashboard"}</span>
              </button>
            </form>
          )}
          {state === "ready" && errorMessage && (
            <Link className={styles.switchPrompt} href="/auth">
              Return to Google sign-in
            </Link>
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
