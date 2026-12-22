"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CharacterCard from "@/components/character-card";
import CharacterIntakeDialog from "@/components/character-intake-dialog";
import { CHARACTERS, Character } from "@/lib/characters";
import {
  fetchMe,
  parseHealthProfile,
  selectOnboardingCharacter as apiSelectOnboardingCharacter,
} from "@/lib/api";

const UNIVERSE_FILTERS = [
  { key: "all", label: "All Universes" },
  { key: "jjk", label: "Jujutsu Kaisen" },
  { key: "demonslayer", label: "Demon Slayer" },
  { key: "mha", label: "My Hero Academia" },
];

export default function TrainingRoster({ onboarding = false }: { onboarding?: boolean }) {
  const router = useRouter();
  const [universe, setUniverse] = useState("all");
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [selectingCharacter, setSelectingCharacter] = useState(false);
  const [selectionError, setSelectionError] = useState("");
  const [hasCompletedIntake, setHasCompletedIntake] = useState(false);
  const [intakeChecked, setIntakeChecked] = useState(onboarding);

  useEffect(() => {
    if (onboarding) return;
    let active = true;
    fetchMe()
      .then((res) => {
        if (!active) return;
        if (res?.status === "ok") {
          setHasCompletedIntake(parseHealthProfile(res.user).hasCompletedIntake);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIntakeChecked(true);
      });
    return () => {
      active = false;
    };
  }, [onboarding]);

  const visibleCharacters =
    universe === "all"
      ? CHARACTERS
      : CHARACTERS.filter((character) => character.universe === universe);
  const selectedFilter = UNIVERSE_FILTERS.find((filter) => filter.key === universe);

  function startArc() {
    if (!selectedCharacter) return;
    setHasCompletedIntake(true);
    router.push(`/training/${selectedCharacter.key}`);
  }

  async function selectOnboardingCharacter(character: Character) {
    if (selectingCharacter) return;
    setSelectingCharacter(true);
    setSelectionError("");
    try {
      const result = await apiSelectOnboardingCharacter(character.key);
      if (!result.ok) {
        throw new Error(result.message);
      }
      router.replace("/onboarding/tour");
    } catch (error) {
      setSelectionError(
        error instanceof Error ? error.message : "Your character choice could not be saved.",
      );
      setSelectingCharacter(false);
    }
  }

  return (
    <>
      <div className="universe-filter" id="universe-filter" role="group" aria-label="Filter characters by universe">
        {UNIVERSE_FILTERS.map((filter) => (
          <button
            key={filter.key}
            className={`universe-pill${universe === filter.key ? " active" : ""}`}
            aria-pressed={universe === filter.key}
            onClick={() => setUniverse(filter.key)}
            type="button"
          >
            {filter.label}
          </button>
        ))}
      </div>

      <p className="universe-filter-status" aria-live="polite">
        SHOWING {visibleCharacters.length} {visibleCharacters.length === 1 ? "WARRIOR" : "WARRIORS"}
        {universe !== "all" && selectedFilter ? ` · ${selectedFilter.label.toUpperCase()}` : ""}
      </p>

      {selectionError && <p role="alert">{selectionError}</p>}
      {selectingCharacter && <p role="status">Saving your character choice…</p>}

      <div className="char-grid" id="char-grid">
        {visibleCharacters.map((character, index) => (
            <CharacterCard
              key={character.key}
              index={index}
              href={`/training/${character.key}`}
              image={character.image}
              name={character.name}
              accent={character.accent}
              glow={character.glow}
              archetype={character.archetype}
              tagline={character.tagline}
              series={character.series}
              universe={character.universe}
              duration={character.duration}
              intensity={character.intensity}
              stats={character.stats}
              onSelect={() => {
                if (onboarding) {
                  void selectOnboardingCharacter(character);
                } else if (intakeChecked && hasCompletedIntake) {
                  router.push(`/training/${character.key}`);
                } else {
                  setSelectedCharacter(character);
                }
              }}
            />
          ))}
      </div>

      {!onboarding && selectedCharacter && (
        <CharacterIntakeDialog
          character={selectedCharacter}
          onOpenChange={(open) => {
            if (!open) setSelectedCharacter(null);
          }}
          onComplete={startArc}
        />
      )}
    </>
  );
}
