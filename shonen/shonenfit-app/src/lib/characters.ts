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
    physique: {
      track_a: [
        "BEAST BACK: Explosive Pull-Up Ladders (5 sets x AMRAP | Speed)",
        "Heavy Barbell Rows (4 sets x 6-8 reps | Raw Thickness)",
        "Towel Grip Chin-Ups (4 sets x 6 reps | Feral Grip)",
        "Chest-Supported T-Bar Rows (3 sets x 12 reps)",
        "Behind-Back Wrist Curls (4 sets x 20 reps | Forearm Armor)",
      ],
      track_b: [
        "BOAR CHEST: Explosive Clapping Push-Ups (5 sets x 10 reps)",
        "Weighted Dips (4 sets x 8-10 reps | Lower Pec & Triceps)",
        "Barbell Bench Press (4 sets x 6-8 reps | Heavy)",
        "Cable Pec Flyes (3 sets x 15 reps | Deep Stretch)",
        "Hindu Push-Ups (3 sets x 15 reps | Fluid Power)",
      ],
      track_c: [
        "MOUNTAIN LEGS: Jump Squats (5 sets x 15 reps | Explosive)",
        "Barbell Back Squats (4 sets x 8-10 reps | Heavy Load)",
        "Walking Lunges - Weighted (4 sets x 16 steps per leg)",
        "Box Jumps (4 sets x 10 reps | Max Height)",
        "Standing Calf Raises (5 sets x 20 reps)",
      ],
      track_d: [
        "BEAST CIRCUIT: 5 Rounds Fast (60s Rest)",
        "10 Burpees + 15 Push-Ups + 20 Squats",
        "10 Pull-Ups + 15 Dips + 30s Plank",
        "Finisher: 100m Sprint",
      ],
      track_e: [
        "WEAPON FLOW: Twin Blade Slash Drills (20 min | Speed)",
        "Rotational Medicine Ball Slams (4 sets x 12 per side)",
        "Reflex Ball Training (10 min | Beast Reaction)",
        "Bear Crawl Sprints (4 rounds x 20m)",
      ],
      recovery: [
        "Beast-Mode Stretch: Hips, Hamstrings, T-Spine (15 min)",
        "Deep Belly Breathing & Nervous System Reset",
      ],
    },
    trainLike: {
      track_a: [
        "FERAL POWER: Deadlifts (5 sets x 3 reps | Max Force)",
        "Heavy Farmer's Walks (5 rounds x 40m | Crushing Grip)",
        "Towel Dead-Hangs (4 sets x Max Time)",
        "Plate Pinches (4 sets x Max Time)",
        "Behind-Back Barbell Wrist Curls (4 sets x 15 reps)",
      ],
      track_b: [
        "BEAST AGILITY: Lateral Bounds (5 sets x 20 reps)",
        "Mountain Climber Sprints (5 sets x 60s)",
        "Bear Crawl Obstacle Course (5 rounds x 30m)",
        "Suicide Sprints - 40yd (6 rounds | Full Recovery)",
        "Reflex Ball Drills (15 min)",
      ],
      track_c: [
        "BREATH OF THE BEAST: Nasal-Only Trail Run (45 min)",
        "Cold Exposure Immersion (5 min | CNS Reset)",
      ],
      track_d: [
        "TWIN BLADE FLOW: Overhead Slash Drills (300 reps total)",
        "Diagonal Slash Drills (300 reps total)",
        "Rotational Med Ball Wall Throws (4 sets x 12 per side)",
        "Speed Bag Work (10 min | Hand Speed)",
      ],
      track_e: [
        "FINAL SELECTION CIRCUIT: 5 Rounds (90s Rest)",
        "20 Burpees + 15 Pull-Ups + 30 Push-Ups",
        "20 Jump Squats + 30 Mountain Climbers",
        "Finisher: 200m Sprint",
      ],
      track_f: [
        "BEAST MODE FINISHER: 4 Rounds (2 min Rest)",
        "10 Deadlifts + 15 Push-Ups + 20 Squats",
        "100m Sprint + 30s Plank",
      ],
      recovery: [
        "Deep Beast Recovery: Full-Body Mobility Flow (30 min)",
        "Breathwork & CNS Reset",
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
        "Tibialis Raises (3 sets x 15 reps | Shin Armor)",
      ],
      recovery: [
        "FESTIVE RESTORATION: Full-Body Decompression (20 min)",
        "Shoulder Mobility & Wrist Flexibility Flow",
        "Diaphragmatic Breathing & Rhythm Cycle",
      ],
    },
    trainLike: {
      track_a: [
        "EXPLOSIVE SHINOBI POWER: Trap Bar Deadlifts (4 sets x 3-5 reps)",
        "Med Ball Rotational Wall Slams (4 sets x 6 per side)",
        "Landmine Punch Presses (4 sets x 6 per arm)",
        "Weighted Pull-Ups (4 sets x 5 reps)",
        "Heavy Farmer's Walks (4 rounds x 40m)",
      ],
      track_b: [
        "FESTIVAL AGILITY: Pro Agility Shuttle 5-10-5 (5 rounds)",
        "Depth Jumps to Lateral Bound (4 sets x 4 per side)",
        "Single-Leg Box Jumps (3 sets x 5 per leg)",
        "40m Sprints (5 rounds | Full Recovery)",
        "Lateral Skater Hops (4 sets x 20 total)",
      ],
      track_c: [
        "DUAL BLADE FLOW: Twin Sword Slash Drills (20 min)",
        "Rotational Med Ball Throws (4 sets x 12 per side)",
        "Towel Dead-Hangs (3 sets x Max Time)",
        "Reflex Ball Training (10 min)",
      ],
      track_d: [
        "EXPLOSIVE LEGS: Barbell Front Squats (4 sets x 5 reps)",
        "Bulgarian Split Squats - Explosive (3 sets x 6 per leg)",
        "Zercher Carries (3 rounds x 30m)",
        "Box Jumps - Max Height (4 sets x 8 reps)",
        "Tibialis & Calf Raises (3 sets x 15)",
      ],
      track_e: [
        "SOUND CIRCUIT: 4 Rounds (90s Rest)",
        "10 KB Cleans to Press + 12 Clapping Push-Ups",
        "10 Sandbag Slams + 20m Bear Crawl",
        "Finisher: 100m Sprint",
      ],
      recovery: [
        "FESTIVE RESTORATION: Full-Body Mobility Flow (30 min)",
        "Breathwork & Rhythm Reset",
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
    physique: {
      track_a: [
        "ONE FOR ALL LEGS: Barbell Back Squats (4 sets x 6-8 reps | Heavy)",
        "Front Squats (3 sets x 8-10 reps | Quad Power)",
        "Romanian Deadlifts (4 sets x 8-10 reps | Posterior Chain)",
        "Walking Lunges - Weighted (3 sets x 12 per leg)",
        "Standing Calf Raises (4 sets x 15-20 reps)",
      ],
      track_b: [
        "PLUS ULTRA CHEST: Incline Dumbbell Press (4 sets x 8-10 reps)",
        "Flat Barbell Bench Press (3 sets x 6-8 reps | Heavy)",
        "Weighted Dips (3 sets x 8-10 reps)",
        "Cable Pec Flyes (3 sets x 12-15 reps)",
        "Push-Up Burnout Finisher (3 sets x AMRAP)",
      ],
      track_c: [
        "HERO BACK: Weighted Pull-Ups (4 sets x 6-8 reps)",
        "Barbell Bent-Over Rows (4 sets x 8-10 reps)",
        "Chest-Supported T-Bar Rows (3 sets x 12 reps)",
        "Dumbbell Shrugs (4 sets x 12 reps)",
        "Face Pulls (3 sets x 15-20 reps)",
      ],
      track_d: [
        "SHOOTING STAR DELTS: Standing Barbell Press (4 sets x 6-8 reps)",
        "Dumbbell Lateral Raises (5 sets x 12-15 reps | Strict)",
        "Cable Lateral Raises (3 sets x 15 reps)",
        "Reverse Pec Deck (3 sets x 15 reps | Rear Delts)",
        "Ab Wheel Rollouts (3 sets x 12 reps)",
      ],
      track_e: [
        "DETONATION ARMOR: Barbell Bicep Curls (4 sets x 8-10 reps)",
        "EZ-Bar Skull Crushers (4 sets x 10-12 reps)",
        "Hammer Curls (3 sets x 12 reps)",
        "Tricep Rope Pushdowns (3 sets x 15 reps)",
        "Hanging Leg Raises (4 sets x 15 reps)",
      ],
      recovery: [
        "HERO RECOVERY: Full-Body Mobility (25 min)",
        "Shoulder & Hip Decompression",
        "Breathwork & Visualization",
      ],
    },
    trainLike: {
      track_a: [
        "DEKU SMASH POWER: Trap Bar Deadlifts (4 sets x 3-5 reps | Max Force)",
        "Power Cleans (4 sets x 3-5 reps | Explosive Pull)",
        "Box Jumps - Max Height (5 sets x 5 reps)",
        "Med Ball Slams (4 sets x 10 reps | Downward Output)",
        "Heavy Farmer's Walks (4 rounds x 40m)",
      ],
      track_b: [
        "PLUS ULTRA AGILITY: 30m Sprints (6 rounds | Full Recovery)",
        "Depth Jumps to Vertical Jump (4 sets x 4 reps)",
        "Broad Jumps for Distance (4 sets x 5 reps)",
        "Single-Leg Box Jumps (3 sets x 5 per leg)",
        "Lateral Bounds (4 sets x 20 total)",
      ],
      track_c: [
        "HERO COMBAT FLOW: Shadowboxing & Level Changes (15 min)",
        "Heavy Bag Striking Intervals (5 rounds x 3 min)",
        "Flying Knee Drills (4 sets x 10 per leg)",
        "Sprawl & Shoot Drills (10 min)",
      ],
      track_d: [
        "DETONATION LEGS: Barbell Front Squats (4 sets x 5 reps | Heavy)",
        "Bulgarian Split Squats - Explosive (3 sets x 6 per leg)",
        "Romanian Deadlifts (4 sets x 8 reps)",
        "Zercher Carries (3 rounds x 30m)",
        "Tibialis & Calf Raises (3 sets x 15)",
      ],
      track_e: [
        "DETROIT SMASH CIRCUIT: 4 Rounds (90s Rest)",
        "10 KB Cleans to Press + 15 Plyo Clapping Push-Ups",
        "10 Sandbag Slams + 20m Bear Crawl",
        "Finisher: 100m Sprint",
      ],
      track_f: [
        "PLUS ULTRA FINISHER: 5 Rounds (2 min Rest)",
        "15 Burpees + 10 Pull-Ups + 20 Push-Ups",
        "20 Jump Squats + 30 Mountain Climbers",
        "Finisher: 200m Sprint",
      ],
      recovery: [
        "HERO RECOVERY: Full-Body Mobility (30 min)",
        "Breathwork & CNS Reset",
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
    physique: {
      track_a: [
        "EXPLOSIVE PULL: Weighted Pull-Ups (4 sets x 5-6 reps | Heavy)",
        "Barbell Bent-Over Rows (4 sets x 6-8 reps | Raw Power)",
        "Chest-Supported T-Bar Rows (3 sets x 10 reps)",
        "Towel Pull-Ups (3 sets x AMRAP)",
        "Behind-Back Wrist Curls (4 sets x 15 reps)",
      ],
      track_b: [
        "COMBUSTION CHEST: Barbell Bench Press (4 sets x 5-8 reps | Heavy)",
        "Incline Dumbbell Press (3 sets x 10 reps)",
        "Weighted Dips (4 sets x 8 reps | Heavy)",
        "Clapping Push-Ups (3 sets x 10 reps | Explosive)",
        "Cable Pec Flyes (3 sets x 12 reps)",
      ],
      track_c: [
        "BLAST LEGS: Barbell Back Squats (4 sets x 5-8 reps | Heavy)",
        "Front Squats (3 sets x 8 reps)",
        "Romanian Deadlifts (4 sets x 8 reps)",
        "Box Jumps (4 sets x 8 reps | Max Height)",
        "Standing Calf Raises (4 sets x 15 reps)",
      ],
      track_d: [
        "APULSION DELTS: Standing Barbell Press (4 sets x 6 reps)",
        "Push Press (3 sets x 8 reps | Explosive)",
        "Dumbbell Lateral Raises (4 sets x 12-15 reps)",
        "Reverse Pec Deck (3 sets x 15 reps)",
        "Ab Wheel Rollouts (3 sets x 12 reps)",
      ],
      track_e: [
        "ARMOR ARM: Barbell Bicep Curls (4 sets x 8 reps)",
        "Close-Grip Bench Press (4 sets x 8 reps | Tricep Power)",
        "EZ-Bar Skull Crushers (3 sets x 12 reps)",
        "Hammer Curls (3 sets x 12 reps)",
        "Tricep Rope Pushdowns (3 sets x 15 reps)",
      ],
      recovery: [
        "EXPLOSIVE RECOVERY: Full-Body Mobility (20 min)",
        "CNS Reset & Breathwork",
        "Shoulder & Wrist Decompression",
      ],
    },
    trainLike: {
      track_a: [
        "EXPLOSION POWER: Trap Bar Deadlifts (5 sets x 3 reps | Max Force)",
        "Power Cleans (5 sets x 3 reps | Explosive Pull)",
        "Box Jumps - Max Height (5 sets x 5 reps)",
        "Med Ball Slams (4 sets x 12 reps | Aggressive Output)",
        "Heavy Farmer's Walks (4 rounds x 40m | Crushing Grip)",
      ],
      track_b: [
        "COMBUSTION AGILITY: 30m Sprints (8 rounds | Full Recovery)",
        "Depth Jumps (5 sets x 4 reps)",
        "Broad Jumps (4 sets x 5 reps)",
        "Single-Leg Box Jumps (4 sets x 5 per leg)",
        "Lateral Bounds (4 sets x 20 total)",
      ],
      track_c: [
        "BLAST COMBAT: Shadowboxing - Aggressive Combos (15 min)",
        "Heavy Bag Power Strikes (5 rounds x 3 min)",
        "Explosive Push-Ups (4 sets x 12 reps | Clapping)",
        "Med Ball Wall Slams (4 sets x 12 reps)",
      ],
      track_d: [
        "EXPLOSIVE LEGS: Barbell Front Squats (4 sets x 5 reps | Heavy)",
        "Bulgarian Split Squats - Explosive (3 sets x 6 per leg)",
        "Zercher Carries (3 rounds x 30m)",
        "Box Jumps - Max Height (4 sets x 8 reps)",
        "Tibialis Raises (3 sets x 15 reps)",
      ],
      track_e: [
        "HOWITZER IMPACT CIRCUIT: 5 Rounds (90s Rest)",
        "10 KB Cleans to Press + 15 Clapping Push-Ups",
        "10 Sandbag Slams + 20m Bear Crawl",
        "Finisher: 100m Sprint",
      ],
      track_f: [
        "EXPLOSION FINISHER: 5 Rounds (2 min Rest)",
        "15 Burpees + 10 Pull-Ups + 20 Push-Ups",
        "20 Jump Squats + 30 Mountain Climbers",
        "Finisher: 200m Sprint",
      ],
      recovery: [
        "EXPLOSIVE RECOVERY: Full-Body Mobility (30 min)",
        "Breathwork & CNS Reset",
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
    physique: {
      track_a: [
        "SYMBOL BACK: Heavy Weighted Pull-Ups (5 sets x 5-8 reps)",
        "Barbell Bent-Over Rows (5 sets x 8 reps)",
        "Chest-Supported T-Bar Rows (4 sets x 12 reps)",
        "Dumbbell Shrugs (5 sets x 12 reps | Long Hold)",
        "Face Pulls (4 sets x 15 reps)",
      ],
      track_b: [
        "APEX CHEST: Barbell Bench Press (5 sets x 5-8 reps | Heavy)",
        "Incline Dumbbell Press (4 sets x 10 reps)",
        "Weighted Dips (5 sets x 8 reps)",
        "Cable Pec Flyes (4 sets x 12 reps)",
        "Push-Up Burnout Finisher (3 sets x AMRAP)",
      ],
      track_c: [
        "HERO LEGS: Barbell Back Squats (5 sets x 5-8 reps | Heavy)",
        "Front Squats (4 sets x 8 reps)",
        "Romanian Deadlifts (5 sets x 8 reps)",
        "Walking Lunges - Heavy (4 sets x 12 per leg)",
        "Standing Calf Raises (5 sets x 15 reps)",
      ],
      track_d: [
        "SYMBOL DELTS: Standing Barbell Press (5 sets x 5-8 reps)",
        "Push Press (4 sets x 8 reps)",
        "Dumbbell Lateral Raises (5 sets x 12-15 reps)",
        "Reverse Pec Deck (4 sets x 15 reps)",
        "Ab Wheel Rollouts (4 sets x 12 reps)",
      ],
      track_e: [
        "ARMOR ARM: Barbell Bicep Curls (5 sets x 8 reps)",
        "Close-Grip Bench Press (5 sets x 8 reps)",
        "EZ-Bar Skull Crushers (4 sets x 12 reps)",
        "Hammer Curls (4 sets x 12 reps)",
        "Tricep Rope Pushdowns (4 sets x 15 reps)",
      ],
      recovery: [
        "SYMBOL RECOVERY: Full-Body Mobility (30 min)",
        "CNS Reset & Deep Breathwork",
        "Shoulder, Hip & Spine Decompression",
      ],
    },
    trainLike: {
      track_a: [
        "SYMBOL POWER: Trap Bar Deadlifts (5 sets x 3 reps | Max)",
        "Power Cleans (5 sets x 3 reps)",
        "Box Jumps - Max Height (6 sets x 5 reps)",
        "Med Ball Slams (5 sets x 12 reps)",
        "Heavy Farmer's Walks (5 rounds x 50m)",
      ],
      track_b: [
        "APEX AGILITY: 30m Sprints (8 rounds | Full Recovery)",
        "Depth Jumps (5 sets x 4 reps)",
        "Broad Jumps (5 sets x 5 reps)",
        "Single-Leg Box Jumps (4 sets x 5 per leg)",
        "Lateral Bounds (5 sets x 20 total)",
      ],
      track_c: [
        "HERO COMBAT: Shadowboxing - All-Out (20 min)",
        "Heavy Bag Power Strikes (6 rounds x 3 min)",
        "Explosive Push-Ups (5 sets x 12 reps)",
        "Med Ball Wall Slams (5 sets x 12 reps)",
      ],
      track_d: [
        "APEX LEGS: Barbell Front Squats (5 sets x 5 reps | Heavy)",
        "Bulgarian Split Squats - Explosive (4 sets x 6 per leg)",
        "Zercher Carries (4 rounds x 30m)",
        "Box Jumps - Max Height (5 sets x 8 reps)",
        "Tibialis Raises (4 sets x 15 reps)",
      ],
      track_e: [
        "UNITED STATES OF SMASH CIRCUIT: 5 Rounds (90s Rest)",
        "12 KB Cleans to Press + 15 Clapping Push-Ups",
        "12 Sandbag Slams + 30m Bear Crawl",
        "Finisher: 100m Sprint",
      ],
      track_f: [
        "SYMBOL FINISHER: 6 Rounds (2 min Rest)",
        "15 Burpees + 10 Pull-Ups + 25 Push-Ups",
        "25 Jump Squats + 30 Mountain Climbers",
        "Finisher: 300m Sprint",
      ],
      recovery: [
        "SYMBOL RECOVERY: Full-Body Mobility (30 min)",
        "Breathwork & Visualization",
      ],
    },
  },
];

export function getCharacter(key: string): Character | undefined {
  return CHARACTERS.find((c) => c.key === key);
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
