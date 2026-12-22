"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Character } from "@/lib/characters";
import { fetchMe, saveTrainingProfile } from "@/lib/api";

export type IntakeAnswers = {
  medicalHistory: string;
  injuries: string;
  goal: string;
};

type Props = {
  character: Character;
  mode?: "create" | "edit";
  initialAnswers?: Partial<IntakeAnswers>;
  onOpenChange: (open: boolean) => void;
  onComplete: (saved: IntakeAnswers) => void;
};

type Question = {
  key: keyof IntakeAnswers;
  prompt: string;
  kind: "text" | "choice";
  choices?: string[];
  placeholder?: string;
};

const QUESTIONS: Question[] = [
  {
    key: "medicalHistory",
    prompt: "Any medical history or health considerations I should know before we build your arc?",
    kind: "text",
    placeholder: 'Share what matters for training, or type "None".',
  },
  {
    key: "injuries",
    prompt: "Any current or past injuries, pain, or movements you need to avoid?",
    kind: "text",
    placeholder: 'Tell me the area and any limits, or type "None".',
  },
  {
    key: "goal",
    prompt: "What are you training for first?",
    kind: "choice",
    choices: ["Strength", "Physique / appearance", "Both strength and physique", "General fitness"],
  },
];

const EMPTY_ANSWERS: IntakeAnswers = {
  medicalHistory: "",
  injuries: "",
  goal: "",
};

export default function CharacterIntakeDialog({
  character,
  mode = "create",
  initialAnswers,
  onOpenChange,
  onComplete,
}: Props) {
  const isEdit = mode === "edit";
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<IntakeAnswers>({
    ...EMPTY_ANSWERS,
    ...initialAnswers,
  });
  const [messages, setMessages] = useState<{ role: "character" | "user"; text: string }[]>([
    {
      role: "character",
      text: isEdit
        ? "Let's update your health, injury, and training goal details so your protocol stays safe."
        : `Before we start the ${character.name.split(" ")[0]} arc, I need to know how to keep this training suited to you.`,
    },
    { role: "character", text: QUESTIONS[0].prompt },
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetchMe()
      .then((res) => {
        if (active) setAuthenticated(Boolean(res && res.status === "ok"));
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const question = QUESTIONS[step];
  const answer = answers[question.key];
  const canContinue = Boolean(answer.trim());
  const isLastQuestion = step === QUESTIONS.length - 1;

  async function continueIntake() {
    if (!canContinue || saving) return;

    const trimmed = answer.trim();
    const updatedAnswers: IntakeAnswers = {
      ...answers,
      [question.key]: trimmed,
    };
    setAnswers(updatedAnswers);

    const updatedMessages = [...messages, { role: "user" as const, text: trimmed }];
    if (!isLastQuestion) {
      const nextQuestion = QUESTIONS[step + 1];
      setMessages([...updatedMessages, { role: "character", text: nextQuestion.prompt }]);
      setStep((current) => current + 1);
      setError("");
      return;
    }

    setMessages([
      ...updatedMessages,
      {
        role: "character",
        text: isEdit
          ? "Updated. I’ll keep your latest health and injury details in mind."
          : "Got it. I’ll keep those details in mind as you train. Let’s begin your arc.",
      },
    ]);
    setSaving(true);
    setError("");
    try {
      const result = await saveTrainingProfile({
        characterKey: character.key,
        ...updatedAnswers,
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      onComplete(updatedAnswers);
    } catch {
      setError("Could not reach the server. Your answers are still here; try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent
        className="intake-dialog"
        aria-describedby="intake-description"
      >
        <DialogHeader className="intake-header">
          <div
            className="intake-avatar"
            style={{ backgroundImage: `url(${character.image})`, borderColor: character.accent }}
            aria-hidden
          />
          <div>
            <DialogTitle className="intake-title">{character.name}</DialogTitle>
            <DialogDescription id="intake-description" className="intake-status">
              {isEdit ? "UPDATE HEALTH / INJURY INFO" : "PRE-ARC CHECK-IN"} · QUESTION {step + 1} OF {QUESTIONS.length}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="intake-messages" aria-live="polite">
          {(authenticated === false ? messages.slice(0, 1) : messages).map((message, index) => (
            <div className={`intake-message ${message.role}`} key={`${index}-${message.text}`}>
              {message.role === "character" && (
                <div
                  className="intake-message-avatar"
                  style={{ backgroundImage: `url(${character.image})` }}
                  aria-hidden
                />
              )}
              <p>{message.text}</p>
            </div>
          ))}
          {authenticated === false && (
            <div className="intake-message character">
              <div
                className="intake-message-avatar"
                style={{ backgroundImage: `url(${character.image})` }}
                aria-hidden
              />
              <p>Sign in first so I can save your check-in securely to your training profile.</p>
            </div>
          )}
        </div>

        <div className="intake-answer">
          {authenticated === null ? (
            <div className="intake-auth-status">
              <LoaderCircle size={16} className="spinner" /> CHECKING YOUR TRAINING PROFILE...
            </div>
          ) : authenticated === false ? (
            <div className="intake-auth-required">
              <LockKeyhole size={18} />
              <p>Log in or create an account before sharing health and injury details.</p>
              <div>
                <Link href="/auth" className="mini-btn">LOG IN</Link>
                <Link href="/auth?mode=signup" className="mini-btn primary">CREATE ACCOUNT</Link>
              </div>
            </div>
          ) : question.kind === "text" ? (
            <textarea
              value={answer}
              onChange={(event) =>
                setAnswers((current) => ({ ...current, [question.key]: event.target.value }))
              }
              placeholder={question.placeholder}
              maxLength={1000}
              rows={3}
              aria-label={question.prompt}
            />
          ) : (
            <div className="intake-choices">
              {question.choices?.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className={answer === choice ? "selected" : ""}
                  onClick={() =>
                    setAnswers((current) => ({ ...current, [question.key]: choice }))
                  }
                >
                  {choice}
                </button>
              ))}
            </div>
          )}

          {authenticated && error && (
            <div className="intake-error" role="alert">
              {error}
              {error.includes("Log in") || error.includes("authenticate") ? (
                <Link href="/auth">Log in or create an account</Link>
              ) : null}
            </div>
          )}

          {authenticated && <div className="intake-actions">
            {step > 0 && (
              <button
                className="intake-back"
                type="button"
                disabled={saving}
                onClick={() => {
                  setStep((current) => current - 1);
                  setMessages((current) => current.slice(0, -2));
                  setError("");
                }}
              >
                <ArrowLeft size={14} /> BACK
              </button>
            )}
            <button
              className="intake-next"
              type="button"
              disabled={!canContinue || saving}
              onClick={continueIntake}
              style={{ background: character.accent }}
            >
              {saving ? (
                <>
                  <LoaderCircle size={15} className="spinner" /> SAVING PROFILE...
                </>
              ) : isLastQuestion ? (
                <>
                  {isEdit ? "SAVE UPDATES" : "SAVE & START ARC"} <ArrowRight size={14} />
                </>
              ) : (
                <>
                  NEXT <ArrowRight size={14} />
                </>
              )}
            </button>
          </div>}
          {authenticated && (
            <p className="intake-note">
              Training context only—not medical advice. If you have health concerns, check with a
              qualified professional before exercising.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
