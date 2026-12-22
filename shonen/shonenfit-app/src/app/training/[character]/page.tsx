"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, ChevronRight, Dumbbell, Flame, HeartPulse, ImagePlus, Lock, LoaderCircle, Trophy, Upload } from "lucide-react";
import SiteNav from "@/components/site-nav";
import CharacterStage from "@/components/character-stage";
import CharacterIntakeDialog from "@/components/character-intake-dialog";
import { getCharacter, getTrackFocus, parseExercise, RoutineMode, TrackKey, TRACK_LABEL } from "@/lib/characters";
import { Grade, ROTATION_TRACKS, WORKOUT_COOLDOWN_MS } from "@/lib/progression";
import { ApiUser, completeWorkout, fetchJourneys, fetchLogs, fetchMe, parseHealthProfile } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ParsedExercise = ReturnType<typeof parseExercise>;
type FitCheck = { characterKey: string; fitCheckPhoto?: string; logDate: string };

type Props = { params: Promise<{ character: string }> };

async function prepareFitCheck(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file for your fit check.");
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error("Choose a photo under 12 MB.");
  }

  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read that photo."));
    };
    reader.onerror = () => reject(new Error("Could not read that photo."));
    reader.readAsDataURL(file);
  });
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const loadedImage = new window.Image();
    loadedImage.onload = () => resolve(loadedImage);
    loadedImage.onerror = () => reject(new Error("That image could not be opened."));
    loadedImage.src = source;
  });

  const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not prepare this photo.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const photo = canvas.toDataURL("image/jpeg", 0.82);
  if (photo.length > 5_000_000) {
    throw new Error("This photo is still too large. Choose a smaller image.");
  }
  return photo;
}

export default function CharacterTrainingPage({ params }: Props) {
  const { character: characterKey } = use(params);
  const router = useRouter();
  const character = getCharacter(characterKey);

  const [mode, setMode] = useState<RoutineMode>("physique");
  const [track, setTrack] = useState<TrackKey>("track_a");
  const [logged, setLogged] = useState<null | {
    ok: boolean;
    message: string;
    rankUpgraded?: boolean;
    earnedExp?: number;
    totalExp?: number;
    currentGrade?: string;
  }>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showFitCheck, setShowFitCheck] = useState(false);
  const [fitCheckPhoto, setFitCheckPhoto] = useState("");
  const [fitCheckError, setFitCheckError] = useState("");
  const [preparingPhoto, setPreparingPhoto] = useState(false);
  const [lastLoggedIso, setLastLoggedIso] = useState<string | null>(null);
  const [currentGrade, setCurrentGrade] = useState<Grade>("Grade 4");
  const [meUser, setMeUser] = useState<ApiUser | null>(null);
  const [showIntakeEdit, setShowIntakeEdit] = useState(false);
  const [previousFitCheck, setPreviousFitCheck] = useState<FitCheck | null>(null);
  const [eligibilityLoaded, setEligibilityLoaded] = useState(false);
  const [clock, setClock] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchMe(),
      fetchLogs(characterKey),
      fetchJourneys(),
    ])
      .then(([meData, logsData, journeys]) => {
        if (!active) return;
        setMeUser(meData?.user ?? null);
        setLastLoggedIso(meData?.user?.lastLoggedIso ?? null);
        if (meData?.user?.grade) {
          setCurrentGrade(meData.user.grade);
        }
        const matchedJourney = journeys.find(
          (j) => j.characterId === characterKey && j.mode === mode,
        );
        if (matchedJourney) {
          setTrack(matchedJourney.currentTrack);
        } else {
          setTrack("track_a");
        }
        const previous = logsData.find(
          (log) => log.characterKey === characterKey && log.fitCheckPhoto,
        );
        setPreviousFitCheck(previous ?? null);
      })
      .catch(() => {
        if (active) setLastLoggedIso(null);
      })
      .finally(() => {
        if (active) {
          setClock(Date.now());
          setEligibilityLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, [characterKey, mode]);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const elapsedSinceLastLog = lastLoggedIso && clock > 0 ? clock - Date.parse(lastLoggedIso) : Number.NaN;
  const cooldownRemainingMs =
    lastLoggedIso && Number.isFinite(elapsedSinceLastLog)
      ? Math.max(0, WORKOUT_COOLDOWN_MS - elapsedSinceLastLog)
      : 0;
  const cooldownActive = cooldownRemainingMs > 0;
  const cooldownHours = Math.floor(cooldownRemainingMs / (60 * 60 * 1000));
  const cooldownMinutes = Math.floor((cooldownRemainingMs % (60 * 60 * 1000)) / (60 * 1000));

  // Reset to a valid track when switching mode
  useEffect(() => {
    if (!character) return;
    const map = mode === "physique" ? character.physique : character.trainLike;
    if (!map[track]) {
      const first = (Object.keys(map) as TrackKey[])[0];
      if (first) setTrack(first);
    }
  }, [mode, character, track]);

  const exercises: ParsedExercise[] = useMemo(() => {
    if (!character) return [];
    const map = mode === "physique" ? character.physique : character.trainLike;
    const list = map[track] ?? [];
    return list.map(parseExercise);
  }, [character, mode, track]);

  const availableTracks: { key: TrackKey; label: string; focus: string }[] = useMemo(() => {
    if (!character) return [];
    const map = mode === "physique" ? character.physique : character.trainLike;
    const orderedKeys = ROTATION_TRACKS.filter((k) => Boolean(map[k]?.length));
    return orderedKeys.map((k) => ({
      key: k,
      label: TRACK_LABEL[k],
      focus: getTrackFocus(character, mode, k),
    }));
  }, [character, mode]);

  if (!character) {
    return (
      <main className="page-shell">
        <SiteNav />
        <div className="page-inner">
          <div className="auth-gate">
            <h2>Unknown Warrior</h2>
            <p>The character &quot;{characterKey}&quot; doesn&apos;t exist in the roster.</p>
            <Link href="/training" className="mini-btn primary">
              BACK TO ROSTER
            </Link>
          </div>
        </div>
      </main>
    );
  }

  async function logWorkout() {
    setSubmitting(true);
    setFitCheckError("");
    setLogged(null);
    try {
      const result = await completeWorkout({
        character: characterKey,
        track,
        mode,
        setsCompleted: Math.max(1, exercises.length),
        previousGrade: currentGrade,
      });
      if (result.status === "ok") {
        setLastLoggedIso(result.lastLoggedIso);
        setCurrentGrade(result.currentGrade);
        setTrack(result.newTrack);
        setClock(Date.now());
        if (fitCheckPhoto) {
          setPreviousFitCheck({
            characterKey,
            fitCheckPhoto,
            logDate: result.lastLoggedIso,
          });
        }
        setShowFitCheck(false);
        setLogged({
          ok: true,
          message: result.message,
          rankUpgraded: result.rankUpgraded,
          earnedExp: result.earnedExp,
          totalExp: result.totalExp,
          currentGrade: result.currentGrade,
        });
      } else if (result.status === "locked") {
        const lockedAt = new Date(Date.now() - (WORKOUT_COOLDOWN_MS - result.cooldownMs)).toISOString();
        setLastLoggedIso(lockedAt);
        setClock(Date.now());
        setShowFitCheck(false);
        setLogged({
          ok: false,
          message: result.message,
          totalExp: result.totalExp,
          currentGrade: result.currentGrade,
        });
      } else {
        setFitCheckError(
          result.code === 401
            ? "Log in to save your session."
            : result.message || "Log failed.",
        );
      }
    } catch {
      setFitCheckError("Couldn't reach the backend server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function onFitCheckSelected(file: File | undefined) {
    setFitCheckPhoto("");
    setFitCheckError("");
    if (!file) return;
    setPreparingPhoto(true);
    try {
      setFitCheckPhoto(await prepareFitCheck(file));
    } catch (error) {
      setFitCheckError(
        error instanceof Error ? error.message : "Could not prepare that photo.",
      );
    } finally {
      setPreparingPhoto(false);
    }
  }

  return (
    <main className="page-shell">
      <SiteNav />
      <div className="page-inner">
        <Link
          href="/training"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "var(--text-secondary)",
            marginBottom: 24,
          }}
        >
          <ArrowLeft size={14} /> Back to Roster
        </Link>

        <div className="page-head">
          <div className="eyebrow">
            <span className="num">{character.universe.toUpperCase()}</span>
            <span>{character.series}</span>
          </div>
          <h1>
            <span className="stroke">The</span> {character.name.split(" ")[0]}{" "}
            <span className="accent">Arc.</span>
          </h1>
          <p className="sub">{character.desc}</p>
        </div>

        <div className="training-detail">
          {/* LEFT: stage + stats */}
          <div>
            <CharacterStage
              image={character.image}
              name={character.name}
              accent={character.accent}
              glow={character.glow}
              archetype={character.archetype}
              quote={character.quote}
              eyebrow={character.tagline}
            />

            <div
              style={{
                marginTop: 24,
                padding: "24px 26px",
                background: "var(--bg-glass)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "var(--text-secondary)",
                  marginBottom: 16,
                }}
              >
                // Stat Profile
              </div>
              {character.stats.map((s) => (
                <div key={s.label} style={{ marginBottom: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 6,
                      fontFamily: "var(--font-mono)",
                      fontSize: 11,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  >
                    <span style={{ color: "var(--text-secondary)" }}>{s.label}</span>
                    <span style={{ color: character.accent, fontWeight: 700 }}>{s.val}/100</span>
                  </div>
                  <div
                    style={{
                      height: 6,
                      background: "rgba(255,255,255,0.05)",
                      borderRadius: 999,
                      overflow: "hidden",
                    }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: s.w }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        height: "100%",
                        background: `linear-gradient(90deg, var(--crimson-deep), ${character.accent})`,
                        boxShadow: `0 0 10px ${character.glow}`,
                      }}
                    />
                  </div>
                </div>
              ))}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginTop: 18,
                  paddingTop: 18,
                  borderTop: "1px solid var(--border-subtle)",
                }}
              >
                <div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-muted)" }}>DURATION</div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 20, marginTop: 4 }}>{character.duration}</div>
                </div>
                <div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-muted)" }}>INTENSITY</div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 20, marginTop: 4, color: character.accent }}>{character.intensity}</div>
                </div>
                <div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-muted)" }}>UNLOCK</div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 16, marginTop: 4 }}>{character.unlock}</div>
                </div>
                <div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-muted)" }}>QUOTE</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, marginTop: 4, color: "var(--text-secondary)", lineHeight: 1.4 }}>&quot;{character.quote}&quot;</div>
                </div>
              </div>
            </div>

            <Link
              href={`/chat?character=${character.key}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                marginTop: 16,
                padding: "14px 22px",
                border: `1px solid ${character.accent}`,
                borderRadius: 6,
                color: character.accent,
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                fontWeight: 700,
                transition: "all 0.3s var(--easing)",
                background: "transparent",
              }}
              className="log-button"
            >
              <Dumbbell size={16} />
              TALK TO {character.name.split(" ")[0].toUpperCase()}
              <ChevronRight size={14} />
            </Link>

            <button
              type="button"
              onClick={() => setShowIntakeEdit(true)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                width: "100%",
                marginTop: 10,
                padding: "10px 14px",
                background: "transparent",
                border: "1px solid var(--border-subtle)",
                borderRadius: 6,
                color: "var(--text-secondary)",
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              <HeartPulse size={13} />
              Update health / injury info
            </button>
          </div>

          {/* RIGHT: routine viewer */}
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 16,
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--text-secondary)" }}>
                  // Routine Builder
                </div>
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: 28, letterSpacing: "0.02em", textTransform: "uppercase", marginTop: 6 }}>
                  {character.name.split(" ")[0]}&apos;s <span style={{ color: character.accent }}>Protocol</span>
                </h2>
              </div>
              <div className="mode-toggle">
                <button
                  className={mode === "physique" ? "active" : ""}
                  onClick={() => setMode("physique")}
                  type="button"
                >
                  Physique
                </button>
                <button
                  className={mode === "train-like" ? "active" : ""}
                  onClick={() => setMode("train-like")}
                  type="button"
                >
                  Train-Like
                </button>
              </div>
            </div>

            {(() => {
              const currentIdx = Math.max(
                0,
                availableTracks.findIndex((t) => t.key === track),
              );
              const totalDays = availableTracks.length;
              return (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 10,
                      marginBottom: 14,
                      padding: "12px 16px",
                      background: "rgba(7, 8, 11, 0.55)",
                      border: `1px solid ${character.accent}55`,
                      borderLeft: `3px solid ${character.accent}`,
                      borderRadius: 6,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: 10,
                          letterSpacing: "0.18em",
                          textTransform: "uppercase",
                          color: character.accent,
                          fontWeight: 700,
                        }}
                      >
                        {cooldownActive ? "NEXT MISSION" : "TODAY'S MISSION"} · DAY {currentIdx + 1} OF {totalDays}
                      </div>
                      <div
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: 12,
                          letterSpacing: "0.08em",
                          color: "var(--text-primary)",
                          marginTop: 4,
                        }}
                      >
                        <strong>{TRACK_LABEL[track].toUpperCase()}</strong> · {getTrackFocus(character, mode, track)}
                      </div>
                    </div>

                    <div
                      aria-label={`Cycle progress: Day ${currentIdx + 1} of ${totalDays}`}
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      {availableTracks.map((t, idx) => {
                        const isDone = idx < currentIdx;
                        const isCurrent = idx === currentIdx;
                        return (
                          <span
                            key={t.key}
                            title={`${t.label}: ${t.focus}${isDone ? " (completed)" : isCurrent ? " (current)" : " (locked)"}`}
                            style={{
                              width: isCurrent ? 22 : 8,
                              height: 8,
                              borderRadius: 999,
                              background: isCurrent
                                ? character.accent
                                : isDone
                                  ? "var(--emerald, #21d4a8)"
                                  : "rgba(255,255,255,0.14)",
                              boxShadow: isCurrent ? `0 0 10px ${character.glow}` : "none",
                              transition: "all 0.25s ease",
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </>
              );
            })()}

            <div className="exercise-list">
              <AnimatePresence mode="popLayout">
                {exercises.map((ex, i) => (
                  <motion.div
                    key={`${mode}-${track}-${i}`}
                    className="exercise-card"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="num">{String(i + 1).padStart(2, "0")}</div>
                    <div className="body">
                      {ex.prefix && <div className="prefix">{ex.prefix}</div>}
                      <div className="name">{ex.name}</div>
                      <div className="meta">
                        {ex.sets && <>Sets: {ex.sets} · </>}
                        {ex.reps && <>Reps: {ex.reps} · </>}
                        {ex.rest && <>Rest: {ex.rest}</>}
                      </div>
                    </div>
                    <div className="badge">{ex.badge}</div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <button
              className="log-button"
              onClick={() => {
                setFitCheckPhoto("");
                setFitCheckError("");
                setShowFitCheck(true);
              }}
              disabled={!eligibilityLoaded || submitting || cooldownActive}
              style={{ background: character.accent, borderColor: character.accent, boxShadow: `0 0 24px ${character.glow}` }}
            >
              {!eligibilityLoaded ? (
                <>
                  <LoaderCircle size={16} className="spinner" />
                  CHECKING RECOVERY...
                </>
              ) : cooldownActive ? (
                <>
                  <Lock size={16} />
                  REST {cooldownHours}H {cooldownMinutes}M BEFORE NEXT SESSION
                </>
              ) : (
                <>
                  <Flame size={16} />
                  LOG {TRACK_LABEL[track].toUpperCase()} SESSION · +250 EXP
                  <ChevronRight size={14} />
                </>
              )}
            </button>

            {cooldownActive && (
              <div className="banner warn recovery-lock" role="status">
                <Lock size={14} />
                <span>
                  Recovery window active. Your next session unlocks in {cooldownHours}h{" "}
                  {cooldownMinutes}m.
                </span>
              </div>
            )}

            <AnimatePresence>
              {logged && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`banner${logged.ok ? "" : " danger"}`}
                  style={{ marginTop: 16 }}
                >
                  {logged.ok ? <Check size={14} /> : <Lock size={14} />}
                  <span>{logged.message}</span>
                  {logged.rankUpgraded && (
                    <Link
                      href="/dashboard"
                      style={{ marginLeft: "auto", color: "inherit", textDecoration: "underline" }}
                    >
                      <Trophy size={14} style={{ display: "inline", marginRight: 4 }} />
                      VIEW RANK UP
                    </Link>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {logged?.rankUpgraded && (
                <motion.div
                  className="rank-up-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setLogged(null)}
                >
                  <div className="rank-up-card" onClick={(e) => e.stopPropagation()}>
                    <div className="eyebrow">// RANK ASCENSION</div>
                    <div className="grade">{logged.currentGrade}</div>
                    <div className="name">{character.name.toUpperCase()} ARC — CLEARED</div>
                    <div className="desc">
                      Your discipline forged a new tier. The next arc demands more. Keep showing up.
                    </div>
                    <button className="close" onClick={() => setLogged(null)} type="button">
                      CONTINUE THE ASCENSION
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <Dialog
        open={showFitCheck}
        onOpenChange={(open) => {
          if (!open && !submitting) setShowFitCheck(false);
        }}
      >
        <DialogContent className="fit-check-dialog">
          <DialogHeader className="fit-check-header">
            <DialogTitle>Log Session · Fit Check (Optional)</DialogTitle>
            <DialogDescription>
              Optionally attach a progress photo, or confirm right away to claim +250 EXP and rotate to the next track.
            </DialogDescription>
          </DialogHeader>

          {previousFitCheck?.fitCheckPhoto && (
            <div className="fit-check-previous">
              <div className="fit-check-photo-label">
                PREVIOUS CHECK · {new Date(previousFitCheck.logDate).toLocaleDateString()}
              </div>
              <img src={previousFitCheck.fitCheckPhoto} alt="Previous fit-check photo" />
            </div>
          )}

          {fitCheckPhoto ? (
            <div className="fit-check-preview">
              <img src={fitCheckPhoto} alt="Selected fit-check preview" />
              <span>NEW FIT CHECK</span>
            </div>
          ) : (
            <label className="fit-check-upload">
              {preparingPhoto ? <LoaderCircle size={20} className="spinner" /> : <ImagePlus size={22} />}
              <span>{preparingPhoto ? "PREPARING PHOTO..." : "CHOOSE FIT-CHECK PHOTO"}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                disabled={preparingPhoto || submitting}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  void onFitCheckSelected(file);
                }}
              />
            </label>
          )}

          {fitCheckError && (
            <div className="fit-check-error" role="alert">
              {fitCheckError}
              {fitCheckError.includes("pre-arc check-in") && (
                <Link href="/training">Return to the roster to complete your check-in.</Link>
              )}
              {fitCheckError.includes("Log in") && (
                <Link href="/auth">Log in or create an account to save your session.</Link>
              )}
            </div>
          )}

          <div className="fit-check-actions">
            {fitCheckPhoto && (
              <button
                className="fit-check-replace"
                type="button"
                disabled={submitting}
                onClick={() => {
                  setFitCheckPhoto("");
                  setFitCheckError("");
                }}
              >
                <Upload size={14} /> REPLACE
              </button>
            )}
            <button
              className="fit-check-submit"
              type="button"
              disabled={preparingPhoto || submitting}
              onClick={logWorkout}
              style={{ background: character.accent }}
            >
              {submitting ? (
                <>
                  <LoaderCircle size={15} className="spinner" /> LOGGING SESSION...
                </>
              ) : (
                <>
                  CONFIRM & LOG SESSION <ChevronRight size={15} />
                </>
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {showIntakeEdit && (
        <CharacterIntakeDialog
          character={character}
          mode="edit"
          initialAnswers={parseHealthProfile(meUser)}
          onOpenChange={(open) => {
            if (!open) setShowIntakeEdit(false);
          }}
          onComplete={() => {
            setShowIntakeEdit(false);
            fetchMe()
              .then((res) => {
                if (res?.status === "ok") setMeUser(res.user);
              })
              .catch(() => {});
          }}
        />
      )}
    </main>
  );
}
