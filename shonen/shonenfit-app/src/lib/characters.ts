/**
 * SHONENFIT // Character Roster & Training Templates
 * Ported from generator.py — 9 warriors across 3 universes.
 * Each character has physique + train-like tracks (A–F) and a recovery arc.
 */

export type TrackKey =
  | "track_a"
  | "track_b"
  | "track_c"
  | "track_d"
  | "track_e"
  | "track_f"
  | "recovery";

export type RoutineMode = "physique" | "train-like";

export type TrackMap = Partial<Record<TrackKey, string[]>>;

export type Character = {
  key: string;
  name: string;
  series: "Jujutsu Kaisen" | "Demon Slayer" | "My Hero Academia";
  universe: "jjk" | "demonslayer" | "mha";
  archetype: string;
  tagline: string;
  desc: string;
  image: string;
  accent: string; // hex
  glow: string; // rgba
  stats: { label: string; val: number; w: string }[];
  quote: string;
  unlock: string;
  duration: string;
  intensity: string;
  physiqueTitles: Partial<Record<TrackKey, string>>;
  trainLikeTitles: Partial<Record<TrackKey, string>>;
  physique: TrackMap;
  trainLike: TrackMap;
};

export const TRACK_FOCUS: Record<TrackKey, string> = {
  track_a: "Upper Body Width & Lat Expansion",
  track_b: "Armor-Plate Chest Density & Triceps",
  track_c: "Lower Body & Shredded Core Apex",
  track_d: "Back Thickness, Traps & Biceps",
  track_e: "Deltoid Hypertrophy & Abdominal Detail",
  track_f: "Full-Body Combat Circuit & Conditioning",
  recovery: "Full Recovery System Rest Arc",
};

export const TRACK_LABEL: Record<TrackKey, string> = {
  track_a: "Track A",
  track_b: "Track B",
  track_c: "Track C",
  track_d: "Track D",
  track_e: "Track E",
  track_f: "Track F",
  recovery: "Recovery",
};

export const CHARACTERS: Character[] = [
  {
    key: "toji",
    name: "Toji Fushiguro",
    series: "Jujutsu Kaisen",
    universe: "jjk",
    archetype: "The Weaponized Body",
    tagline: "Heavenly Restriction Protocol",
    desc:
      "Not bound by cursed energy. Not haunted by the past. The Toji arc reconstructs weaponized leanness — core density, fast-twitch reactive power, and zero-bloat conditioning that turns your frame into a blade.",
    image: "/images/toji.jpg",
    accent: "#ff2a51",
    glow: "rgba(255, 42, 81, 0.45)",
    stats: [
      { label: "Strength", val: 96, w: "96%" },
      { label: "Speed", val: 92, w: "92%" },
      { label: "Core Density", val: 99, w: "99%" },
      { label: "Endurance", val: 84, w: "84%" },
      { label: "Reactive Power", val: 88, w: "88%" },
    ],
    quote: "No allegiance. No regrets. Only results. That's the Toji way.",
    unlock: "Grade 3 Sorcerer",
    duration: "12 weeks",
    intensity: "S+",
    physiqueTitles: {
      track_a: "Heavenly V-Taper",
      track_b: "Armor-Plate Pecs",
      track_c: "Shredded Midsection",
      track_d: "Back Density & Traps",
      track_e: "Deltoid Hypertrophy & Core Detail",
      recovery: "Heavenly Restoration",
    },
    trainLikeTitles: {
      track_a: "Max Physical Power",
      track_b: "Apex Agility & Deceleration",
      track_c: "Tactical Weapon Flow",
      track_d: "Unilateral Explosiveness & Armor",
      track_e: "Sorcerer Killer Circuit",
      recovery: "Heavenly Restoration",
    },
    physique: {
      track_a: [
        "HEAVENLY V-TAPER: Weighted Wide-Grip Pull-Ups (4 sets x 6-8 reps | 2 min rest)",
        "Neutral Grip Lat Pulldown (3 sets x 10-12 reps | Flare Lats)",
        "Dumbbell Lateral Raises (5 sets x 12-15 reps | 60s Rest)",
        "Behind-the-Back Cable Lateral Raises (3 sets x 15 reps per side)",
        "Incline Dumbbell Press (4 sets x 8-10 reps | Upper Chest Base)",
      ],
      track_b: [
        "ARMOR-PLATE PECS: Incline Smith Machine Press (4 sets x 8-10 reps)",
        "Flat Barbell Bench Press or Heavy DB Press (3 sets x 8-10 reps)",
        "High-to-Low Cable Pec Flyes (4 sets x 12-15 reps | Sharp Pec Line)",
        "Weighted Dips (3 sets x 8-10 reps | Lower Chest & Triceps)",
        "Overhead Tricep Cable Extensions - Rope (4 sets x 12-15 reps)",
      ],
      track_c: [
        "SHREDDED MIDSECTION: Barbell Back Squats or Hack Squats (4x8-10)",
        "Romanian Deadlifts - RDLs (3 sets x 10 reps | Hamstring Sweep)",
        "Walking Dumbbell Lunges (3 sets x 12 steps per leg)",
        "Hanging Leg Raises (4 sets x 12-15 reps | Controlled Descent)",
        "Ab Wheel Rollouts (3 sets x 10-12 reps)",
      ],
      track_d: [
        "BACK DENSITY & TRAPS: Overhand Barbell Rows (4 sets x 8-10 reps)",
        "Chest-Supported T-Bar Rows (3 sets x 10-12 reps | Mid-Back Squeeze)",
        "Heavy Dumbbell Shrugs (4 sets x 12 reps | 2s Top Hold)",
        "Barbell Bicep Curls (4 sets x 10 reps)",
        "Incline Dumbbell Hammer Curls (3 sets x 12 reps | Brachialis Width)",
      ],
      track_e: [
        "SUPERSET: Seated DB Shoulder Press (4x8-10) + DB Lateral Raises (4x15)",
        "Reverse Pec Deck Rear Delt Flyes (4 sets x 15 reps)",
        "Face Pulls (3 sets x 15-20 reps)",
        "High-to-Low Cable Woodchoppers (3 sets x 15 per side | Serratus Detail)",
        "Decline Bench Crunches with Twist (3 sets x 15-20 reps)",
      ],
      recovery: [
        "HEAVENLY RESTORATION: Full Upper Body & Shoulder Girdle Decompression (20 min)",
        "Deep Thoracic Spine, Lat, & Hip Flexor Mobility Session",
      ],
    },
    trainLike: {
      track_a: [
        "MAX PHYSICAL POWER: Trap Bar Deadlifts (4 sets x 3-5 reps | Heavy Force Production)",
        "Barbell Overhead Press (4 sets x 5 reps)",
        "Weighted Chin-Ups (4 sets x 5 reps | Heavy Pulling)",
        "Heavy Medicine Ball Slams (4 sets x 8 reps | Downward Output)",
        "Heavy Farmer's Carries (4 rounds x 30 meters | Crushing Grip)",
      ],
      track_b: [
        "APEX AGILITY & DECELERATION: Pro Agility Shuttle 5-10-5 (5 rounds | Plant & Explode)",
        "Depth Jumps to Lateral Bound (4 sets x 4 reps per side)",
        "30-Meter Max Sprints (5 rounds | Full Neural Recovery)",
        "Single-Leg Box Jumps (3 sets x 5 reps per leg)",
        "Tibialis and Calf Explosions (3 sets x 15 reps | Joint Bulletproofing)",
      ],
      track_c: [
        "TACTICAL WEAPON FLOW: Steel Club or Heavy Mace Halos (4 sets x 10 reps per side)",
        "Twin Stick / Escrima Flow Drills (20 minutes | Coordination & Speed)",
        "Rotational Medicine Ball Wall Throws (4 sets x 8 reps per side)",
        "Towel Dead-Hangs (3 sets x Max Time | Grip Endurance)",
      ],
      track_d: [
        "UNILATERAL EXPLOSIVENESS & ARMOR: Front Squats (4 sets x 5 reps | Heavy Core Load)",
        "Bulgarian Split Squats - Explosive Drive (3 sets x 6 reps per leg)",
        "Landmine Press & Pivot (3 sets x 8 reps per arm)",
        "Zercher Carries (3 rounds x 30 meters | Core & Back Armor)",
        "Hanging Leg Raises with a Twist (3 sets x 12 reps)",
      ],
      track_e: [
        "SORCERER KILLER CIRCUIT: Reflex Ball / Wall Catches Warmup (15 mins)",
        "CIRCUIT (4 Rounds): 10 KB Cleans to Press + 15 Explosive Push-Ups",
        "CIRCUIT: 10 Sandbag Ground-to-Overhead Slams + 20m Bear Crawl",
        "CIRCUIT FINISHER: 100m Full-Out Sprint (90s Rest between rounds)",
      ],
      recovery: [
        "HEAVENLY RESTORATION: Thoracic Spine & Hip Opening Flow (20-30 min)",
        "Deep Fascial Release & Joint Decompression",
      ],
    },
  },
  {
    key: "itadori",
    name: "Yuji Itadori",
    series: "Jujutsu Kaisen",
    universe: "jjk",
    archetype: "The Cursed Vessel",
    tagline: "Black Flash Conditioning Protocol",
    desc:
      "Build Sukuna-tier explosive density and a reinforced core through high-volume hypertrophy chains, isometric cursed-grip holds, and Domain Expansion conditioning circuits.",
    image: "/images/itadori.jpg",
    accent: "#ff3b62",
    glow: "rgba(255, 59, 98, 0.45)",
    stats: [
      { label: "Power", val: 90, w: "90%" },
      { label: "Speed", val: 88, w: "88%" },
      { label: "Stamina", val: 95, w: "95%" },
      { label: "Recovery", val: 82, w: "82%" },
      { label: "Combat IQ", val: 86, w: "86%" },
    ],
    quote: "I'm not a curse. I'm the vessel that ends them.",
    unlock: "Grade 4 Sorcerer",
    duration: "12 weeks",
    intensity: "S",
    physiqueTitles: {
      track_a: "Quad Dominance & Explosive Legs",
      track_b: "Upper Chest & Shoulder Power",
      track_c: "V-Taper Lats & Mid-Back Thickness",
      track_d: "Posterior Chain & Legs",
      track_e: "Arm Density & Capped Delts",
      recovery: "Itadori Athletic Flow",
    },
    trainLikeTitles: {
      track_a: "Black Flash Power",
      track_b: "Speed & Leaping",
      track_c: "Martial Flow",
      track_d: "Itadori Athletic Mobility",
      track_e: "Joint Armor",
      track_f: "Curse Energy Circuit",
      recovery: "Athletic Recovery & CNS Reset",
    },
    physique: {
      track_a: [
        "Barbell Back Squats (4 sets x 8-10 reps | Deep ROM)",
        "Leg Press - Low Foot Placement (3 sets x 10-12 reps | Quad Teardrop)",
        "Walking Dumbbell Lunges (3 sets x 12 steps per leg)",
        "Standing Calf Raises (4 sets x 15-20 reps | 1s Hold)",
        "Hanging Leg Raises (4 sets x 12-15 reps)",
      ],
      track_b: [
        "Incline Dumbbell Press (4 sets x 8-10 reps | Upper Chest Fill)",
        "Standing Dumbbell Shoulder Press (3 sets x 8-10 reps)",
        "Cable Pec Flyes (3 sets x 12-15 reps | Squeeze Center)",
        "Dumbbell Lateral Raises (4 sets x 15 reps | Strict Control)",
        "Ab Wheel Rollouts (3 sets x 10-12 reps | Core Bracing)",
      ],
      track_c: [
        "Weighted Pull-Ups (4 sets x 6-8 reps | V-Taper Lats)",
        "Barbell or T-Bar Rows (3 sets x 8-10 reps | Mid-Back Thickness)",
        "Neutral Grip Lat Pulldowns (3 sets x 12 reps)",
        "Incline Dumbbell Curls (3 sets x 10-12 reps)",
        "High-to-Low Cable Woodchoppers (3 sets x 15 per side | Serratus Focus)",
      ],
      track_d: [
        "POSTERIOR CHAIN & LEGS: Romanian Deadlifts - RDLs (4 sets x 8-10 reps | Hamstring Stretch)",
        "Bulgarian Split Squats (3 sets x 10 reps per leg | Unilateral Balance)",
        "Lying Leg Curls (3 sets x 12-15 reps)",
        "Seated Calf Raises (4 sets x 15 reps)",
        "Weighted Decline Bench Crunches (3 sets x 15 reps)",
      ],
      track_e: [
        "SUPERSET: Barbell Bicep Curls (4x10) + EZ-Bar Skull Crushers (4x10)",
        "Cable Lateral Raises (4 sets x 15 reps | Capped Delts)",
        "Incline Hammer Curls (3 sets x 12 reps)",
        "Tricep Rope Pushdowns (3 sets x 12-15 reps)",
        "Hanging Knee Raises with Twist (4 sets x 15 reps | Lower Abs)",
      ],
      recovery: [
        "ITADORI ATHLETIC FLOW: Deep Hip Flexor & Glute Opening (20 min)",
        "Full-Body Hamstring, T-Spine, & Ankle Mobility Session",
      ],
    },
    trainLike: {
      track_a: [
        "BLACK FLASH POWER: Power Cleans or Trap Bar Jump Shrugs (4x3-5)",
        "Med Ball Rotational Wall Slams (4 sets x 6 reps per side)",
        "Landmine Punch Presses (4 sets x 6 reps per arm | Punching Drive)",
        "Weighted Pull-Ups (4 sets x 5 reps | Recoil Absorbing)",
        "Pallof Press Hold (3 sets x 30s per side | Anti-Rotation)",
      ],
      track_b: [
        "SPEED & LEAPING: Max Effort 30m Sprints (5-6 rounds | 2 min rest)",
        "Depth Jumps to Vertical Jump (4 sets x 4 reps | Explosive)",
        "Broad Jumps for Distance (3 sets x 5 max-distance jumps)",
        "Single-Leg Box Jumps (3 sets x 5 reps per leg | Unilateral)",
        "Med Ball Overhead Backward Throws (4 sets x 5 reps)",
      ],
      track_c: [
        "MARTIAL FLOW: Shadowboxing & Level Change Footwork (15 min)",
        "Heavy Bag Striking Intervals (5 rounds x 3 min | Combos)",
        "Flying / Clinch Knee Strikes on Bag (4 sets x 10 reps per leg)",
        "Head Movement & Slip-Bag Reflex Drills (10 min)",
      ],
      track_d: [
        "ITADORI ATHLETIC MOBILITY: Deep Hip & Ankle Flow (20-30 min)",
        "Thoracic Spine, Hamstrings, & Hip Flexor Opening Protocol",
      ],
      track_e: [
        "JOINT ARMOR: Barbell Front Squats (4 sets x 5 reps | Quad Power)",
        "Explosive Bulgarian Split Squats (3 sets x 6 reps per leg)",
        "Romanian Deadlifts - RDLs (4 sets x 8 reps | Posterior Chain)",
        "Heavy Farmer's Walks (4 rounds x 30m | Grip & Stability)",
        "Tibialis & Calf Raises (3 sets x 15 reps | Knee Bulletproofing)",
      ],
      track_f: [
        "CURSE ENERGY CIRCUIT: 4 Rounds Fast (90s Rest between rounds)",
        "10 Kettlebell Cleans to Press + 15 Plyo Clapping Push-Ups",
        "10 Heavy Med Ball Slams + 12 Box Jumps + 100m Sprint",
      ],
      recovery: [
        "Full Recovery System Rest Arc & CNS Reset",
        "Deep Muscle Tissue Decompression Flow",
      ],
    },
  },
  {
    key: "maki",
    name: "Maki Zen'in",
    series: "Jujutsu Kaisen",
    universe: "jjk",
    archetype: "The Awakened Restriction",
    tagline: "Cursed Tool Battle Protocol",
    desc:
      "Train as Toji's spiritual successor — raw rotational torque, weapon-swinging power, and high-altitude agility. A polearm-grade conditioning arc built for the awakened body.",
    image: "/images/maki.jpg",
    accent: "#ff6b3b",
    glow: "rgba(255, 107, 59, 0.42)",
    stats: [
      { label: "Strength", val: 94, w: "94%" },
      { label: "Agility", val: 90, w: "90%" },
      { label: "Weapon Skill", val: 97, w: "97%" },
      { label: "Endurance", val: 88, w: "88%" },
      { label: "Focus", val: 92, w: "92%" },
    ],
    quote: "I'll crush every restriction they ever put on me.",
    unlock: "Grade 3 Sorcerer",
    duration: "11 weeks",
    intensity: "A+",
    physiqueTitles: {
      track_a: "Capped Delts & Upper Frame",
      track_b: "Quad Sweep & Athletic Legs",
      track_c: "Beast Core & Serratus",
      track_d: "3D Posterior Back & Rear Delts",
      track_e: "Posterior Chain & Glute Ham",
      recovery: "Awakened Restoration",
    },
    trainLikeTitles: {
      track_a: "Rotational Torque & Weapon Swinging",
      track_b: "High-Altitude Agility & Footwork",
      track_c: "Polearm Skill & Reflexes",
      track_d: "Unilateral Explosiveness & Heavy Carries",
      track_e: "Cursed Tool Battle Conditioning",
      recovery: "Awakened Restoration",
    },
    physique: {
      track_a: [
        "CAPPED DELTS & UPPER FRAME: Standing Dumbbell Shoulder Press (4 sets x 8-10 reps)",
        "Wide-Grip Lat Pulldowns or Assisted Pull-Ups (4 sets x 8-12 reps | Flare Lats)",
        "Dumbbell Lateral Raises (4 sets x 12-15 reps | Strict Control)",
        "Incline Dumbbell Press (3 sets x 10-12 reps | Upper Chest Fill)",
        "Cable Pec Flyes (3 sets x 12-15 reps)",
      ],
      track_b: [
        "QUAD SWEEP & ATHLETIC LEGS: Barbell Back Squats or Goblet Squats (4 sets x 8-10 reps)",
        "Leg Press - Low Stance (3 sets x 10-12 reps | Quad Focus)",
        "Walking Dumbbell Lunges (3 sets x 12 steps per leg)",
        "Standing Calf Raises (4 sets x 15-20 reps | 1s Top Hold)",
        "Hanging Knee Raises (4 sets x 15 reps)",
      ],
      track_c: [
        "BEAST CORE & SERRATUS: High-to-Low Cable Woodchoppers (3 sets x 15 per side)",
        "Ab Wheel Rollouts (3 sets x 10-12 reps | Deep Bracing)",
        "SUPERSET: DB Hammer Curls (3x12) + Tricep Rope Pushdowns (3x12-15)",
        "Plank with Knee-to-Elbow Drives (3 sets x 45 seconds)",
        "Reverse Wrist Curls (3 sets x 15 reps | Forearm Definition)",
      ],
      track_d: [
        "3D POSTERIOR BACK & REAR DELTS: Chest-Supported T-Bar Rows (4 sets x 8-10 reps)",
        "Neutral Grip Cable Rows (3 sets x 10-12 reps)",
        "Face Pulls (4 sets x 15-20 reps | Rear Delt & Upper Back Posture)",
        "Cable Lateral Raises (4 sets x 15 reps per arm | Constant Tension)",
        "Incline Dumbbell Curls (3 sets x 12 reps)",
      ],
      track_e: [
        "POSTERIOR CHAIN & GLUTE HAM: Romanian Deadlifts - RDLs (4 sets x 8-10 reps)",
        "Bulgarian Split Squats (3 sets x 10 reps per leg)",
        "Lying Leg Curls (3 sets x 12-15 reps)",
        "Decline Bench Crunches (3 sets x 15-20 reps)",
        "Side Planks (3 sets x 45 seconds per side)",
      ],
      recovery: [
        "AWAKENED RESTORATION: Deep Fascial Release & Hip Mobility Arc (20 min)",
        "Thoracic Opening & Shoulder Girdle Decompression",
        "Diaphragmatic Breathing Rhythm Cycle",
      ],
    },
    trainLike: {
      track_a: [
        "ROTATIONAL TORQUE & WEAPON SWINGING: Trap Bar Deadlifts (4 sets x 3-5 reps | Raw Power)",
        "Med Ball Rotational Wall Slams (4 sets x 6 reps per side | Core Torque)",
        "Strict Weighted Pull-Ups (4 sets x 5-6 reps | Heavy Lat Control)",
        "Landmine Rotational Press (3 sets x 8 reps per side | Core Power Transfer)",
        "Pallof Press (3 sets x 12 reps per side | Anti-Rotational Stability)",
      ],
      track_b: [
        "HIGH-ALTITUDE AGILITY & FOOTWORK: Pro Agility Shuttle 5-10-5 (5 rounds | Plant & Turn)",
        "Depth Jumps to Vertical Jump (4 sets x 4 reps | Explosive Leaping)",
        "Single-Leg Box Jumps (3 sets x 5 reps per leg)",
        "40-Meter Max Sprints (5 rounds | Full Neural Velocity)",
        "Tibialis Raises & Calf Explosions (3 sets x 15 reps | Ankle Bulletproofing)",
      ],
      track_c: [
        "POLEARM SKILL & REFLEXES: Steel Club or Macebell 360s & Halos (4 sets x 10 per side)",
        "Bo Staff / Heavy Dowel Slash Drills (20 minutes | High-Speed Cuts & Parries)",
        "Towel Dead-Hangs (3 sets x Max Time | Leverage Grip Endurance)",
        "Tennis Ball Reaction & Parry Drills (10 minutes | Spatial Awareness)",
      ],
      track_d: [
        "UNILATERAL EXPLOSIVENESS & HEAVY CARRIES: Barbell Front Squats (4 sets x 5 reps)",
        "Bulgarian Split Squats - Explosive Drive (3 sets x 6 reps per leg)",
        "Heavy Zercher Carries (3 rounds x 30 meters | Combat Load Chassis)",
        "Farmer's Walks with Fat Grips (4 rounds x 30 meters)",
        "Hanging Leg Raises with a Twist (3 sets x 12 reps)",
      ],
      track_e: [
        "CURSED TOOL BATTLE CONDITIONING: CIRCUIT (4 Rounds | 90s Rest Between)",
        "10 Kettlebell Cleans to Overhead Press + 12 Clapping Push-Ups",
        "10 Sandbag Ground-to-Overhead Slams + 20m Bear Crawl Sprint",
        "CIRCUIT FINISHER: 100m Full-Out Sprint",
      ],
      recovery: [
        "AWAKENED RESTORATION: Deep Full-Body Mobility Flow (20-30 min)",
        "Hip Flexor, Hamstring & Thoracic Spine Opening",
        "Diaphragmatic Breathing Rhythm Cycle",
      ],
    },
  },
  {
    key: "tanjiro",
    name: "Tanjiro Kamado",
    series: "Demon Slayer",
    universe: "demonslayer",
    archetype: "The Water-Breathing Blade",
    tagline: "Total Concentration Protocol",
    desc:
      "Master breath-driven conditioning, footwork agility, and katana-grade rotational power. A total-body endurance arc modeled on Tanjiro's Water-Breathing respiratory discipline.",
    image: "/images/tanjiro.jpg",
    accent: "#36ebff",
    glow: "rgba(54, 235, 255, 0.4)",
    stats: [
      { label: "Endurance", val: 97, w: "97%" },
      { label: "Breath Control", val: 95, w: "95%" },
      { label: "Footwork", val: 90, w: "90%" },
      { label: "Strength", val: 82, w: "82%" },
      { label: "Heart", val: 100, w: "100%" },
    ],
    quote: "Don't give up. Keep your heart burning.",
    unlock: "Grade 4 Sorcerer",
    duration: "10 weeks",
    intensity: "A+",
    physiqueTitles: {
      track_a: "Back Power, Pulls & Grip Strength",
      track_b: "Mountain Legs, Lunges & Calves",
      track_c: "Upper Body Push & Pressing Base",
      track_d: "Shred Circuit",
      track_e: "Charcoal Carrier",
      recovery: "Lower Body, T-Spine & Breathwork Recovery",
    },
    trainLikeTitles: {
      track_a: "Total Concentration",
      track_b: "Mountain Agility",
      track_c: "Constant Stamina",
      track_d: "Hindu Squats",
      track_e: "Weapon Flow",
      track_f: "Final Selection Circuit",
      recovery: "Diaphragmatic Breathing & Full-Body Flow",
    },
    physique: {
      track_a: [
        "Deadlifts (3 sets x 5 reps | Raw Power)",
        "Weighted Pull-Ups (4 sets x 6-8 reps)",
        "Towel Pull-Ups (3 sets x AMRAP | Grip Focus)",
        "Behind-Back Barbell Wrist Curls (4 sets x 15 reps)",
        "Plate Pinches (3 sets x Max Time Hold)",
      ],
      track_b: [
        "Barbell Front or Goblet Squats (4 sets x 10-12 reps)",
        "Walking Lunges (3 sets x 20 steps total)",
        "Standing Calf Raises (5 sets x 20-25 reps | 2s Hold)",
        "Jump Squats (3 sets x 15 reps | Explosive Leg Power)",
      ],
      track_c: [
        "Weighted Push-Ups (4 sets x 10-12 reps)",
        "Overhead Dumbbell Press (3 sets x 8-10 reps)",
        "Dip Station Dips (3 sets x 10-12 reps)",
        "Hanging Leg Raises (4 sets x 12-15 reps | Controlled)",
        "Ab Wheel Rollouts (3 sets x 10 reps)",
      ],
      track_d: [
        "SHRED CIRCUIT: 4 Rounds (Rest 60s between rounds)",
        "Pull-Ups (10 reps) + Clapping Push-Ups (12 reps)",
        "Fast Bodyweight Squats (20 reps) + Knee Tucks (15 reps)",
        "Burpees Finisher (10 reps)",
      ],
      track_e: [
        "CHARCOAL CARRIER: Heavy Farmer's Walks (4 rounds x 50m)",
        "Zercher Carries - Sandbag or Barbell (3 rounds x 30m)",
        "Weighted Russian Twists (3 sets x 20 reps per side)",
        "Plank with Protraction (3 sets x 60s Hold | Serratus Focus)",
      ],
      recovery: [
        "Deep Lower Body Stretching (Hamstrings, Hip Flexors, Calves)",
        "Thoracic Spine & Shoulder Mobility Flow (20 min)",
        "Active Recovery Walk & Breathwork Station",
      ],
    },
    trainLike: {
      track_a: [
        "TOTAL CONCENTRATION: Box Breathing Warm-Up (5 min)",
        "Hindu Push-Ups (4 sets x 15-20 reps | Fluid Spine Power)",
        "Dead-stop Pull-Ups (4 sets x 8-12 reps | Full Extension)",
        "Parallel Bar Dips (3 sets x 15 reps)",
        "Hollow Body Holds (4 sets x 45s | Midsection Rigidity)",
      ],
      track_b: [
        "MOUNTAIN AGILITY: Footwork Drills (15 min Non-Stop)",
        "Suicide Sprints - 30yd Shuttle (5 rounds | Low Center)",
        "Single-Leg Balance Ball Toss (3 sets x 1 min per leg)",
        "Lateral Bounds / Skater Hops (4 sets x 20 total reps)",
      ],
      track_c: [
        "CONSTANT STAMINA: Incline Run or Stair Climb (45-60 min)",
        "THE RULE: Strict Nasal-Only Breathing (Build CO2 Tolerance)",
      ],
      track_d: [
        "HINDU SQUATS: Rhythmic Bodyweight (4 sets x 30-40 reps)",
        "Jump Squats / Power Jumps (3 sets x 15 reps | Explosive Hip)",
        "Walking Lunges (4 sets x 24 steps total | Endurance)",
        "Towel Dead-Hangs (3 sets x Max Time | Sword Retention Grip)",
      ],
      track_e: [
        "WEAPON FLOW: Overhead Slashes (200 reps | 4 sets of 50)",
        "WEAPON FLOW: Diagonal Slashes (200 reps | Core Rotational)",
        "Reflex Ball Headband Kit Training (10-15 min Continuous)",
      ],
      track_f: [
        "FINAL SELECTION CIRCUIT: 4-5 Rounds (90s Rest between rounds)",
        "400m Run + 15 Burpees + 20 Mountain Climbers",
        "15 Push-Ups + 15 Jump Squats",
      ],
      recovery: [
        "Diaphragmatic Breathing Meditation & Belly Control (10 min)",
        "Full-Body Flexibility Flow - T-Spine, Hips, Hamstrings (30 min)",
      ],
    },
  },
  {
    key: "inosuke",
    name: "Inosuke Hashibira",
    series: "Demon Slayer",
    universe: "demonslayer",
    archetype: "The Beast Breath",
    tagline: "Feral Power Protocol",
    desc:
      "Channel raw, unbridled beast-mode conditioning. Boar-grade aggression meets dense, joint-armor muscle. Built for the warriors who train like the mountain raised them.",
    image: "/images/inosuke.jpg",
    accent: "#21d4a8",
    glow: "rgba(33, 212, 168, 0.4)",
    stats: [
      { label: "Raw Power", val: 95, w: "95%" },
      { label: "Aggression", val: 99, w: "99%" },
      { label: "Durability", val: 93, w: "93%" },
      { label: "Speed", val: 87, w: "87%" },
      { label: "Flexibility", val: 80, w: "80%" },
    ],
    quote: "I am the strongest of them all! COME AT ME!",
    unlock: "Grade 3 Sorcerer",
    duration: "9 weeks",
    intensity: "S",
    physiqueTitles: {
      track_a: "Heavy Chest & Overhead Press",
      track_b: "Traps, Thick Back & Rows",
      track_c: "Beast Midsection",
      track_d: "Lower Chest, Dips & Shoulders",
      track_e: "Back Width, Unilateral Rows & Shrugs",
      track_f: "Dynamic Obliques",
      recovery: "Inosuke Flexibility",
    },
    trainLikeTitles: {
      track_a: "Primal Locomotion",
      track_b: "Hyper-Mobility",
      track_c: "Beast Striking",
      track_d: "Multi-Planar Strength",
      track_e: "Spatial Perception",
      track_f: "Mount Fujikasane Circuit",
      recovery: "Passive Stretching & Deep Tissue Recovery",
    },
    physique: {
      track_a: [
        "Incline Dumbbell Bench Press (4 sets x 8-10 reps | 2 min rest)",
        "Flat Barbell Bench Press (3 sets x 8-12 reps)",
        "Standing Overhead Barbell Press - OHP (3 sets x 8 reps)",
        "High-to-Low Cable Pec Flyes (4 sets x 12-15 reps | Sharp Pec Line)",
        "Dumbbell Lateral Raises (4 sets x 15 reps | Pump Focus)",
      ],
      track_b: [
        "Heavy Barbell Shrugs (4 sets x 10-12 reps | 1s Trap Hold)",
        "Overhand Barbell Rows (4 sets x 8-10 reps)",
        "Chest-Supported Dumbbell Rows (3 sets x 12 reps | Deep Squeeze)",
        "Neutral Grip Lat Pulldown (3 sets x 10-12 reps)",
        "Face Pulls (4 sets x 15-20 reps | Rear Delt Health)",
      ],
      track_c: [
        "BEAST MIDSECTION: Weighted Russian Twists (4 sets x 20 reps per side)",
        "Hanging Leg Raises (4 sets x 12-15 reps | Controlled)",
        "Ab Wheel Rollouts or Planks (3 sets x Max Effort)",
        "SUPERSET: Barbell Bicep Curls (4x10) + Cable Tricep Extensions (4x12)",
        "Hammer Curls (3 sets x 12 reps | Thick Forearms)",
      ],
      track_d: [
        "Weighted Dips (4 sets x 8-10 reps | Lower Pec Focus)",
        "Dumbbell Incline Flyes (3 sets x 12 reps)",
        "Seated Dumbbell Shoulder Press (3 sets x 10 reps)",
        "Cable Lateral Raises (4 sets x 15 reps | Constant Tension)",
        "Push-Ups Finisher (3 sets x AMRAP | Maximum Flush)",
      ],
      track_e: [
        "Wide-Grip Pull-Ups (4 sets x 8-12 reps | Back Width)",
        "Single-Arm Dumbbell Row (3 sets x 10 reps per arm)",
        "Dumbbell Shrugs with Forward Lean (3 sets x 15 reps)",
        "Reverse Dumbbell Flyes (4 sets x 15 reps | Rear Delts)",
        "Incline Dumbbell Curls (3 sets x 12 reps)",
      ],
      track_f: [
        "DYNAMIC OBLIQUES: Hanging Knee Raises with Side Twist (4x12 per side)",
        "Cable Woodchoppers (3 sets x 15 reps per side)",
        "Behind-the-Back Wrist Curls (4 sets x 15-20 reps | Vascular Forearms)",
        "Standing Calf Raises (5 sets x 20 reps | Slow Tempo)",
      ],
      recovery: [
        "INOSUKE FLEXIBILITY: Deep Static Stretching Flow (20-30 min)",
        "Spine Decompression, Hip Openers, & Shoulder Mobility Flow",
      ],
    },
    trainLike: {
      track_a: [
        "PRIMAL LOCOMOTION: Bear Crawls (4 rounds x 30m | Low Hips)",
        "Crab Walks (3 rounds x 20m | Shoulder & Hip Focus)",
        "Frogger Hops - Lateral & Forward (3 sets x 15 reps)",
        "Directional Reactive Sprints (6 rounds x 20m | Instantly Adjust)",
      ],
      track_b: [
        "HYPER-MOBILITY: Bridge Wall Walks (3 sets x 4-6 reps)",
        "Deep Cossack Squats (3 sets x 10 reps per side | Deep Sink)",
        "Skin-the-Cat on Gymnastic Rings (3 sets x 5 reps | Shoulder Mobility)",
        "Active Floor Spine Decompression & Twists (10 min Continuous)",
      ],
      track_c: [
        "BEAST STRIKING: Med Ball Rotational Throws (4 sets x 8 reps per side)",
        "Landmine Rainbows / Twists (3 sets x 10 reps total | Core Torque)",
        "Kettlebell Windmills (3 sets x 5 reps per side | Deep Obliques)",
        "Sledgehammer Tire Slams or Mace Swings (4 sets x 1 min Continuous)",
      ],
      track_d: [
        "MULTI-PLANAR STRENGTH: Sandbag Cleans & Throws (4 sets x 6 reps)",
        "Heavy Farmer's Walks with Fat Grips (4 rounds x 40m | Wild Grip)",
        "Alternating Commando Grip Pull-Ups (4 sets x AMRAP)",
        "Zercher Squats - Barbell or Object (3 sets x 8 reps | Core Bracing)",
      ],
      track_e: [
        "SPATIAL PERCEPTION: Low-Stance Shadow Sparring (20 min Dual Flow)",
        "Tennis Ball Blind-Drop Drill (10 min Auditory Perception Focus)",
        "Sprawl Drills to Low Athletic Stance (3 sets x 1 min)",
      ],
      track_f: [
        "MOUNT FUJIKASANE CIRCUIT: 4 Brutal Rounds (2 min Rest between rounds)",
        "20m Fast Bear Crawl + 10 Sandbag Ground-to-Overhead",
        "15 Bodyweight Jump Squats + 50m Full Out Sprint",
      ],
      recovery: [
        "Passive Stretching Flow - Long 2 min Holds (30 min)",
        "Deep Oblique, Lat, & Forearm Tissue Recovery Foam Roll",
      ],
    },
  },
  {
    key: "tengen",
    name: "Tengen Uzui",
    series: "Demon Slayer",
    universe: "demonslayer",
    archetype: "The Sound Hashira",
    tagline: "Flashy Shinobi Protocol",
    desc:
      "Build showman-grade muscle density, explosive shinobi legs, and a weaponized grip. The flashiest warrior in the corps demands the flashiest physique.",
    image: "/images/tengen.jpg",
    accent: "#ffc857",
    glow: "rgba(255, 200, 87, 0.4)",
    stats: [
      { label: "Showmanship", val: 99, w: "99%" },
      { label: "Explosiveness", val: 92, w: "92%" },
      { label: "Strength", val: 90, w: "90%" },
      { label: "Speed", val: 88, w: "88%" },
      { label: "Charisma", val: 95, w: "95%" },
    ],
    quote: "I'm the God of Festivals! Everything I do is flashy!",
    unlock: "Grade 2 Sorcerer",
    duration: "12 weeks",
    intensity: "A+",
    physiqueTitles: {
      track_a: "Flashy Chest Density",
      track_b: "God Of Festivities Delts",
      track_c: "Sound Hashira Guns",
      track_d: "Wide Lats & Back Thickness",
      track_e: "Explosive Shinobi Legs",
      recovery: "Flashy Restoration",
    },
    trainLikeTitles: {
      track_a: "Flashy Agility & Speed",
      track_b: "Explosive Shinobi Power",
      track_c: "Shinobi Speed Drills",
      track_d: "Resonance Combat Circuit",
      track_e: "Maximum Velocity & Strength",
      recovery: "Shinobi Yoga Flow & Joint Decompression",
    },
    physique: {
      track_a: [
        "FLASHY CHEST DENSITY: Incline Dumbbell Press (4 sets x 8-10 reps)",
        "Flat Barbell Bench Press (3 sets x 8-12 reps)",
        "Chest-Supported T-Bar Row (3 sets x 10-12 reps)",
        "SUPERSET: DB Hammer Curls + Overhead Ext (4 sets x 10/12 reps)",
        "Cable Bicep Curls (3 sets x 12-15 reps | Last set Drop-Set)",
      ],
      track_b: [
        "GOD OF FESTIVITIES DELTS: Seated Dumbbell Shoulder Press (4 sets x 8-10 reps)",
        "Incline Smith Machine Press (3 sets x 10-12 reps)",
        "Dumbbell Lateral Raises (4 sets x 12-15 reps | Strict Form)",
        "Cable Pec Flyes (3 sets x 12-15 reps | Deep Stretch)",
        "Tricep Rope Pushdowns (4 sets x 12-15 reps | 1s Hold)",
      ],
      track_c: [
        "SOUND HASHIRA GUNS: Barbell Bicep Curls (4 sets x 8-10 reps)",
        "EZ-Bar Skull Crushers (4 sets x 10-12 reps)",
        "SUPERSET: Cable Lat Raises + Behind-Back Wrist Curls (4 sets x 15/20 reps)",
        "Dumbbell Incline Hammer Curls (3 sets x 12 reps)",
        "Tricep Overhead Cable Extensions (3 sets x 12-15 reps)",
      ],
      track_d: [
        "WIDE LATS & BACK THICKNESS: Heavy Weighted Pull-Ups (4 sets x 6-8 reps)",
        "Neutral Grip Lat Pulldown (3 sets x 10-12 reps | Squeeze Lats)",
        "Barbell Bent-Over Rows (4 sets x 8-10 reps)",
        "Dumbbell Shrugs (4 sets x 12-15 reps | Squeeze Top)",
        "Face Pulls (3 sets x 15-20 reps | Rear Delts & Traps)",
      ],
      track_e: [
        "EXPLOSIVE SHINOBI LEGS: Barbell Back Squats or Hack Squats (4 sets x 8-10 reps)",
        "Romanian Deadlifts - RDLs (3 sets x 10 reps | Posterior Chain)",
        "Dumbbell Walking Lunges (3 sets x 12 steps per leg)",
        "Standing Calf Raises (4 sets x 15 reps)",
        "Hanging Leg Raises (4 sets x 12-15 reps | Core Bracing)",
      ],
      recovery: [
        "FLASHY RESTORATION: Deep Full-Body Muscle Stretching & Joint Decompression (20 min)",
        "Mobility Arc Recovery Drill",
        "Diaphragmatic Breathing Rhythm Cycle",
      ],
    },
    trainLike: {
      track_a: [
        "FLASHY AGILITY & SPEED: Power Cleans (4 sets x 3-5 reps | 2-3 min rest)",
        "Med Ball Rotational Slams (4 sets x 8 reps per side)",
        "Landmine Press & Pivot (3 sets x 8 reps per side)",
        "Weighted Pull-Ups (4 sets x 6 reps | Heavy Pulling)",
        "Pallof Press (3 sets x 12 reps per side | Core Stability)",
      ],
      track_b: [
        "EXPLOSIVE SHINOBI POWER: Front Squats (4 sets x 5 reps | High Core Demand)",
        "Heavy Farmer's Walks (4 rounds x 40 meters | Grip Focus)",
        "Kettlebell Swings (3 sets x 15 reps | Posterior Snap)",
        "Z Press - Seated on Floor (3 sets x 8 reps | Pure Shoulders)",
        "Hanging Leg Raises with a Twist (3 sets x 12 reps)",
      ],
      track_c: [
        "SHINOBI SPEED DRILLS: 40m Max-Effort Sprints (6-8 rounds)",
        "Depth Jumps into Broad Jump (4 sets x 5 reps | Explosive)",
        "Lateral Box Jumps (3 sets x 8 reps per side)",
        "Single-Leg Bounds (3 sets x 15 yards per leg)",
        "Med Ball Overhead Backward Throws (4 sets x 5 reps)",
      ],
      track_d: [
        "RESONANCE COMBAT CIRCUIT: Kettlebell Swings (4 sets x 15 reps)",
        "Band-Resisted Sprints (4 sets x 15 meters)",
        "Zercher Squat Explosions (4 sets x 6 reps)",
        "Overhead Slam Ball (4 sets x 10 reps)",
        "Ab Wheel Rollouts (3 sets x 10 reps)",
      ],
      track_e: [
        "MAXIMUM VELOCITY & STRENGTH: Depth Jumps to Sprint (4 sets x 4 reps)",
        "Push Press (4 sets x 5 reps)",
        "Behind-Back Wrist Curls (4 sets x 20 reps | Explosive Grip)",
        "Decline Crunches with Twist (3 sets x 15 reps)",
      ],
      recovery: [
        "Light Yoga Flow & Joint Decompression (20-30 min)",
        "Deep Shinobi Stretching (Hamstrings, Hip Flexors, Calves)",
        "Tactical Stance Work & Flow Recovery Drill",
      ],
    },
  },
  {
    key: "deku",
    name: "Izuku Midoriya",
    series: "My Hero Academia",
    universe: "mha",
    archetype: "The One For All Vessel",
    tagline: "Quirk Forge Protocol",
    desc:
      "Train as One For All successors — explosive fast-twitch power, density accumulation, and full-force compensation mechanics. Pure shonen progression arc, scaled to your quirk factor.",
    image: "/images/deku.jpg",
    accent: "#36ebff",
    glow: "rgba(54, 235, 255, 0.42)",
    stats: [
      { label: "Power", val: 95, w: "95%" },
      { label: "Speed", val: 90, w: "90%" },
      { label: "Durability", val: 88, w: "88%" },
      { label: "Recovery", val: 80, w: "80%" },
      { label: "Will", val: 100, w: "100%" },
    ],
    quote: "You can be a hero. Go beyond. PLUS ULTRA!",
    unlock: "Grade 4 Sorcerer",
    duration: "14 weeks",
    intensity: "S",
    physiqueTitles: {
      track_a: "Capped Delts & Full Chest",
      track_b: "Thick Lats & Forearm Density",
      track_c: "Shoot Style Quads & Calves",
      track_d: "Arm Density & Core Detail",
      track_e: "Posterior Chain & Etched Abs",
      recovery: "One For All Restoration",
    },
    trainLikeTitles: {
      track_a: "Dagobah Beach Heavy Labor",
      track_b: "Shoot Style Kinetic Plyos",
      track_c: "Upper Body Recoil Armor",
      track_d: "Unilateral Explosiveness & Bulletproofing",
      track_e: "OFA Threshold Circuit",
      recovery: "One For All Restoration",
    },
    physique: {
      track_a: [
        "CAPPED DELTS & FULL CHEST: Incline Dumbbell Bench Press (4 sets x 8-10 reps)",
        "Flat Barbell Bench Press (3 sets x 8-10 reps)",
        "Standing Dumbbell Overhead Press (3 sets x 8-10 reps | Mass Focus)",
        "Dumbbell Lateral Raises (4 sets x 12-15 reps | Strict Form)",
        "Dips - Weighted or Bodyweight (3 sets x 10-12 reps | Lower Chest Separation)",
      ],
      track_b: [
        "THICK LATS & FOREARM DENSITY: Weighted Pull-Ups (4 sets x 6-8 reps | Drive Elbows Down)",
        "Barbell Bent-Over Rows (3 sets x 8-10 reps | Mid-Back Mass)",
        "Neutral Grip Lat Pulldown (3 sets x 10-12 reps)",
        "Behind-the-Back Barbell Wrist Curls (4 sets x 15-20 reps | Forearm Density)",
        "Reverse Barbell Curls (3 sets x 12-15 reps | Brachioradialis)",
      ],
      track_c: [
        "SHOOT STYLE QUADS & CALVES: Barbell Back Squats (4 sets x 8-10 reps | Deep ROM)",
        "Leg Press - Low & Narrow Stance (3 sets x 10-12 reps | Quad Focus)",
        "Walking Dumbbell Lunges (3 sets x 12 steps per leg)",
        "Standing Calf Raises (5 sets x 15-20 reps | 1s Top Hold)",
        "Hanging Leg Raises (4 sets x 12-15 reps)",
      ],
      track_d: [
        "ARM DENSITY & CORE DETAIL: SUPERSET: Barbell Bicep Curls (4x10) + Skull Crushers (4x10)",
        "Cable Lateral Raises (4 sets x 15 reps)",
        "Incline Dumbbell Hammer Curls (3 sets x 12 reps | Arm Width)",
        "Tricep Overhead Cable Extension (3 sets x 12-15 reps)",
        "High-to-Low Cable Woodchoppers (3 sets x 15 per side | Serratus Detail)",
        "Ab Wheel Rollouts (3 sets x 10-12 reps)",
      ],
      track_e: [
        "POSTERIOR CHAIN & ETCHED ABS: Romanian Deadlifts - RDLs (4 sets x 8-10 reps)",
        "Bulgarian Split Squats (3 sets x 10 reps per leg)",
        "Lying Leg Curls (3 sets x 12-15 reps)",
        "Weighted Decline Bench Crunches (4 sets x 15 reps)",
        "Plank Holds (3 sets x 60 seconds)",
      ],
      recovery: [
        "ONE FOR ALL RESTORATION: Deep Fascial Mobility Arc & Lower Limb Decompression (20 min)",
        "Thoracic & Shoulder Girdle Opening",
        "Diaphragmatic Breathing Rhythm Cycle",
      ],
    },
    trainLike: {
      track_a: [
        "DAGOBAH BEACH HEAVY LABOR: Zercher Squats (4 sets x 6 reps | Core & Upper Back Load)",
        "Sandbag / Med Ball Ground-to-Overhead (4 sets x 8 reps | Grounded Drive)",
        "Heavy Farmer's Walks (4 rounds x 40 meters | Unyielding Grip)",
        "Bear Hug Sandbag Carries (3 rounds x 50 meters | Thoracic Endurance)",
        "Sled Pushes or Tire Flips (4 sets x 30 meters | Pure Leg Drive)",
      ],
      track_b: [
        "SHOOT STYLE KINETIC PLYOS: Depth Jumps to Max Vertical (4 sets x 4 reps | Impact Absorption)",
        "Single-Leg Distance Bounds (3 sets x 20 yards | Landing Stability)",
        "Med Ball Rotational Wall Slams (4 sets x 6 reps per side | Hip Torque)",
        "30-Meter Max-Effort Sprints (5 rounds | Full Neural Speed)",
        "Tibialis & Calf Explosions (3 sets x 15 reps | Ankle Bulletproofing)",
      ],
      track_c: [
        "UPPER BODY RECOIL ARMOR: Power Cleans (4 sets x 3-5 reps | Explosive Extension)",
        "Strict Weighted Pull-Ups (4 sets x 5 reps | Lat Armor)",
        "Overhead KB/DB Push Press (4 sets x 6 reps | Kinetic Chain Drive)",
        "Towel Dead-Hangs (3 sets x Max Time | Grip Endurance)",
        "Pallof Press with Rotation (3 sets x 10 reps per side)",
      ],
      track_d: [
        "UNILATERAL EXPLOSIVENESS & BULLETPROOFING: Barbell Front Squats (4 sets x 5 reps)",
        "Explosive Bulgarian Split Squats (3 sets x 5 reps per leg | Floor Drive)",
        "Nordic Hamstring Curls or Heavy RDLs (3 sets x 8 reps | Hamstring Armor)",
        "Landmine Press & Pivot (3 sets x 8 reps per arm | Punch Translation)",
        "Hanging Leg Raises with a Twist (3 sets x 12 reps)",
      ],
      track_e: [
        "OFA THRESHOLD CIRCUIT: COMPLEX (4 Rounds | 90-120s Rest Between)",
        "400-Meter Fast Run + 15 Burpee Box Jump-Overs",
        "10 Heavy Sandbag Slams + 20m Bear Crawl Sprint",
        "CIRCUIT FINISHER: Full Neural Recovery Cycle",
      ],
      recovery: [
        "ONE FOR ALL RESTORATION: Diaphragmatic Breathing & Mobility Flow (20-30 min)",
        "Hip Flexor, Hamstring & Ankle Decompression",
        "Shoulder Girdle Opening & Recovery Rhythm",
      ],
    },
  },
  {
    key: "bakugo",
    name: "Katsuki Bakugo",
    series: "My Hero Academia",
    universe: "mha",
    archetype: "The Explosion Prince",
    tagline: "Apex Combustion Protocol",
    desc:
      "Train for explosive, fast-twitch raw power and unyielding aggression. Bakugo-grade conditioning demands maximum neural output and a body that won't back down from anything.",
    image: "/images/bakugo.jpg",
    accent: "#ff7a3c",
    glow: "rgba(255, 122, 60, 0.42)",
    stats: [
      { label: "Explosiveness", val: 99, w: "99%" },
      { label: "Aggression", val: 96, w: "96%" },
      { label: "Speed", val: 92, w: "92%" },
      { label: "Strength", val: 85, w: "85%" },
      { label: "Combat IQ", val: 89, w: "89%" },
    ],
    quote: "I'll be the #1 hero. No matter what it takes.",
    unlock: "Grade 4 Sorcerer",
    duration: "11 weeks",
    intensity: "S+",
    physiqueTitles: {
      track_a: "3D Deltoids & Lat Flare",
      track_b: "Armor Plate Pecs & Triceps",
      track_c: "Explosion Recoil Traps & Back",
      track_d: "Forearm Density & Serratus",
      track_e: "Athletic Base & Oblique Detail",
      recovery: "Explosive Restoration",
    },
    trainLikeTitles: {
      track_a: "Ballistic Power & Recoil",
      track_b: "Howitzer Agility & Redirection",
      track_c: "Howitzer Rotational Torque",
      track_d: "Lower Body Plyos & Shock Absorption",
      track_e: "Stun Grenade Circuit",
      recovery: "Explosive Restoration",
    },
    physique: {
      track_a: [
        "3D DELTOIDS & LAT FLARE: Seated Dumbbell Shoulder Press (4 sets x 8-10 reps)",
        "Weighted Wide-Grip Pull-Ups (4 sets x 6-8 reps | Flare Lats)",
        "Dumbbell Lateral Raises (5 sets x 12-15 reps | Strict Control)",
        "Behind-the-Back Cable Lateral Raises (3 sets x 15 per side | Continuous Tension)",
        "Incline Dumbbell Flyes (3 sets x 12 reps | Upper Chest Stretch)",
      ],
      track_b: [
        "ARMOR PLATE PECS & TRICEPS: Incline Smith Machine Bench Press (4 sets x 8-10 reps)",
        "Flat Dumbbell Bench Press (3 sets x 8-10 reps)",
        "High-to-Low Cable Pec Flyes (4 sets x 12-15 reps | Lower Chest Etching)",
        "Weighted Dips (3 sets x 8-10 reps | Tricep & Chest Density)",
        "Overhead Rope Tricep Extensions (4 sets x 12-15 reps | Long Head Focus)",
      ],
      track_c: [
        "EXPLOSION RECOIL TRAPS & BACK: Barbell Shrugs (4 sets x 10-12 reps | 2s Top Hold)",
        "Overhand Barbell Bent-Over Rows (4 sets x 8-10 reps)",
        "Chest-Supported T-Bar Rows (3 sets x 10-12 reps | Mid-Back Squeeze)",
        "Reverse Pec Deck (4 sets x 15 reps | 3D Rear Delts)",
        "Face Pulls (3 sets x 15-20 reps)",
      ],
      track_d: [
        "FOREARM DENSITY & SERRATUS: SUPERSET: Barbell Bicep Curls (4x10) + Skull Crushers (4x10)",
        "Behind-the-Back Barbell Wrist Curls (4 sets x 15-20 reps | Forearm Mass)",
        "Incline Dumbbell Hammer Curls (3 sets x 12 reps | Brachialis Focus)",
        "High-to-Low Cable Woodchoppers (3 sets x 15 per side | Serratus Detail)",
        "Ab Wheel Rollouts (3 sets x 10-12 reps)",
      ],
      track_e: [
        "ATHLETIC BASE & OBLIQUE DETAIL: Barbell Back Squats or Hack Squats (4 sets x 8-10 reps)",
        "Romanian Deadlifts - RDLs (3 sets x 10 reps | Hamstring & Glute Sweep)",
        "Walking Dumbbell Lunges (3 sets x 12 steps per leg)",
        "Standing Calf Raises (4 sets x 15-20 reps)",
        "Hanging Knee Raises with Side Twist (4 sets x 15 reps | Oblique Carve)",
      ],
      recovery: [
        "EXPLOSIVE RESTORATION: Upper Body Decompression & Shoulder Girdle Opening (20 min)",
        "Thoracic Spine & Wrist Flexor Mobility Arc",
        "Diaphragmatic Breathing Rhythm Cycle",
      ],
    },
    trainLike: {
      track_a: [
        "BALLISTIC POWER & RECOIL: Med Ball Chest Pass Slams (4 sets x 6 reps | Catch & Recoil)",
        "Barbell Push Press (4 sets x 5 reps | Lower-to-Upper Kinetic Drive)",
        "Speed Bench Press - Dynamic Effort (4 sets x 3 reps @ 50-60% 1RM)",
        "Plyometric / Clapping Push-Ups (3 sets x 6-8 reps | Eccentric Absorption)",
        "Heavy KB Overhead Carries (3 rounds x 30 meters | Shoulder Armor)",
      ],
      track_b: [
        "HOWITZER AGILITY & REDIRECTION: Pro Agility Shuttle 5-10-5 (5 rounds | Hard Plant)",
        "Depth Jumps into Broad Jump (4 sets x 4 reps | Immediate Explode)",
        "Lateral Bounds / Skater Hops (3 sets x 8 reps per side)",
        "30-Meter Max-Effort Sprints (5 rounds | Full Neural Speed)",
        "Tibialis & Calf Raises (3 sets x 15 reps | Ankle Bulletproofing)",
      ],
      track_c: [
        "HOWITZER ROTATIONAL TORQUE: Heavy Med Ball Rotational Wall Slams (4 sets x 6 per side)",
        "Landmine Rotational Twists / Rainbows (3 sets x 8 reps per side | Core Bracing)",
        "Wrist Roller - Flexion & Extension (4 sets x Up/Down | Recoil Armor)",
        "Heavy Mace / Steel Club 360s (3 sets x 10 reps per side | Shoulder Leverage)",
        "Pallof Press (3 sets x 12 reps per side)",
      ],
      track_d: [
        "LOWER BODY PLYOS & SHOCK ABSORPTION: Power Cleans or Jump Shrugs (4 sets x 3-5 reps)",
        "Barbell Front Squats (4 sets x 5 reps | Quad Drive)",
        "Explosive Single-Leg Box Jumps (3 sets x 4 reps per leg)",
        "Nordic Hamstring Curls or Heavy RDLs (3 sets x 8 reps | Deceleration Shield)",
        "Hanging Leg Raises with a Twist (3 sets x 12 reps)",
      ],
      track_e: [
        "STUN GRENADE CIRCUIT: COMPLEX (4 Rounds | 90-120s Rest Between)",
        "10 Heavy Med Ball Overhead Slams + 10 DB Thrusters",
        "15 Plyo Push-Ups + 20m Bear Crawl Sprint",
        "CIRCUIT FINISHER: 100m Full-Out Sprint",
      ],
      recovery: [
        "EXPLOSIVE RESTORATION: Wrist, Shoulder & Thoracic Mobility Flow (20-30 min)",
        "Band Shoulder Dislocates & Wrist Extension/Flexion Arc",
        "Diaphragmatic Breathing Rhythm Cycle",
      ],
    },
  },
  {
    key: "all-might",
    name: "All Might",
    series: "My Hero Academia",
    universe: "mha",
    archetype: "The Symbol of Peace",
    tagline: "Apex Hero Protocol",
    desc:
      "The peak of the hierarchy. Mythic-tier conditioning — Sukuna-class density, Goku-class endurance, Toji-class leanness. Train as the symbol of peace itself. The apex protocol.",
    image: "/images/all-might.jpg",
    accent: "#ffc857",
    glow: "rgba(255, 200, 87, 0.45)",
    stats: [
      { label: "Power", val: 100, w: "100%" },
      { label: "Speed", val: 95, w: "95%" },
      { label: "Durability", val: 99, w: "99%" },
      { label: "Endurance", val: 97, w: "97%" },
      { label: "Symbol", val: 100, w: "100%" },
    ],
    quote: "I am here! You have nothing to fear.",
    unlock: "Special Grade Sorcerer",
    duration: "14 weeks+",
    intensity: "S+",
    physiqueTitles: {
      track_a: "Barrel Chest & Upper Pecs",
      track_b: "Wide Lat Sweep & Trap Mass",
      track_c: "Cannonball Delts & Traps",
      track_d: "Horseshoe Triceps & Bicep Peaks",
      track_e: "Heavy Legs & Armored Core",
      recovery: "Symbol Of Peace Restoration",
    },
    trainLikeTitles: {
      track_a: "Structural Power & Heavy Pulling",
      track_b: "Shockwave Overhead Pressing",
      track_c: "Texas Smash Unyielding Chassis",
      track_d: "Lower Body Force & Ground Drive",
      track_e: "Carolina Smash Engine",
      recovery: "Symbol Of Peace Restoration",
    },
    physique: {
      track_a: [
        "BARREL CHEST & UPPER PECS: Incline Barbell Bench Press (4 sets x 6-8 reps | Heavy Load)",
        "Flat Dumbbell Bench Press (4 sets x 8-10 reps)",
        "Weighted Dips (3 sets x 8-10 reps | Forward Lean for Pecs)",
        "Incline Dumbbell Flyes (3 sets x 10-12 reps | Deep Stretch)",
        "Low-to-High Cable Pec Flyes (3 sets x 12-15 reps)",
      ],
      track_b: [
        "WIDE LAT SWEEP & TRAP MASS: Weighted Pull-Ups (4 sets x 6-8 reps)",
        "Barbell Bent-Over Rows (4 sets x 8-10 reps | Mid-Back Thickness)",
        "Wide Grip Lat Pulldowns (3 sets x 10-12 reps)",
        "Barbell Shrugs (4 sets x 8-10 reps | 2s Top Squeeze)",
        "Face Pulls (4 sets x 15 reps)",
      ],
      track_c: [
        "CANNONBALL DELTS & TRAPS: Standing Barbell Overhead Press (4 sets x 6-8 reps)",
        "Seated Dumbbell Shoulder Press (3 sets x 8-10 reps)",
        "Dumbbell Lateral Raises (5 sets x 12-15 reps | Side Delt Width)",
        "Dumbbell Shrugs - Slight Forward Lean (3 sets x 12-15 reps)",
        "Reverse Pec Deck (4 sets x 12-15 reps | Rear Delt Caps)",
      ],
      track_d: [
        "HORSESHOE TRICEPS & BICEP PEAKS: SUPERSET: Heavy Barbell Curls (4x8-10) + Skull Crushers (4x8-10)",
        "Incline Dumbbell Curls (3 sets x 10-12 reps)",
        "Overhead Cable Tricep Extensions (3 sets x 10-12 reps)",
        "Hammer Curls (3 sets x 12 reps | Brachialis Focus)",
        "Behind-the-Back Wrist Curls (4 sets x 15 reps | Forearm Mass)",
      ],
      track_e: [
        "HEAVY LEGS & ARMORED CORE: Barbell Back Squats (4 sets x 6-8 reps | Heavy Load)",
        "Leg Press (3 sets x 10-12 reps)",
        "Romanian Deadlifts - RDLs (3 sets x 8-10 reps | Posterior Chain)",
        "Standing Calf Raises (5 sets x 15-20 reps)",
        "Heavy Weighted Decline Crunches (4 sets x 12-15 reps)",
        "Ab Wheel Rollouts (3 sets x 10-12 reps)",
      ],
      recovery: [
        "SYMBOL OF PEACE RESTORATION: Full Body Decompression & Thoracic Mobility Arc (20 min)",
        "Pectoral & Shoulder Girdle Opening",
        "Diaphragmatic Breathing Rhythm Cycle",
      ],
    },
    trainLike: {
      track_a: [
        "STRUCTURAL POWER & HEAVY PULLING: Conventional Barbell Deadlifts (4 sets x 3-5 reps | Raw Power)",
        "Power Cleans (4 sets x 3 reps | Explosive Extension)",
        "Weighted Chin-Ups (4 sets x 5 reps | Heavy Upper Back)",
        "Heavy Barbell Shrugs (4 sets x 8 reps | Neck Protection Trap Armor)",
        "Max Load Farmer's Walks (4 rounds x 30 meters | Crushing Grip)",
      ],
      track_b: [
        "SHOCKWAVE OVERHEAD PRESSING: Standing Barbell Push Press or Log Press (4 sets x 3-5 reps)",
        "Heavy Barbell Bench Press (4 sets x 5 reps | Raw Chest & Tricep Power)",
        "Med Ball Chest Pass Slams (4 sets x 6 reps | Explosive Horizontal Force)",
        "Heavy KB Overhead Carries (3 rounds x 30 meters per arm | Shoulder Armor)",
        "Heavy Weighted Dips (3 sets x 6-8 reps)",
      ],
      track_c: [
        "TEXAS SMASH UNYIELDING CHASSIS: Heavy Zercher Squats or Carries (4 sets x 5 reps / 30m)",
        "Sandbag Ground-to-Overhead Slams (4 sets x 6 reps | Awkward Load Launch)",
        "Bear-Hug Sandbag Carries (3 rounds x 40 meters | Thoracic Rigidity)",
        "Heavy Sled Pushes or Tire Flips (4 sets x 30 meters | Grounded Leg Drive)",
      ],
      track_d: [
        "LOWER BODY FORCE & GROUND DRIVE: Heavy Barbell Back Squats (4 sets x 5 reps | Deep ROM)",
        "Trap Bar Jump Shrugs / Jump Squats (3 sets x 5 reps | Triple Extension)",
        "Romanian Deadlifts - RDLs (3 sets x 8 reps | Posterior Chain)",
        "Standing Calf Explosions (4 sets x 12 reps | Ankle Stiffness)",
        "Heavy Ab Wheel Rollouts (3 sets x 10 reps)",
      ],
      track_e: [
        "CAROLINA SMASH ENGINE: COMPLEX (4 Rounds | 2 min Rest Between)",
        "5 Heavy Barbell Clean & Presses + 10 Heavy Sandbag Slams",
        "15 Box Jumps + 50m Heavy Sled Push or Farmer Walk",
        "CIRCUIT FINISHER: Full Recovery Rhythm Reset",
      ],
      recovery: [
        "SYMBOL OF PEACE RESTORATION: Deep Thoracic Spine Extension & Hip Mobility (20-30 min)",
        "Pectoral & Shoulder Girdle Mobility Arc",
        "Diaphragmatic Breathing Rhythm Cycle",
      ],
    },
  },
];

export function getCharacter(key: string): Character | undefined {
  return CHARACTERS.find((c) => c.key === key);
}

export function getTrackFocus(
  character: Character,
  mode: RoutineMode,
  track: TrackKey,
): string {
  const titles = mode === "physique" ? character.physiqueTitles : character.trainLikeTitles;
  return titles?.[track] || TRACK_FOCUS[track];
}

export function charactersByUniverse(universe: string): Character[] {
  return CHARACTERS.filter((c) => c.universe === universe);
}

/**
 * Parse a single exercise string to pull out sets, reps, and label.
 * Example: "HEAVENLY V-TAPER: Weighted Wide-Grip Pull-Ups (4 sets x 6-8 reps | 2 min rest)"
 *   -> { prefix, name, sets, reps, rest, badge }
 */
export function parseExercise(raw: string) {
  const colonIdx = raw.indexOf(":");
  let prefix = "";
  let rest = raw;
  if (colonIdx > -1) {
    prefix = raw.slice(0, colonIdx).trim();
    rest = raw.slice(colonIdx + 1).trim();
  }

  const setsMatch = rest.match(/(\d+)\s*sets?/i);
  const repsMatch = rest.match(/(\d+(?:-\d+)?(?:\s*-\s*\d+)?(?:\+)?(?:\s*per\s*(?:side|leg|arm))?)\s*reps?/i);
  const restMatch = rest.match(/\|\s*([^)]+)$/);
  const circuitMatch = raw.match(/(\d+)\s*rounds?/i);

  // Strip the trailing parenthetical so the "name" is clean
  const name = rest.replace(/\([^)]*\)/g, "").trim();

  return {
    prefix,
    name,
    sets: setsMatch ? parseInt(setsMatch[1], 10) : circuitMatch ? parseInt(circuitMatch[1], 10) : null,
    reps: repsMatch ? repsMatch[1] : null,
    rest: restMatch ? restMatch[1].trim() : null,
    badge: setsMatch ? `${setsMatch[1]} SETS` : circuitMatch ? `${circuitMatch[1]} ROUNDS` : "DRILL",
    raw,
  };
}
