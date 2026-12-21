"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  Camera,
  Check,
  Compass,
  Dumbbell,
  LoaderCircle,
  MessageCircle,
  SkipForward,
} from "lucide-react";
import { getCharacter } from "@/lib/characters";
import styles from "../onboarding.module.css";

const TOUR_STEPS = [
  {
    icon: Compass,
    label: "YOUR CHARACTER",
    title: "Your character sets the arc.",
    description:
      "Your age, height, and weight create a starting baseline. Your chosen warrior anchors the arc, and a short pre-training check-in covers health history, injuries, goals, and available training days.",
    destination: "Training Arcs",
  },
  {
    icon: Dumbbell,
    label: "TRAINING ARCS",
    title: "Choose how you want to train.",
    description:
      "Explore character-specific workouts, switch between Physique and Train-Like plans, and pick the track that fits your session. Recovery is part of the plan too.",
    destination: "Training Arcs → choose a character",
  },
  {
    icon: Camera,
    label: "WORKOUT CHECK-INS",
    title: "Log sessions and compare progress.",
    description:
      "A fit-check photo is required when you log a workout so you can compare changes over time. After logging, a 12-hour recovery window comes before your next track.",
    destination: "Your character's training page",
  },
  {
    icon: Award,
    label: "DASHBOARD & GRADES",
    title: "Every session moves you forward.",
    description:
      "Your dashboard brings together EXP, streaks, recent sessions, and rank. Each earned grade has a certificate; Special Grade also unlocks a merchandise reward.",
    destination: "Dashboard",
  },
  {
    icon: Activity,
    label: "ANALYTICS",
    title: "See how your training is trending.",
    description:
      "Use Analytics to review your workout history, training volume, and fatigue signals. Let recovery and consistency guide your next session.",
    destination: "Analytics",
  },
  {
    icon: MessageCircle,
    label: "WARRIOR CHAT",
    title: "Get a little character-led guidance.",
    description:
      "Open Warrior Chat when you want training encouragement or help thinking through your arc. Keep medical concerns with a qualified health professional.",
    destination: "Warrior Chat",
  },
];

type OnboardingUser = {
  profileComplete?: boolean;
  onboardingComplete?: boolean;
  activeCharacter?: string | null;
};

export default function OnboardingTourPage() {
  const [user, setUser] = useState<OnboardingUser | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [isFinishing, setIsFinishing] = useState(false);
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
          user?: OnboardingUser;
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
        if (!result.user.activeCharacter) {
          window.location.replace("/onboarding/character");
          return;
        }
        setUser(result.user);
      })
      .catch(() => {
        if (!cancelled) setErrorMessage("Your welcome tour could not load. Refresh to try again.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function finishTour() {
    if (isFinishing) return;
    setIsFinishing(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complete: true }),
      });
      const result = (await response.json()) as { status?: string; message?: string };
      if (!response.ok || result.status !== "ok") {
        throw new Error(result.message || "Your welcome tour could not be saved.");
      }
      window.location.replace("/dashboard");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Your welcome tour could not be saved.",
      );
      setIsFinishing(false);
    }
  }

  const step = TOUR_STEPS[stepIndex];
  const StepIcon = step.icon;
  const character = user?.activeCharacter ? getCharacter(user.activeCharacter) : null;

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/" aria-label="SHONENFIT home">
          SHONEN<span>FIT</span>
        </Link>
        <span className={styles.step}>YOUR FIRST ARC · SITE TOUR</span>
      </header>
      <section className={styles.tour} aria-label="SHONENFIT welcome tour">
        {!user ? (
          <p className={styles.status} role="status">
            {errorMessage || "Preparing your tour…"}
          </p>
        ) : (
          <>
            <div className={styles.tourMeta}>
              <span>WELCOME, {character?.name.toUpperCase() ?? "WARRIOR"}</span>
              <span>{stepIndex + 1} / {TOUR_STEPS.length}</span>
            </div>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-label="Tour progress"
              aria-valuemin={1}
              aria-valuemax={TOUR_STEPS.length}
              aria-valuenow={stepIndex + 1}
            >
              <span style={{ width: `${((stepIndex + 1) / TOUR_STEPS.length) * 100}%` }} />
            </div>
            <article className={styles.tourCard} aria-live="polite">
              <div className={styles.tourIcon}><StepIcon size={25} /></div>
              <p className={styles.eyebrow}>{step.label}</p>
              <h1>{step.title}</h1>
              <p className={styles.tourDescription}>{step.description}</p>
              <p className={styles.tourDestination}>
                <span>FIND IT IN</span>
                <strong>{step.destination}</strong>
              </p>
            </article>
            {errorMessage && <p className={styles.error} role="alert">{errorMessage}</p>}
            <div className={styles.tourActions}>
              {stepIndex === 0 ? (
                <span />
              ) : (
                <button
                  className={styles.backButton}
                  type="button"
                  disabled={isFinishing}
                  onClick={() => setStepIndex((current) => current - 1)}
                >
                  <ArrowLeft size={15} /> BACK
                </button>
              )}
              <button
                className={styles.skipButton}
                type="button"
                disabled={isFinishing}
                onClick={finishTour}
              >
                <SkipForward size={14} /> SKIP TOUR
              </button>
              {stepIndex < TOUR_STEPS.length - 1 ? (
                <button
                  className={styles.nextButton}
                  type="button"
                  disabled={isFinishing}
                  onClick={() => setStepIndex((current) => current + 1)}
                >
                  NEXT <ArrowRight size={15} />
                </button>
              ) : (
                <button
                  className={styles.nextButton}
                  type="button"
                  disabled={isFinishing}
                  onClick={finishTour}
                >
                  {isFinishing ? (
                    <><LoaderCircle className={styles.spinner} size={15} /> SAVING</>
                  ) : (
                    <>FINISH TOUR <Check size={15} /></>
                  )}
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
