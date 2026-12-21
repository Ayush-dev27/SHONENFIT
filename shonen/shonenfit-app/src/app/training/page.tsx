import SiteNav from "@/components/site-nav";
import TrainingRoster from "./training-roster";

export const metadata = {
  title: "Training Arcs · SHONENFIT",
  description: "Choose your warrior. 9 canonical training arcs across Jujutsu Kaisen, Demon Slayer, and My Hero Academia.",
};

export default function TrainingPage() {
  return (
    <main className="page-shell">
      <SiteNav />
      <div className="page-inner">
        <div className="page-head">
          <div className="eyebrow">
            <span className="num">01</span>
            <span>Training Arcs</span>
          </div>
          <h1>
            Choose Your <span className="accent">Warrior.</span>
            <br />
            <span className="stroke">Forge</span> The Body.
          </h1>
          <p className="sub">
            Nine canonical training arcs, reconstructed from the physiology of anime&apos;s most devastating fighters. Each character carries a physique track and a train-like track — pick the archetype that matches the body you want to build, then commit to the arc.
          </p>
        </div>

        <TrainingRoster />
      </div>
    </main>
  );
}
