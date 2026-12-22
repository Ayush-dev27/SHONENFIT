'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, ChevronRight, Dumbbell, LoaderCircle, LockKeyhole } from 'lucide-react';
import { getSupabaseSession, isSupabaseConfigured, signInWithGoogle } from '@/lib/supabase';
import { fetchMe } from '@/lib/api';
import styles from './auth.module.css';

type AuthMode = 'login' | 'signup';
type GoogleStatus = 'checking' | 'ready' | 'missing' | 'unavailable';

export default function AuthForm({ initialMode }: { initialMode: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [googleStatus, setGoogleStatus] = useState<GoogleStatus>('checking');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function checkAuth() {
      if (!isSupabaseConfigured()) {
        if (!cancelled) setGoogleStatus('missing');
        return;
      }
      try {
        const session = await getSupabaseSession();
        if (session?.access_token && !cancelled) {
          const me = await fetchMe();
          if (me?.status === 'ok' && !cancelled) {
            const dest = !me.user.profileComplete
              ? '/auth/profile'
              : me.user.onboardingComplete
                ? '/dashboard'
                : me.user.activeCharacter
                  ? '/onboarding/tour'
                  : '/onboarding/character';
            window.location.replace(dest);
            return;
          }
        }
        if (!cancelled) setGoogleStatus('ready');
      } catch {
        if (!cancelled) setGoogleStatus('ready');
      }
    }
    void checkAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  function changeMode(nextMode: AuthMode) {
    setErrorMessage('');
    setMode(nextMode);
    const url = nextMode === 'signup' ? '/auth?mode=signup' : '/auth';
    window.history.replaceState(null, '', url);
  }

  async function handleGoogleSignIn() {
    if (googleStatus !== 'ready' || isSubmitting) return;
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      await signInWithGoogle('/auth/complete');
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? `Google sign-in could not be started: ${error.message}`
          : 'Google sign-in could not be started. Please try again.',
      );
      setIsSubmitting(false);
    }
  }

  const setupMessage =
    googleStatus === 'missing'
      ? 'Supabase Auth needs NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY configured in .env.local.'
      : googleStatus === 'unavailable'
        ? 'Google sign-in setup could not be checked. Please try again later.'
        : '';

  return (
    <main className={styles.page}>
      <div className={styles.ambient} aria-hidden="true" />
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/" aria-label="SHONENFIT home">
          SHONEN<span>FIT</span>
        </Link>
        <Link className={styles.backLink} href="/">
          <ArrowLeft size={15} />
          <span>Back to home</span>
        </Link>
      </header>

      <section className={styles.stage} aria-label="SHONENFIT account access">
        <div className={styles.card}>
          <aside className={styles.visual}>
            <div className={styles.visualImage} aria-hidden="true" />
            <div className={styles.visualShade} />
            <div className={styles.visualTopline}>
              <span className={styles.liveDot} />
              <span>YOUR NEXT ARC STARTS HERE</span>
            </div>
            <div className={styles.visualCopy}>
              <p className={styles.visualEyebrow}>TRAIN. RANK UP. BECOME.</p>
              <h1>
                Don&apos;t just watch
                <br />
                the hero<span>.</span>
              </h1>
              <p className={styles.visualDescription}>
                Build the discipline. Earn the strength. Write your own training arc.
              </p>
              <div className={styles.visualStat}>
                <span className={styles.statIcon}><Dumbbell size={17} /></span>
                <span><strong>ONE BODY.</strong><small>Countless limits to break.</small></span>
                <ChevronRight className={styles.statArrow} size={17} />
              </div>
            </div>
            <div className={styles.visualFooter}>
              <span>SHONENFIT / ACCESS GATE</span>
              <span>01 — 02</span>
            </div>
          </aside>

          <div className={styles.formSide}>
            <div className={styles.formHeading}>
              <div className={styles.formKicker}>
                <LockKeyhole size={13} />
                <span>SECURE YOUR PROGRESSION LEDGER</span>
              </div>
              <h2>{mode === 'login' ? 'Resume your arc.' : 'Join the corps.'}</h2>
              <p>
                {mode === 'login'
                  ? 'Pick up right where your training left off.'
                  : 'Create your account with Google. Your next chapter starts now.'}
              </p>
            </div>

            <div className={styles.modeSwitch} role="tablist" aria-label="Google account access">
              <button
                className={mode === 'login' ? styles.activeTab : ''}
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => changeMode('login')}
              >
                Log in
              </button>
              <button
                className={mode === 'signup' ? styles.activeTab : ''}
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => changeMode('signup')}
              >
                Sign up
              </button>
              <span className={`${styles.tabIndicator} ${mode === 'signup' ? styles.indicatorRight : ''}`} />
            </div>

            <button
              className={styles.googleButton}
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleStatus !== 'ready' || isSubmitting}
              aria-busy={isSubmitting || googleStatus === 'checking'}
            >
              {isSubmitting || googleStatus === 'checking' ? (
                <LoaderCircle className={styles.spinner} size={18} />
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              )}
              <span>
                {isSubmitting
                  ? 'Connecting to Google…'
                  : mode === 'login'
                    ? 'Continue with Google'
                    : 'Sign up with Google'}
              </span>
            </button>
            {mode === 'signup' && (
              <p className={styles.googleHint}>
                After Google verifies your account, we&apos;ll ask for your age, height, and weight.
              </p>
            )}
            {setupMessage && (
              <p className={styles.setupMessage} role="status">
                {setupMessage}
              </p>
            )}
            <p className={styles.errorMessage} aria-live="polite" role="status">
              {errorMessage}
            </p>
            <p className={styles.switchPrompt}>
              {mode === 'login' ? 'New to the training grounds?' : 'Already part of the corps?'}
              <button type="button" onClick={() => changeMode(mode === 'login' ? 'signup' : 'login')}>
                {mode === 'login' ? 'Sign up with Google' : 'Log in with Google'}
              </button>
            </p>
            <div className={styles.secureNote}>
              <span><Check size={12} /></span>
              Your progress stays yours. Always.
            </div>
          </div>
        </div>
      </section>

      <footer className={styles.pageFooter}>
        <span>© 2026 SHONENFIT</span>
        <span>TRAIN BEYOND THE LIMITS</span>
      </footer>
    </main>
  );
}
