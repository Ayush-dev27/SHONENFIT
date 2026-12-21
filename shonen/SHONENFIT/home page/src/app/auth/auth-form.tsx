'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Dumbbell, Eye, EyeOff, LoaderCircle, LockKeyhole } from 'lucide-react';
import styles from './auth.module.css';

type AuthMode = 'login' | 'signup';

export default function AuthForm({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  function changeMode(nextMode: AuthMode) {
    setErrorMessage('');
    setMode(nextMode);
    router.replace(nextMode === 'signup' ? '/auth?mode=signup' : '/auth');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const payload = {
      username: String(formData.get('username') ?? '').trim(),
      password: String(formData.get('password') ?? ''),
      ...(mode === 'signup'
        ? {
            age: Number(formData.get('age')),
            weight: Number(formData.get('weight')),
            height: Number(formData.get('height')),
          }
        : {}),
    };

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_BASE || window.location.origin).replace(/\/$/, '');
      const response = await fetch(`${apiBase}/api/${mode}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });
      let result: { status?: string; message?: string };
      try {
        result = await response.json();
      } catch {
        setErrorMessage(`The auth server returned an invalid response (HTTP ${response.status}).`);
        return;
      }

      if (!response.ok || result.status === 'error') {
        setErrorMessage(result.message || `Authentication failed (HTTP ${response.status}).`);
        return;
      }

      window.localStorage.setItem('shonenfit.isAuthenticated', 'true');
      router.replace('/');
    } catch (error) {
      setErrorMessage(
        error instanceof TypeError
          ? 'Could not reach the auth server. Check your connection or configure NEXT_PUBLIC_API_BASE.'
          : error instanceof Error
            ? `Authentication could not be completed: ${error.message}`
            : 'Authentication could not be completed.',
      );
    } finally {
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
                  : 'Set your baseline. Your next chapter starts now.'}
              </p>
            </div>

            <button className={styles.googleButton} type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continue with Google</span>
            </button>
            <div className={styles.divider}><span>OR</span></div>

            <div className={styles.modeSwitch} role="tablist" aria-label="Account options">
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
                Create account
              </button>
              <span className={`${styles.tabIndicator} ${mode === 'signup' ? styles.indicatorRight : ''}`} />
            </div>

            <div className={`${styles.formViewport} ${mode === 'signup' ? styles.signupMode : ''}`}>
              <div className={styles.formTrack}>
                <form
                  className={styles.authForm}
                  onSubmit={handleSubmit}
                  aria-hidden={mode !== 'login'}
                  inert={mode !== 'login'}
                >
                  <label className={styles.field}>
                    <span>Callsign / Email</span>
                    <input
                      type="text"
                      name="username"
                      placeholder="Enter your callsign"
                      autoComplete="username"
                      required
                      onChange={() => setErrorMessage('')}
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Password</span>
                    <span className={styles.passwordInput}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Enter your secret seal"
                        autoComplete="current-password"
                        required
                        onChange={() => setErrorMessage('')}
                      />
                      <button
                        type="button"
                        className={styles.visibilityButton}
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </span>
                  </label>
                  <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <LoaderCircle className={styles.spinner} size={17} /> : null}
                    <span>{isSubmitting ? 'Signing in...' : 'Resume training arc'}</span>
                    {!isSubmitting ? <ArrowRight size={17} /> : null}
                  </button>
                </form>

                <form
                  className={styles.authForm}
                  onSubmit={handleSubmit}
                  aria-hidden={mode !== 'signup'}
                  inert={mode !== 'signup'}
                >
                  <label className={styles.field}>
                    <span>Callsign / Email</span>
                    <input
                      type="text"
                      name="username"
                      placeholder="Choose your callsign"
                      autoComplete="username"
                      required
                      onChange={() => setErrorMessage('')}
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Password</span>
                    <span className={styles.passwordInput}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Forge a secret seal"
                        autoComplete="new-password"
                        required
                        onChange={() => setErrorMessage('')}
                      />
                      <button
                        type="button"
                        className={styles.visibilityButton}
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </span>
                  </label>
                  <div className={styles.profileFields}>
                    <label className={styles.field}>
                      <span>Age</span>
                      <input type="number" name="age" placeholder="25" min="13" required />
                    </label>
                    <label className={styles.field}>
                      <span>Weight <small>KG</small></span>
                      <input type="number" name="weight" placeholder="70" min="1" step="0.1" required />
                    </label>
                    <label className={`${styles.field} ${styles.fullWidth}`}>
                      <span>Height <small>CM</small></span>
                      <input type="number" name="height" placeholder="175" min="1" step="0.1" required />
                    </label>
                  </div>
                  <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <LoaderCircle className={styles.spinner} size={17} /> : null}
                    <span>{isSubmitting ? 'Creating account...' : 'Initialize corps profile'}</span>
                    {!isSubmitting ? <ArrowRight size={17} /> : null}
                  </button>
                </form>
              </div>
            </div>

            <p className={styles.errorMessage} aria-live="polite" role="status">
              {errorMessage}
            </p>
            <p className={styles.switchPrompt}>
              {mode === 'login' ? 'New to the training grounds?' : 'Already part of the corps?'}
              <button type="button" onClick={() => changeMode(mode === 'login' ? 'signup' : 'login')}>
                {mode === 'login' ? 'Create account' : 'Log in'}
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
