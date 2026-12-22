from datetime import datetime
import re


TRACK_FOCUS = {
    "track_a": "Upper Body Width & Lat Expansion",
    "track_b": "Armor-Plate Chest Density & Triceps",
    "track_c": "Lower Body & Shredded Core Apex",
    "track_d": "Back Thickness, Traps & Biceps",
    "track_e": "Deltoid Hypertrophy & Abdominal Detail",
    "track_f": "Full-Body Combat Circuit & Anaerobic Conditioning",
    "recovery": "Full Recovery System Rest Arc"
}

TRACK_ORDER = [
    "track_a",
    "track_b",
    "track_c",
    "track_d",
    "track_e",
    "track_f",
    "recovery",
]

PROGRESSION_TRACKS = {
    0: "track_a",
    1: "track_b",
    2: "track_c",
    3: "track_d",
    4: "track_e",
    5: "track_f",
    6: "recovery",
}

TRACK_NAMES = {
    "track_a": "Track A",
    "track_b": "Track B",
    "track_c": "Track C",
    "track_d": "Track D",
    "track_e": "Track E",
    "track_f": "Track F",
    "recovery": "Recovery",
}


# --- Master Training Templates Database ---
CHARACTER_TEMPLATES = {
    "toji": { 
        "physique": {
            "track_a": [
                "HEAVENLY V-TAPER: Weighted Wide-Grip Pull-Ups (4 sets x 6-8 reps | 2 min rest)",
                "Neutral Grip Lat Pulldown (3 sets x 10-12 reps | Flare Lats)",
                "Dumbbell Lateral Raises (5 sets x 12-15 reps | 60s Rest)",
                "Behind-the-Back Cable Lateral Raises (3 sets x 15 reps per side)",
                "Incline Dumbbell Press (4 sets x 8-10 reps | Upper Chest Base)"
            ],
            "track_b": [
                "ARMOR-PLATE PECS: Incline Smith Machine Press (4 sets x 8-10 reps)",
                "Flat Barbell Bench Press or Heavy DB Press (3 sets x 8-10 reps)",
                "High-to-Low Cable Pec Flyes (4 sets x 12-15 reps | Sharp Pec Line)",
                "Weighted Dips (3 sets x 8-10 reps | Lower Chest & Triceps)",
                "Overhead Tricep Cable Extensions - Rope (4 sets x 12-15 reps)"
            ],
            "track_c": [
                "SHREDDED MIDSECTION: Barbell Back Squats or Hack Squats (4x8-10)",
                "Romanian Deadlifts - RDLs (3 sets x 10 reps | Hamstring Sweep)",
                "Walking Dumbbell Lunges (3 sets x 12 steps per leg)",
                "Hanging Leg Raises (4 sets x 12-15 reps | Controlled Descent)",
                "Ab Wheel Rollouts (3 sets x 10-12 reps)"
            ],
            "track_d": [
                "BACK DENSITY & TRAPS: Overhand Barbell Rows (4 sets x 8-10 reps)",
                "Chest-Supported T-Bar Rows (3 sets x 10-12 reps | Mid-Back Squeeze)",
                "Heavy Dumbbell Shrugs (4 sets x 12 reps | 2s Top Hold)",
                "Barbell Bicep Curls (4 sets x 10 reps)",
                "Incline Dumbbell Hammer Curls (3 sets x 12 reps | Brachialis Width)"
            ],
            "track_e": [
                "SUPERSET: Seated DB Shoulder Press (4x8-10) + DB Lateral Raises (4x15)",
                "Reverse Pec Deck Rear Delt Flyes (4 sets x 15 reps)",
                "Face Pulls (3 sets x 15-20 reps)",
                "High-to-Low Cable Woodchoppers (3 sets x 15 per side | Serratus Detail)",
                "Decline Bench Crunches with Twist (3 sets x 15-20 reps)"
            ],
            "recovery": [
                "HEAVENLY RESTORATION: Full Upper Body & Shoulder Girdle Decompression (20 min)",
                "Deep Thoracic Spine, Lat, & Hip Flexor Mobility Session"
            ]
        },
        
    "train-like": {
        "track_a": [
            "MAX PHYSICAL POWER: Trap Bar Deadlifts (4 sets x 3-5 reps | Heavy Force Production)",
            "Barbell Overhead Press (4 sets x 5 reps)",
            "Weighted Chin-Ups (4 sets x 5 reps | Heavy Pulling)",
            "Heavy Medicine Ball Slams (4 sets x 8 reps | Downward Output)",
            "Heavy Farmer's Carries (4 rounds x 30 meters | Crushing Grip)"
        ],
        "track_b": [
            "APEX AGILITY & DECELERATION: Pro Agility Shuttle 5-10-5 (5 rounds | Plant & Explode)",
            "Depth Jumps to Lateral Bound (4 sets x 4 reps per side)",
            "30-Meter Max Sprints (5 rounds | Full Neural Recovery)",
            "Single-Leg Box Jumps (3 sets x 5 reps per leg)",
            "Tibialis and Calf Explosions (3 sets x 15 reps | Joint Bulletproofing)"
        ],
        "track_c": [
            "TACTICAL WEAPON FLOW: Steel Club or Heavy Mace Halos (4 sets x 10 reps per side)",
            "Twin Stick / Escrima Flow Drills (20 minutes | Coordination & Speed)",
            "Rotational Medicine Ball Wall Throws (4 sets x 8 reps per side)",
            "Towel Dead-Hangs (3 sets x Max Time | Grip Endurance)"
        ],
        "track_d": [
            "UNILATERAL EXPLOSIVENESS & ARMOR: Front Squats (4 sets x 5 reps | Heavy Core Load)",
            "Bulgarian Split Squats - Explosive Drive (3 sets x 6 reps per leg)",
            "Landmine Press & Pivot (3 sets x 8 reps per arm)",
            "Zercher Carries (3 rounds x 30 meters | Core & Back Armor)",
            "Hanging Leg Raises with a Twist (3 sets x 12 reps)"
        ],
        "track_e": [
            "SORCERER KILLER CIRCUIT: Reflex Ball / Wall Catches Warmup (15 mins)",
            "CIRCUIT (4 Rounds): 10 KB Cleans to Press + 15 Explosive Push-Ups",
            "CIRCUIT: 10 Sandbag Ground-to-Overhead Slams + 20m Bear Crawl",
            "CIRCUIT FINISHER: 100m Full-Out Sprint (90s Rest between rounds)"
        ],
        "recovery": [
            "HEAVENLY RESTORATION: Thoracic Spine & Hip Opening Flow (20-30 min)",
            "Deep Fascial Release & Joint Decompression"
        ]
    }

    },
    "itadori": {
        "physique": {
            "track_a": [
                "Barbell Back Squats (4 sets x 8-10 reps | Deep ROM)",
                "Leg Press - Low Foot Placement (3 sets x 10-12 reps | Quad Teardrop)",
                "Walking Dumbbell Lunges (3 sets x 12 steps per leg)",
                "Standing Calf Raises (4 sets x 15-20 reps | 1s Hold)",
                "Hanging Leg Raises (4 sets x 12-15 reps)"
            ],
            "track_b": [
                "Incline Dumbbell Press (4 sets x 8-10 reps | Upper Chest Fill)",
                "Standing Dumbbell Shoulder Press (3 sets x 8-10 reps)",
                "Cable Pec Flyes (3 sets x 12-15 reps | Squeeze Center)",
                "Dumbbell Lateral Raises (4 sets x 15 reps | Strict Control)",
                "Ab Wheel Rollouts (3 sets x 10-12 reps | Core Bracing)"
            ],
            "track_c": [
                "Weighted Pull-Ups (4 sets x 6-8 reps | V-Taper Lats)",
                "Barbell or T-Bar Rows (3 sets x 8-10 reps | Mid-Back Thickness)",
                "Neutral Grip Lat Pulldowns (3 sets x 12 reps)",
                "Incline Dumbbell Curls (3 sets x 10-12 reps)",
                "High-to-Low Cable Woodchoppers (3 sets x 15 per side | Serratus Focus)"
            ],
            "track_d": [
    "POSTERIOR CHAIN & LEGS: Romanian Deadlifts - RDLs (4 sets x 8-10 reps | Hamstring Stretch)",
    "Bulgarian Split Squats (3 sets x 10 reps per leg | Unilateral Balance)",
    "Lying Leg Curls (3 sets x 12-15 reps)",
    "Seated Calf Raises (4 sets x 15 reps)",
    "Weighted Decline Bench Crunches (3 sets x 15 reps)"
], 
            "track_e": [
                "SUPERSET: Barbell Bicep Curls (4x10) + EZ-Bar Skull Crushers (4x10)",
                "Cable Lateral Raises (4 sets x 15 reps | Capped Delts)",
                "Incline Hammer Curls (3 sets x 12 reps)",
                "Tricep Rope Pushdowns (3 sets x 12-15 reps)",
                "Hanging Knee Raises with Twist (4 sets x 15 reps | Lower Abs)"
            ],
            "recovery": [
                "ITADORI ATHLETIC FLOW: Deep Hip Flexor & Glute Opening (20 min)",
                "Full-Body Hamstring, T-Spine, & Ankle Mobility Session"
            ]
        },
        "train-like": {
            "track_a": [ # Day 0 - Monday
                "BLACK FLASH POWER: Power Cleans or Trap Bar Jump Shrugs (4x3-5)",
                "Med Ball Rotational Wall Slams (4 sets x 6 reps per side)",
                "Landmine Punch Presses (4 sets x 6 reps per arm | Punching Drive)",
                "Weighted Pull-Ups (4 sets x 5 reps | Recoil Absorbing)",
                "Pallof Press Hold (3 sets x 30s per side | Anti-Rotation)"
            ],
            "track_b": [ # Day 1 - Tuesday
                "SPEED & LEAPING: Max Effort 30m Sprints (5-6 rounds | 2 min rest)",
                "Depth Jumps to Vertical Jump (4 sets x 4 reps | Explosive)",
                "Broad Jumps for Distance (3 sets x 5 max-distance jumps)",
                "Single-Leg Box Jumps (3 sets x 5 reps per leg | Unilateral)",
                "Med Ball Overhead Backward Throws (4 sets x 5 reps)"
            ],
            "track_c": [ # Day 2 - Wednesday
                "MARTIAL FLOW: Shadowboxing & Level Change Footwork (15 min)",
                "Heavy Bag Striking Intervals (5 rounds x 3 min | Combos)",
                "Flying / Clinch Knee Strikes on Bag (4 sets x 10 reps per leg)",
                "Head Movement & Slip-Bag Reflex Drills (10 min)"
            ],
            "track_d": [ # Day 3 - Thursday (REST DAY RESTORATION)
                "ITADORI ATHLETIC MOBILITY: Deep Hip & Ankle Flow (20-30 min)",
                "Thoracic Spine, Hamstrings, & Hip Flexor Opening Protocol"
            ],
            "track_e": [ # Day 4 - Friday 
                "JOINT ARMOR: Barbell Front Squats (4 sets x 5 reps | Quad Power)",
                "Explosive Bulgarian Split Squats (3 sets x 6 reps per leg)",
                "Romanian Deadlifts - RDLs (4 sets x 8 reps | Posterior Chain)",
                "Heavy Farmer's Walks (4 rounds x 30m | Grip & Stability)",
                "Tibialis & Calf Raises (3 sets x 15 reps | Knee Bulletproofing)"
            ],
            "track_f": [ # Day 5 - Saturday
                "CURSE ENERGY CIRCUIT: 4 Rounds Fast (90s Rest between rounds)",
                "10 Kettlebell Cleans to Press + 15 Plyo Clapping Push-Ups",
                "10 Heavy Med Ball Slams + 12 Box Jumps + 100m Sprint"
            ],
            "recovery": [ # Day 6 - Sunday
                "Full Recovery System Rest Arc & CNS Reset",
                "Deep Muscle Tissue Decompression Flow"
            ]
        } 
    },
    "maki": {
        "physique": {
            "track_a": [
                "CAPPED DELTS & UPPER FRAME: Standing Dumbbell Shoulder Press (4 sets x 8-10 reps)",
                "Wide-Grip Lat Pulldowns or Assisted Pull-Ups (4 sets x 8-12 reps | Flare Lats)",
                "Dumbbell Lateral Raises (4 sets x 12-15 reps | Strict Control)",
                "Incline Dumbbell Press (3 sets x 10-12 reps | Upper Chest Fill)",
                "Cable Pec Flyes (3 sets x 12-15 reps)"
            ],
            "track_b": [
                "QUAD SWEEP & ATHLETIC LEGS: Barbell Back Squats or Goblet Squats (4 sets x 8-10 reps)",
                "Leg Press - Low Stance (3 sets x 10-12 reps | Quad Focus)",
                "Walking Dumbbell Lunges (3 sets x 12 steps per leg)",
                "Standing Calf Raises (4 sets x 15-20 reps | 1s Top Hold)",
                "Hanging Knee Raises (4 sets x 15 reps)"
            ],
            "track_c": [
                "BEAST CORE & SERRATUS: High-to-Low Cable Woodchoppers (3 sets x 15 per side)",
                "Ab Wheel Rollouts (3 sets x 10-12 reps | Deep Bracing)",
                "SUPERSET: DB Hammer Curls (3x12) + Tricep Rope Pushdowns (3x12-15)",
                "Plank with Knee-to-Elbow Drives (3 sets x 45 seconds)",
                "Reverse Wrist Curls (3 sets x 15 reps | Forearm Definition)"
            ],
            "track_d": [
                "3D POSTERIOR BACK & REAR DELTS: Chest-Supported T-Bar Rows (4 sets x 8-10 reps)",
                "Neutral Grip Cable Rows (3 sets x 10-12 reps)",
                "Face Pulls (4 sets x 15-20 reps | Rear Delt & Upper Back Posture)",
                "Cable Lateral Raises (4 sets x 15 reps per arm | Constant Tension)",
                "Incline Dumbbell Curls (3 sets x 12 reps)"
            ],
            "track_e": [
                "POSTERIOR CHAIN & GLUTE HAM: Romanian Deadlifts - RDLs (4 sets x 8-10 reps)",
                "Bulgarian Split Squats (3 sets x 10 reps per leg)",
                "Lying Leg Curls (3 sets x 12-15 reps)",
                "Decline Bench Crunches (3 sets x 15-20 reps)",
                "Side Planks (3 sets x 45 seconds per side)"
            ],
            "recovery": [
                "AWAKENED RESTORATION: Deep Fascial Release & Hip Mobility Arc (20 min)",
                "Thoracic Opening & Shoulder Girdle Decompression",
                "Diaphragmatic Breathing Rhythm Cycle"
            ]
        },
    
        "train-like": {
            "track_a": [
                "ROTATIONAL TORQUE & WEAPON SWINGING: Trap Bar Deadlifts (4 sets x 3-5 reps | Raw Power)",
                "Med Ball Rotational Wall Slams (4 sets x 6 reps per side | Core Torque)",
                "Strict Weighted Pull-Ups (4 sets x 5-6 reps | Heavy Lat Control)",
                "Landmine Rotational Press (3 sets x 8 reps per side | Core Power Transfer)",
                "Pallof Press (3 sets x 12 reps per side | Anti-Rotational Stability)"
            ],
            "track_b": [
                "HIGH-ALTITUDE AGILITY & FOOTWORK: Pro Agility Shuttle 5-10-5 (5 rounds | Plant & Turn)",
                "Depth Jumps to Vertical Jump (4 sets x 4 reps | Explosive Leaping)",
                "Single-Leg Box Jumps (3 sets x 5 reps per leg)",
                "40-Meter Max Sprints (5 rounds | Full Neural Velocity)",
                "Tibialis Raises & Calf Explosions (3 sets x 15 reps | Ankle Bulletproofing)"
            ],
            "track_c": [
                "POLEARM SKILL & REFLEXES: Steel Club or Macebell 360s & Halos (4 sets x 10 per side)",
                "Bo Staff / Heavy Dowel Slash Drills (20 minutes | High-Speed Cuts & Parries)",
                "Towel Dead-Hangs (3 sets x Max Time | Leverage Grip Endurance)",
                "Tennis Ball Reaction & Parry Drills (10 minutes | Spatial Awareness)"
            ],
            "track_d": [
                "UNILATERAL EXPLOSIVENESS & HEAVY CARRIES: Barbell Front Squats (4 sets x 5 reps)",
                "Bulgarian Split Squats - Explosive Drive (3 sets x 6 reps per leg)",
                "Heavy Zercher Carries (3 rounds x 30 meters | Combat Load Chassis)",
                "Farmer's Walks with Fat Grips (4 rounds x 30 meters)",
                "Hanging Leg Raises with a Twist (3 sets x 12 reps)"
            ],
            "track_e": [
                "CURSED TOOL BATTLE CONDITIONING: CIRCUIT (4 Rounds | 90s Rest Between)",
                "10 Kettlebell Cleans to Overhead Press + 12 Clapping Push-Ups",
                "10 Sandbag Ground-to-Overhead Slams + 20m Bear Crawl Sprint",
                "CIRCUIT FINISHER: 100m Full-Out Sprint"
            ],
            "recovery": [
                "AWAKENED RESTORATION: Deep Full-Body Mobility Flow (20-30 min)",
                "Hip Flexor, Hamstring & Thoracic Spine Opening",
                "Diaphragmatic Breathing Rhythm Cycle"
            ]
        } 
    },
    "tanjiro": {
        "physique": {
            "track_a": [
                "Deadlifts (3 sets x 5 reps | Raw Power)",
                "Weighted Pull-Ups (4 sets x 6-8 reps)",
                "Towel Pull-Ups (3 sets x AMRAP | Grip Focus)",
                "Behind-Back Barbell Wrist Curls (4 sets x 15 reps)",
                "Plate Pinches (3 sets x Max Time Hold)"
            ],
            "track_b": [
                "Barbell Front or Goblet Squats (4 sets x 10-12 reps)",
                "Walking Lunges (3 sets x 20 steps total)",
                "Standing Calf Raises (5 sets x 20-25 reps | 2s Hold)",
                "Jump Squats (3 sets x 15 reps | Explosive Leg Power)"
            ],
            "track_c": [
                "Weighted Push-Ups (4 sets x 10-12 reps)",
                "Overhead Dumbbell Press (3 sets x 8-10 reps)",
                "Dip Station Dips (3 sets x 10-12 reps)",
                "Hanging Leg Raises (4 sets x 12-15 reps | Controlled)",
                "Ab Wheel Rollouts (3 sets x 10 reps)"
            ],
            "track_d": [
                "SHRED CIRCUIT: 4 Rounds (Rest 60s between rounds)",
                "Pull-Ups (10 reps) + Clapping Push-Ups (12 reps)",
                "Fast Bodyweight Squats (20 reps) + Knee Tucks (15 reps)",
                "Burpees Finisher (10 reps)"
            ],
            "track_e": [
                "CHARCOAL CARRIER: Heavy Farmer's Walks (4 rounds x 50m)",
                "Zercher Carries - Sandbag or Barbell (3 rounds x 30m)",
                "Weighted Russian Twists (3 sets x 20 reps per side)",
                "Plank with Protraction (3 sets x 60s Hold | Serratus Focus)"
            ],
            "recovery": [
                "Deep Lower Body Stretching (Hamstrings, Hip Flexors, Calves)",
                "Thoracic Spine & Shoulder Mobility Flow (20 min)",
                "Active Recovery Walk & Breathwork Station"
            ]
        }, 
        "train-like": {
            "track_a": [
                "TOTAL CONCENTRATION: Box Breathing Warm-Up (5 min)",
                "Hindu Push-Ups (4 sets x 15-20 reps | Fluid Spine Power)",
                "Dead-stop Pull-Ups (4 sets x 8-12 reps | Full Extension)",
                "Parallel Bar Dips (3 sets x 15 reps)",
                "Hollow Body Holds (4 sets x 45s | Midsection Rigidity)"
            ],
            "track_b": [
                "MOUNTAIN AGILITY: Footwork Drills (15 min Non-Stop)",
                "Suicide Sprints - 30yd Shuttle (5 rounds | Low Center)",
                "Single-Leg Balance Ball Toss (3 sets x 1 min per leg)",
                "Lateral Bounds / Skater Hops (4 sets x 20 total reps)"
            ],
            "track_c": [
                "CONSTANT STAMINA: Incline Run or Stair Climb (45-60 min)",
                "THE RULE: Strict Nasal-Only Breathing (Build CO2 Tolerance)"
            ],
            "track_d": [
                "HINDU SQUATS: Rhythmic Bodyweight (4 sets x 30-40 reps)",
                "Jump Squats / Power Jumps (3 sets x 15 reps | Explosive Hip)",
                "Walking Lunges (4 sets x 24 steps total | Endurance)",
                "Towel Dead-Hangs (3 sets x Max Time | Sword Retention Grip)"
            ],
            "track_e": [
                "WEAPON FLOW: Overhead Slashes (200 reps | 4 sets of 50)",
                "WEAPON FLOW: Diagonal Slashes (200 reps | Core Rotational)",
                "Reflex Ball Headband Kit Training (10-15 min Continuous)"
            ],
            "track_f": [
                "FINAL SELECTION CIRCUIT: 4-5 Rounds (90s Rest between rounds)",
                "400m Run + 15 Burpees + 20 Mountain Climbers",
                "15 Push-Ups + 15 Jump Squats"
            ],
            "recovery": [
                "Diaphragmatic Breathing Meditation & Belly Control (10 min)",
                "Full-Body Flexibility Flow - T-Spine, Hips, Hamstrings (30 min)"
            ]
        } 
    },
    "tengen": {
        "physique": {
            "track_a": [
                "FLASHY CHEST DENSITY: Incline Dumbbell Press (4 sets x 8-10 reps)",
                "Flat Barbell Bench Press (3 sets x 8-12 reps)",
                "Chest-Supported T-Bar Row (3 sets x 10-12 reps)",
                "SUPERSET: DB Hammer Curls + Overhead Ext (4 sets x 10/12 reps)",
                "Cable Bicep Curls (3 sets x 12-15 reps | Last set Drop-Set)"
            ],
            "track_b": [
                "GOD OF FESTIVITIES DELTS: Seated Dumbbell Shoulder Press (4 sets x 8-10 reps)",
                "Incline Smith Machine Press (3 sets x 10-12 reps)",
                "Dumbbell Lateral Raises (4 sets x 12-15 reps | Strict Form)",
                "Cable Pec Flyes (3 sets x 12-15 reps | Deep Stretch)",
                "Tricep Rope Pushdowns (4 sets x 12-15 reps | 1s Hold)"
            ],
            "track_c": [
                "SOUND HASHIRA GUNS: Barbell Bicep Curls (4 sets x 8-10 reps)",
                "EZ-Bar Skull Crushers (4 sets x 10-12 reps)",
                "SUPERSET: Cable Lat Raises + Behind-Back Wrist Curls (4 sets x 15/20 reps)",
                "Dumbbell Incline Hammer Curls (3 sets x 12 reps)",
                "Tricep Overhead Cable Extensions (3 sets x 12-15 reps)"
            ],
            "track_d": [
                "WIDE LATS & BACK THICKNESS: Heavy Weighted Pull-Ups (4 sets x 6-8 reps)",
                "Neutral Grip Lat Pulldown (3 sets x 10-12 reps | Squeeze Lats)",
                "Barbell Bent-Over Rows (4 sets x 8-10 reps)",
                "Dumbbell Shrugs (4 sets x 12-15 reps | Squeeze Top)",
                "Face Pulls (3 sets x 15-20 reps | Rear Delts & Traps)"
            ],
            "track_e": [
                "EXPLOSIVE SHINOBI LEGS: Barbell Back Squats or Hack Squats (4 sets x 8-10 reps)",
                "Romanian Deadlifts - RDLs (3 sets x 10 reps | Posterior Chain)",
                "Dumbbell Walking Lunges (3 sets x 12 steps per leg)",
                "Standing Calf Raises (4 sets x 15 reps)",
                "Hanging Leg Raises (4 sets x 12-15 reps | Core Bracing)"
            ],
            "recovery": [
                "FLASHY RESTORATION: Deep Full-Body Muscle Stretching & Joint Decompression (20 min)",
                "Mobility Arc Recovery Drill",
                "Diaphragmatic Breathing Rhythm Cycle"
            ],
        },
        "train-like": {
            "track_a": [
                "FLASHY AGILITY & SPEED: Power Cleans (4 sets x 3-5 reps | 2-3 min rest)",
                "Med Ball Rotational Slams (4 sets x 8 reps per side)",
                "Landmine Press & Pivot (3 sets x 8 reps per side)",
                "Weighted Pull-Ups (4 sets x 6 reps | Heavy Pulling)",
                "Pallof Press (3 sets x 12 reps per side | Core Stability)"
            ],
            "track_b": [
                "EXPLOSIVE SHINOBI POWER: Front Squats (4 sets x 5 reps | High Core Demand)",
                "Heavy Farmer's Walks (4 rounds x 40 meters | Grip Focus)",
                "Kettlebell Swings (3 sets x 15 reps | Posterior Snap)",
                "Z Press - Seated on Floor (3 sets x 8 reps | Pure Shoulders)",
                "Hanging Leg Raises with a Twist (3 sets x 12 reps)"
            ],
            "track_c": [
                "SHINOBI SPEED DRILLS: 40m Max-Effort Sprints (6-8 rounds)",
                "Depth Jumps into Broad Jump (4 sets x 5 reps | Explosive)",
                "Lateral Box Jumps (3 sets x 8 reps per side)",
                "Single-Leg Bounds (3 sets x 15 yards per leg)",
                "Med Ball Overhead Backward Throws (4 sets x 5 reps)"
            ],
            "track_d": [
                "RESONANCE COMBAT CIRCUIT: Kettlebell Swings (4 sets x 15 reps)",
                "Band-Resisted Sprints (4 sets x 15 meters)",
                "Zercher Squat Explosions (4 sets x 6 reps)",
                "Overhead Slam Ball (4 sets x 10 reps)",
                "Ab Wheel Rollouts (3 sets x 10 reps)"
            ],
            "track_e": [
                "MAXIMUM VELOCITY & STRENGTH: Depth Jumps to Sprint (4 sets x 4 reps)",
                "Push Press (4 sets x 5 reps)",
                "Behind-Back Wrist Curls (4 sets x 20 reps | Explosive Grip)",
                "Decline Crunches with Twist (3 sets x 15 reps)"
            ],
            "recovery": [
                "Light Yoga Flow & Joint Decompression (20-30 min)",
                "Deep Shinobi Stretching (Hamstrings, Hip Flexors, Calves)",
                "Tactical Stance Work & Flow Recovery Drill"
            ]
        }
    },
    "inosuke": {
        "physique": {
            "track_a": [
                "Incline Dumbbell Bench Press (4 sets x 8-10 reps | 2 min rest)",
                "Flat Barbell Bench Press (3 sets x 8-12 reps)",
                "Standing Overhead Barbell Press - OHP (3 sets x 8 reps)",
                "High-to-Low Cable Pec Flyes (4 sets x 12-15 reps | Sharp Pec Line)",
                "Dumbbell Lateral Raises (4 sets x 15 reps | Pump Focus)"
            ],
            "track_b": [
                "Heavy Barbell Shrugs (4 sets x 10-12 reps | 1s Trap Hold)",
                "Overhand Barbell Rows (4 sets x 8-10 reps)",
                "Chest-Supported Dumbbell Rows (3 sets x 12 reps | Deep Squeeze)",
                "Neutral Grip Lat Pulldown (3 sets x 10-12 reps)",
                "Face Pulls (4 sets x 15-20 reps | Rear Delt Health)"
            ],
            "track_c": [
                "BEAST MIDSECTION: Weighted Russian Twists (4 sets x 20 reps per side)",
                "Hanging Leg Raises (4 sets x 12-15 reps | Controlled)",
                "Ab Wheel Rollouts or Planks (3 sets x Max Effort)",
                "SUPERSET: Barbell Bicep Curls (4x10) + Cable Tricep Extensions (4x12)",
                "Hammer Curls (3 sets x 12 reps | Thick Forearms)"
            ],
            "track_d": [
                "Weighted Dips (4 sets x 8-10 reps | Lower Pec Focus)",
                "Dumbbell Incline Flyes (3 sets x 12 reps)",
                "Seated Dumbbell Shoulder Press (3 sets x 10 reps)",
                "Cable Lateral Raises (4 sets x 15 reps | Constant Tension)",
                "Push-Ups Finisher (3 sets x AMRAP | Maximum Flush)"
            ],
            "track_e": [
                "Wide-Grip Pull-Ups (4 sets x 8-12 reps | Back Width)",
                "Single-Arm Dumbbell Row (3 sets x 10 reps per arm)",
                "Dumbbell Shrugs with Forward Lean (3 sets x 15 reps)",
                "Reverse Dumbbell Flyes (4 sets x 15 reps | Rear Delts)",
                "Incline Dumbbell Curls (3 sets x 12 reps)"
            ],
            "track_f": [
                "DYNAMIC OBLIQUES: Hanging Knee Raises with Side Twist (4x12 per side)",
                "Cable Woodchoppers (3 sets x 15 reps per side)",
                "Behind-the-Back Wrist Curls (4 sets x 15-20 reps | Vascular Forearms)",
                "Standing Calf Raises (5 sets x 20 reps | Slow Tempo)"
            ],
            "recovery": [
                "INOSUKE FLEXIBILITY: Deep Static Stretching Flow (20-30 min)",
                "Spine Decompression, Hip Openers, & Shoulder Mobility Flow"
            ]
        }, 
        
        "train-like": {
            "track_a": [
                "PRIMAL LOCOMOTION: Bear Crawls (4 rounds x 30m | Low Hips)",
                "Crab Walks (3 rounds x 20m | Shoulder & Hip Focus)",
                "Frogger Hops - Lateral & Forward (3 sets x 15 reps)",
                "Directional Reactive Sprints (6 rounds x 20m | Instantly Adjust)"
            ],
            "track_b": [
                "HYPER-MOBILITY: Bridge Wall Walks (3 sets x 4-6 reps)",
                "Deep Cossack Squats (3 sets x 10 reps per side | Deep Sink)",
                "Skin-the-Cat on Gymnastic Rings (3 sets x 5 reps | Shoulder Mobility)",
                "Active Floor Spine Decompression & Twists (10 min Continuous)"
            ],
            "track_c": [
                "BEAST STRIKING: Med Ball Rotational Throws (4 sets x 8 reps per side)",
                "Landmine Rainbows / Twists (3 sets x 10 reps total | Core Torque)",
                "Kettlebell Windmills (3 sets x 5 reps per side | Deep Obliques)",
                "Sledgehammer Tire Slams or Mace Swings (4 sets x 1 min Continuous)"
            ],
            "track_d": [
                "MULTI-PLANAR STRENGTH: Sandbag Cleans & Throws (4 sets x 6 reps)",
                "Heavy Farmer's Walks with Fat Grips (4 rounds x 40m | Wild Grip)",
                "Alternating Commando Grip Pull-Ups (4 sets x AMRAP)",
                "Zercher Squats - Barbell or Object (3 sets x 8 reps | Core Bracing)"
            ],
            "track_e": [
                "SPATIAL PERCEPTION: Low-Stance Shadow Sparring (20 min Dual Flow)",
                "Tennis Ball Blind-Drop Drill (10 min Auditory Perception Focus)",
                "Sprawl Drills to Low Athletic Stance (3 sets x 1 min)"
            ],
            "track_f": [
                "MOUNT FUJIKASANE CIRCUIT: 4 Brutal Rounds (2 min Rest between rounds)",
                "20m Fast Bear Crawl + 10 Sandbag Ground-to-Overhead",
                "15 Bodyweight Jump Squats + 50m Full Out Sprint"
            ],
            "recovery": [
                "Passive Stretching Flow - Long 2 min Holds (30 min)",
                "Deep Oblique, Lat, & Forearm Tissue Recovery Foam Roll"
            ]
        } 
    },
    "deku": {
        "physique": {
            "track_a": [
                "CAPPED DELTS & FULL CHEST: Incline Dumbbell Bench Press (4 sets x 8-10 reps)",
                "Flat Barbell Bench Press (3 sets x 8-10 reps)",
                "Standing Dumbbell Overhead Press (3 sets x 8-10 reps | Mass Focus)",
                "Dumbbell Lateral Raises (4 sets x 12-15 reps | Strict Form)",
                "Dips - Weighted or Bodyweight (3 sets x 10-12 reps | Lower Chest Separation)"
            ],
            "track_b": [
                "THICK LATS & FOREARM DENSITY: Weighted Pull-Ups (4 sets x 6-8 reps | Drive Elbows Down)",
                "Barbell Bent-Over Rows (3 sets x 8-10 reps | Mid-Back Mass)",
                "Neutral Grip Lat Pulldown (3 sets x 10-12 reps)",
                "Behind-the-Back Barbell Wrist Curls (4 sets x 15-20 reps | Forearm Density)",
                "Reverse Barbell Curls (3 sets x 12-15 reps | Brachioradialis)"
            ],
            "track_c": [
                "SHOOT STYLE QUADS & CALVES: Barbell Back Squats (4 sets x 8-10 reps | Deep ROM)",
                "Leg Press - Low & Narrow Stance (3 sets x 10-12 reps | Quad Focus)",
                "Walking Dumbbell Lunges (3 sets x 12 steps per leg)",
                "Standing Calf Raises (5 sets x 15-20 reps | 1s Top Hold)",
                "Hanging Leg Raises (4 sets x 12-15 reps)"
            ],
            "track_d": [
                "ARM DENSITY & CORE DETAIL: SUPERSET: Barbell Bicep Curls (4x10) + Skull Crushers (4x10)",
                "Cable Lateral Raises (4 sets x 15 reps)",
                "Incline Dumbbell Hammer Curls (3 sets x 12 reps | Arm Width)",
                "Tricep Overhead Cable Extension (3 sets x 12-15 reps)",
                "High-to-Low Cable Woodchoppers (3 sets x 15 per side | Serratus Detail)",
                "Ab Wheel Rollouts (3 sets x 10-12 reps)"
            ],
            "track_e": [
                "POSTERIOR CHAIN & ETCHED ABS: Romanian Deadlifts - RDLs (4 sets x 8-10 reps)",
                "Bulgarian Split Squats (3 sets x 10 reps per leg)",
                "Lying Leg Curls (3 sets x 12-15 reps)",
                "Weighted Decline Bench Crunches (4 sets x 15 reps)",
                "Plank Holds (3 sets x 60 seconds)"
            ],
            "recovery": [
                "ONE FOR ALL RESTORATION: Deep Fascial Mobility Arc & Lower Limb Decompression (20 min)",
                "Thoracic & Shoulder Girdle Opening",
                "Diaphragmatic Breathing Rhythm Cycle"
            ]
        }, 
    
        "train-like": {
            "track_a": [
                "DAGOBAH BEACH HEAVY LABOR: Zercher Squats (4 sets x 6 reps | Core & Upper Back Load)",
                "Sandbag / Med Ball Ground-to-Overhead (4 sets x 8 reps | Grounded Drive)",
                "Heavy Farmer's Walks (4 rounds x 40 meters | Unyielding Grip)",
                "Bear Hug Sandbag Carries (3 rounds x 50 meters | Thoracic Endurance)",
                "Sled Pushes or Tire Flips (4 sets x 30 meters | Pure Leg Drive)"
            ],
            "track_b": [
                "SHOOT STYLE KINETIC PLYOS: Depth Jumps to Max Vertical (4 sets x 4 reps | Impact Absorption)",
                "Single-Leg Distance Bounds (3 sets x 20 yards | Landing Stability)",
                "Med Ball Rotational Wall Slams (4 sets x 6 reps per side | Hip Torque)",
                "30-Meter Max-Effort Sprints (5 rounds | Full Neural Speed)",
                "Tibialis & Calf Explosions (3 sets x 15 reps | Ankle Bulletproofing)"
            ],
            "track_c": [
                "UPPER BODY RECOIL ARMOR: Power Cleans (4 sets x 3-5 reps | Explosive Extension)",
                "Strict Weighted Pull-Ups (4 sets x 5 reps | Lat Armor)",
                "Overhead KB/DB Push Press (4 sets x 6 reps | Kinetic Chain Drive)",
                "Towel Dead-Hangs (3 sets x Max Time | Grip Endurance)",
                "Pallof Press with Rotation (3 sets x 10 reps per side)"
            ],
            "track_d": [
                "UNILATERAL EXPLOSIVENESS & BULLETPROOFING: Barbell Front Squats (4 sets x 5 reps)",
                "Explosive Bulgarian Split Squats (3 sets x 5 reps per leg | Floor Drive)",
                "Nordic Hamstring Curls or Heavy RDLs (3 sets x 8 reps | Hamstring Armor)",
                "Landmine Press & Pivot (3 sets x 8 reps per arm | Punch Translation)",
                "Hanging Leg Raises with a Twist (3 sets x 12 reps)"
            ],
            "track_e": [
                "OFA THRESHOLD CIRCUIT: COMPLEX (4 Rounds | 90-120s Rest Between)",
                "400-Meter Fast Run + 15 Burpee Box Jump-Overs",
                "10 Heavy Sandbag Slams + 20m Bear Crawl Sprint",
                "CIRCUIT FINISHER: Full Neural Recovery Cycle"
            ],
            "recovery": [
                "ONE FOR ALL RESTORATION: Diaphragmatic Breathing & Mobility Flow (20-30 min)",
                "Hip Flexor, Hamstring & Ankle Decompression",
                "Shoulder Girdle Opening & Recovery Rhythm"
            ]
        } 
    },
    "bakugo": {
        "physique": {
            "track_a": [
                "3D DELTOIDS & LAT FLARE: Seated Dumbbell Shoulder Press (4 sets x 8-10 reps)",
                "Weighted Wide-Grip Pull-Ups (4 sets x 6-8 reps | Flare Lats)",
                "Dumbbell Lateral Raises (5 sets x 12-15 reps | Strict Control)",
                "Behind-the-Back Cable Lateral Raises (3 sets x 15 per side | Continuous Tension)",
                "Incline Dumbbell Flyes (3 sets x 12 reps | Upper Chest Stretch)"
            ],
            "track_b": [
                "ARMOR PLATE PECS & TRICEPS: Incline Smith Machine Bench Press (4 sets x 8-10 reps)",
                "Flat Dumbbell Bench Press (3 sets x 8-10 reps)",
                "High-to-Low Cable Pec Flyes (4 sets x 12-15 reps | Lower Chest Etching)",
                "Weighted Dips (3 sets x 8-10 reps | Tricep & Chest Density)",
                "Overhead Rope Tricep Extensions (4 sets x 12-15 reps | Long Head Focus)"
            ],
            "track_c": [
                "EXPLOSION RECOIL TRAPS & BACK: Barbell Shrugs (4 sets x 10-12 reps | 2s Top Hold)",
                "Overhand Barbell Bent-Over Rows (4 sets x 8-10 reps)",
                "Chest-Supported T-Bar Rows (3 sets x 10-12 reps | Mid-Back Squeeze)",
                "Reverse Pec Deck (4 sets x 15 reps | 3D Rear Delts)",
                "Face Pulls (3 sets x 15-20 reps)"
            ],
            "track_d": [
                "FOREARM DENSITY & SERRATUS: SUPERSET: Barbell Bicep Curls (4x10) + Skull Crushers (4x10)",
                "Behind-the-Back Barbell Wrist Curls (4 sets x 15-20 reps | Forearm Mass)",
                "Incline Dumbbell Hammer Curls (3 sets x 12 reps | Brachialis Focus)",
                "High-to-Low Cable Woodchoppers (3 sets x 15 per side | Serratus Detail)",
                "Ab Wheel Rollouts (3 sets x 10-12 reps)"
            ],
            "track_e": [
                "ATHLETIC BASE & OBLIQUE DETAIL: Barbell Back Squats or Hack Squats (4 sets x 8-10 reps)",
                "Romanian Deadlifts - RDLs (3 sets x 10 reps | Hamstring & Glute Sweep)",
                "Walking Dumbbell Lunges (3 sets x 12 steps per leg)",
                "Standing Calf Raises (4 sets x 15-20 reps)",
                "Hanging Knee Raises with Side Twist (4 sets x 15 reps | Oblique Carve)"
            ],
            "recovery": [
                "EXPLOSIVE RESTORATION: Upper Body Decompression & Shoulder Girdle Opening (20 min)",
                "Thoracic Spine & Wrist Flexor Mobility Arc",
                "Diaphragmatic Breathing Rhythm Cycle"
            ]
        }, 
    
        "train-like": {
            "track_a": [
                "BALLISTIC POWER & RECOIL: Med Ball Chest Pass Slams (4 sets x 6 reps | Catch & Recoil)",
                "Barbell Push Press (4 sets x 5 reps | Lower-to-Upper Kinetic Drive)",
                "Speed Bench Press - Dynamic Effort (4 sets x 3 reps @ 50-60% 1RM)",
                "Plyometric / Clapping Push-Ups (3 sets x 6-8 reps | Eccentric Absorption)",
                "Heavy KB Overhead Carries (3 rounds x 30 meters | Shoulder Armor)"
            ],
            "track_b": [
                "HOWITZER AGILITY & REDIRECTION: Pro Agility Shuttle 5-10-5 (5 rounds | Hard Plant)",
                "Depth Jumps into Broad Jump (4 sets x 4 reps | Immediate Explode)",
                "Lateral Bounds / Skater Hops (3 sets x 8 reps per side)",
                "30-Meter Max-Effort Sprints (5 rounds | Full Neural Speed)",
                "Tibialis & Calf Raises (3 sets x 15 reps | Ankle Bulletproofing)"
            ],
            "track_c": [
                "HOWITZER ROTATIONAL TORQUE: Heavy Med Ball Rotational Wall Slams (4 sets x 6 per side)",
                "Landmine Rotational Twists / Rainbows (3 sets x 8 reps per side | Core Bracing)",
                "Wrist Roller - Flexion & Extension (4 sets x Up/Down | Recoil Armor)",
                "Heavy Mace / Steel Club 360s (3 sets x 10 reps per side | Shoulder Leverage)",
                "Pallof Press (3 sets x 12 reps per side)"
            ],
            "track_d": [
                "LOWER BODY PLYOS & SHOCK ABSORPTION: Power Cleans or Jump Shrugs (4 sets x 3-5 reps)",
                "Barbell Front Squats (4 sets x 5 reps | Quad Drive)",
                "Explosive Single-Leg Box Jumps (3 sets x 4 reps per leg)",
                "Nordic Hamstring Curls or Heavy RDLs (3 sets x 8 reps | Deceleration Shield)",
                "Hanging Leg Raises with a Twist (3 sets x 12 reps)"
            ],
            "track_e": [
                "STUN GRENADE CIRCUIT: COMPLEX (4 Rounds | 90-120s Rest Between)",
                "10 Heavy Med Ball Overhead Slams + 10 DB Thrusters",
                "15 Plyo Push-Ups + 20m Bear Crawl Sprint",
                "CIRCUIT FINISHER: 100m Full-Out Sprint"
            ],
            "recovery": [
                "EXPLOSIVE RESTORATION: Wrist, Shoulder & Thoracic Mobility Flow (20-30 min)",
                "Band Shoulder Dislocates & Wrist Extension/Flexion Arc",
                "Diaphragmatic Breathing Rhythm Cycle"
            ]
        } 
    },
    "all_might": {
        "physique": {
            "track_a": [
                "BARREL CHEST & UPPER PECS: Incline Barbell Bench Press (4 sets x 6-8 reps | Heavy Load)",
                "Flat Dumbbell Bench Press (4 sets x 8-10 reps)",
                "Weighted Dips (3 sets x 8-10 reps | Forward Lean for Pecs)",
                "Incline Dumbbell Flyes (3 sets x 10-12 reps | Deep Stretch)",
                "Low-to-High Cable Pec Flyes (3 sets x 12-15 reps)"
            ],
            "track_b": [
                "WIDE LAT SWEEP & TRAP MASS: Weighted Pull-Ups (4 sets x 6-8 reps)",
                "Barbell Bent-Over Rows (4 sets x 8-10 reps | Mid-Back Thickness)",
                "Wide Grip Lat Pulldowns (3 sets x 10-12 reps)",
                "Barbell Shrugs (4 sets x 8-10 reps | 2s Top Squeeze)",
                "Face Pulls (4 sets x 15 reps)"
            ],
            "track_c": [
                "CANNONBALL DELTS & TRAPS: Standing Barbell Overhead Press (4 sets x 6-8 reps)",
                "Seated Dumbbell Shoulder Press (3 sets x 8-10 reps)",
                "Dumbbell Lateral Raises (5 sets x 12-15 reps | Side Delt Width)",
                "Dumbbell Shrugs - Slight Forward Lean (3 sets x 12-15 reps)",
                "Reverse Pec Deck (4 sets x 12-15 reps | Rear Delt Caps)"
            ],
            "track_d": [
                "HORSESHOE TRICEPS & BICEP PEAKS: SUPERSET: Heavy Barbell Curls (4x8-10) + Skull Crushers (4x8-10)",
                "Incline Dumbbell Curls (3 sets x 10-12 reps)",
                "Overhead Cable Tricep Extensions (3 sets x 10-12 reps)",
                "Hammer Curls (3 sets x 12 reps | Brachialis Focus)",
                "Behind-the-Back Wrist Curls (4 sets x 15 reps | Forearm Mass)"
            ],
            "track_e": [
                "HEAVY LEGS & ARMORED CORE: Barbell Back Squats (4 sets x 6-8 reps | Heavy Load)",
                "Leg Press (3 sets x 10-12 reps)",
                "Romanian Deadlifts - RDLs (3 sets x 8-10 reps | Posterior Chain)",
                "Standing Calf Raises (5 sets x 15-20 reps)",
                "Heavy Weighted Decline Crunches (4 sets x 12-15 reps)",
                "Ab Wheel Rollouts (3 sets x 10-12 reps)"
            ],
            "recovery": [
                "SYMBOL OF PEACE RESTORATION: Full Body Decompression & Thoracic Mobility Arc (20 min)",
                "Pectoral & Shoulder Girdle Opening",
                "Diaphragmatic Breathing Rhythm Cycle"
            ]
        
        },
        "train-like": {
            "track_a": [
                "STRUCTURAL POWER & HEAVY PULLING: Conventional Barbell Deadlifts (4 sets x 3-5 reps | Raw Power)",
                "Power Cleans (4 sets x 3 reps | Explosive Extension)",
                "Weighted Chin-Ups (4 sets x 5 reps | Heavy Upper Back)",
                "Heavy Barbell Shrugs (4 sets x 8 reps | Neck Protection Trap Armor)",
                "Max Load Farmer's Walks (4 rounds x 30 meters | Crushing Grip)"
            ],
            "track_b": [
                "SHOCKWAVE OVERHEAD PRESSING: Standing Barbell Push Press or Log Press (4 sets x 3-5 reps)",
                "Heavy Barbell Bench Press (4 sets x 5 reps | Raw Chest & Tricep Power)",
                "Med Ball Chest Pass Slams (4 sets x 6 reps | Explosive Horizontal Force)",
                "Heavy KB Overhead Carries (3 rounds x 30 meters per arm | Shoulder Armor)",
                "Heavy Weighted Dips (3 sets x 6-8 reps)"
            ],
            "track_c": [
                "TEXAS SMASH UNYIELDING CHASSIS: Heavy Zercher Squats or Carries (4 sets x 5 reps / 30m)",
                "Sandbag Ground-to-Overhead Slams (4 sets x 6 reps | Awkward Load Launch)",
                "Bear-Hug Sandbag Carries (3 rounds x 40 meters | Thoracic Rigidity)",
                "Heavy Sled Pushes or Tire Flips (4 sets x 30 meters | Grounded Leg Drive)"
            ],
            "track_d": [
                "LOWER BODY FORCE & GROUND DRIVE: Heavy Barbell Back Squats (4 sets x 5 reps | Deep ROM)",
                "Trap Bar Jump Shrugs / Jump Squats (3 sets x 5 reps | Triple Extension)",
                "Romanian Deadlifts - RDLs (3 sets x 8 reps | Posterior Chain)",
                "Standing Calf Explosions (4 sets x 12 reps | Ankle Stiffness)",
                "Heavy Ab Wheel Rollouts (3 sets x 10 reps)"
            ],
            "track_e": [
                "CAROLINA SMASH ENGINE: COMPLEX (4 Rounds | 2 min Rest Between)",
                "5 Heavy Barbell Clean & Presses + 10 Heavy Sandbag Slams",
                "15 Box Jumps + 50m Heavy Sled Push or Farmer Walk",
                "CIRCUIT FINISHER: Full Recovery Rhythm Reset"
            ],
            "recovery": [
                "SYMBOL OF PEACE RESTORATION: Deep Thoracic Spine Extension & Hip Mobility (20-30 min)",
                "Pectoral & Shoulder Girdle Mobility Arc",
                "Diaphragmatic Breathing Rhythm Cycle"
            ]
        }
} 
} 


def resolve_character_key(profile_data):
    selected_character = profile_data.get("selectedCharacter", "").lower()
    character_aliases = {
        "yuji": "itadori",
        "itadori": "itadori",
        "toji": "toji",
        "maki": "maki",
        "tanjiro": "tanjiro",
        "tengen": "tengen",
        "inosuke": "inosuke",
        "izuku": "deku",
        "deku": "deku",
        "bakugo": "bakugo",
        "katsuki": "bakugo",
        "all": "all-might",
        "all-might": "all-might",
    }

    first_token = selected_character.split(" ")[0] if selected_character else ""
    return character_aliases.get(first_token, "toji")


STRUCTURAL_REPLACEMENTS = {
    "bench": "Incline Dumbbell Bench Press",
    "press": "Machine Chest Press",
    "pull": "Lat Pulldowns (Adjustable Load)",
    "row": "Chest-Supported Cable Rows",
    "squat": "Leg Presses",
    "deadlift": "Hip Thrusts",
    "lunge": "Step-Ups",
    "jump": "Low-Impact Step-Ups",
    "sled": "Incline Treadmill March",
    "curl": "Cable Hammer Curls",
    "carry": "Suitcase Carries",
    "core": "Dead Bug Core Holds",
}

MUSCLE_FINISHERS = {
    "arms": "Barbell Spider Curls super-setted with Tricep Pushdowns",
    "chest": "Cable Flyes super-setted with Machine Chest Press",
    "legs": "Leg Extensions super-setted with Seated Hamstring Curls",
    "back": "Straight-Arm Pulldowns super-setted with Chest-Supported Rows",
    "shoulders": "Cable Lateral Raises super-setted with Rear Delt Flyes",
}

COMPOUND_KEYWORDS = [
    "squat", "deadlift", "pull-up", "pull-ups", "bench", "press", "row", "clean",
    "sled", "lunge", "carry", "carries", "thruster", "dip", "dips",
]

AXIAL_LOADING_KEYWORDS = [
    "barbell back squat", "front squat", "squat", "deadlift", "power clean",
    "heavy log clean", "rack pull", "overhead press", "sled", "jump", "bound",
]

DYNAMIC_CUE_RULES = [
    (
        ["slam", "slams", "sledgehammer", "battle rope", "rope", "sprint", "burpee", "shuttle", "assault bike"],
        "Attack each rep explosively, then reset your breathing before fatigue turns power into sloppy motion.",
    ),
    (
        ["curl", "curls", "extension", "pushdown", "tricep", "bicep", "forearm"],
        "Lock the elbows in place, squeeze the target muscle hard, and avoid swinging momentum through the rep.",
    ),
    (
        ["carry", "carries", "walk", "farmer", "suitcase", "sandbag", "sled"],
        "Brace the ribs down, keep posture tall, and move with controlled steps so the core—not momentum—owns the load.",
    ),
    (
        ["squat", "squats", "lunge", "lunges", "step-up", "step ups", "split squat", "leg press"],
        "Root your feet into the floor, track knees over toes, and keep tension through the hips on every rep.",
    ),
    (
        ["press", "push-up", "push ups", "push-ups", "dip", "dips", "bench", "thruster"],
        "Stack wrists over elbows, brace before pressing, and drive the weight with a powerful but controlled lockout.",
    ),
    (
        ["row", "rows", "pull-up", "pull-ups", "pulldown", "pull", "face pull"],
        "Lead with the elbows, pull the shoulder blades down and back, and pause briefly at peak contraction.",
    ),
    (
        ["deadlift", "rdl", "romanian", "hinge", "swing", "swings", "clean"],
        "Hinge from the hips, keep the spine locked neutral, and finish with glutes instead of yanking through the low back.",
    ),
    (
        ["plank", "core", "ab wheel", "sit-up", "leg raise", "knee raise", "chop", "twist", "bracing"],
        "Exhale into a hard brace, keep the pelvis controlled, and resist rotation instead of rushing the movement.",
    ),
    (
        ["jump", "jumps", "bound", "bounds", "ladder", "agility", "footwork", "cut", "deceleration"],
        "Land softly, stay springy through the ankles, and prioritize crisp direction changes over reckless speed.",
    ),
    (
        ["mobility", "flow", "breathing", "walk", "easy", "recovery", "reset", "stretching", "openers"],
        "Keep the pace restorative, breathe through the nose, and chase better range of motion without forcing pain.",
    ),
]


def parse_float(value, fallback):
    try:
        return float(value)
    except (TypeError, ValueError):
        return fallback


def parse_int(value, fallback):
    try:
        return int(value)
    except (TypeError, ValueError):
        return fallback


def is_compound_exercise(exercise):
    lower_name = exercise.lower()
    return any(keyword in lower_name for keyword in COMPOUND_KEYWORDS)


def find_structural_replacement(exercise):
    lower_name = exercise.lower()
    for keyword, replacement in STRUCTURAL_REPLACEMENTS.items():
        if keyword in lower_name:
            return replacement
    return "Cable Machine Pattern Replacement"


def replace_heavy_bodyweight_movements(exercises, weight):
    if weight <= 90:
        return list(exercises)

    guarded_exercises = []
    for exercise in exercises:
        lower_name = exercise.lower()
        if "weighted pull-up" in lower_name or "weighted pull-ups" in lower_name:
            guarded_exercises.append("Lat Pulldowns (Adjustable Load)")
        elif "heavy pull-up" in lower_name or "pull-ups" in lower_name:
            guarded_exercises.append("Assisted Banded Pull-Ups")
        else:
            guarded_exercises.append(exercise)
    return guarded_exercises


def extract_preference_phrases(workout_preferences):
    preference_text = workout_preferences.lower()
    exclusions = []
    inclusions = []

    exclusion_patterns = [
        r"\bno\s+([a-z0-9 \-/]+)",
        r"\bremove\s+([a-z0-9 \-/]+)",
        r"\bdon't want\s+([a-z0-9 \-/]+)",
        r"\bwithout\s+([a-z0-9 \-/]+)",
    ]
    inclusion_patterns = [
        r"\binclude\s+([a-z0-9 \-/]+)",
        r"\badd\s+([a-z0-9 \-/]+)",
        r"\bwant\s+([a-z0-9 \-/]+)",
    ]

    for pattern in exclusion_patterns:
        exclusions.extend(match.strip() for match in re.findall(pattern, preference_text))

    for pattern in inclusion_patterns:
        inclusions.extend(match.strip() for match in re.findall(pattern, preference_text))

    return exclusions, inclusions


def phrase_matches_exercise(phrase, exercise):
    phrase_tokens = [token for token in re.split(r"[^a-z0-9]+", phrase.lower()) if len(token) > 2]
    exercise_lower = exercise.lower()
    return bool(phrase_tokens) and any(token in exercise_lower for token in phrase_tokens)


def clean_preferred_exercise_name(phrase):
    cleaned = re.split(r"\b(?:and|but|with|for|please|thanks)\b", phrase, maxsplit=1)[0]
    cleaned = re.sub(r"[^a-z0-9 \-/]", "", cleaned).strip()
    return cleaned.title() if cleaned else ""


def apply_preference_rules(exercises, workout_preferences):
    exclusions, inclusions = extract_preference_phrases(workout_preferences)
    adjusted_exercises = []

    for exercise in exercises:
        if any(phrase_matches_exercise(phrase, exercise) for phrase in exclusions):
            adjusted_exercises.append(find_structural_replacement(exercise))
        else:
            adjusted_exercises.append(exercise)

    for inclusion in inclusions:
        preferred_exercise = clean_preferred_exercise_name(inclusion)
        if not preferred_exercise:
            continue

        replaced = False
        for index, exercise in enumerate(adjusted_exercises):
            if (
                any(keyword in preferred_exercise.lower() for keyword in ["bench", "press", "chest"])
                and any(keyword in exercise.lower() for keyword in ["press", "push", "bench", "fly"])
            ):
                adjusted_exercises[index] = preferred_exercise
                replaced = True
                break
            if (
                any(keyword in preferred_exercise.lower() for keyword in ["row", "pull", "pulldown", "back"])
                and any(keyword in exercise.lower() for keyword in ["row", "pull", "pulldown"])
            ):
                adjusted_exercises[index] = preferred_exercise
                replaced = True
                break
            if (
                any(keyword in preferred_exercise.lower() for keyword in ["squat", "leg", "lunge"])
                and any(keyword in exercise.lower() for keyword in ["squat", "leg", "lunge", "step"])
            ):
                adjusted_exercises[index] = preferred_exercise
                replaced = True
                break

        if not replaced:
            adjusted_exercises.append(preferred_exercise)

    return adjusted_exercises


def find_muscle_focus_finishers(workout_preferences):
    preference_text = workout_preferences.lower()
    finishers = []

    for keyword, finisher in MUSCLE_FINISHERS.items():
        if keyword in preference_text:
            finishers.append(finisher)

    return finishers


def apply_medical_safety(exercise, medical_conditions):
    lower_name = exercise.lower()
    medical_text = medical_conditions.lower()
    injury_keywords = ["knee", "back", "injury", "spine", "acl", "meniscus", "herniated", "slip disc"]

    if not any(keyword in medical_text for keyword in injury_keywords):
        return exercise, False

    if any(keyword in lower_name for keyword in AXIAL_LOADING_KEYWORDS):
        if any(keyword in medical_text for keyword in ["knee", "acl", "meniscus"]):
            return "Leg Presses (Injury Modification Applied)", True
        if any(keyword in medical_text for keyword in ["back", "spine", "herniated", "slip disc", "injury"]):
            return "Box Squats (Injury Modification Applied)", True

    return exercise, False


def get_dynamic_coaching_cue(exercise_name, strategy):
    lower_name = exercise_name.lower()

    for keywords, cue in DYNAMIC_CUE_RULES:
        if any(keyword in lower_name for keyword in keywords):
            return cue

    if strategy == "physique":
        return "Control the eccentric, own the peak contraction, and keep every rep inside clean hypertrophy mechanics."

    return "Move with decisive intent, maintain technical shape under fatigue, and stop before speed breaks form."


def build_routine_items(exercises, strategy, age, weight, height, medical_conditions, workout_preferences):
    calculated_routines = []

    for exercise in exercises:
        safe_exercise, injury_modified = apply_medical_safety(exercise, medical_conditions)

        if strategy == "physique":
            sets = 4 if weight >= 75 else 3
            reps = "8 to 12 reps"
        else:
            sets = 5 if height >= 180 else 4
            reps = "5 explosive reps" if any(keyword in safe_exercise.lower() for keyword in ["deadlift", "clean", "pull"]) else "45 seconds max effort"

        intensity = get_dynamic_coaching_cue(safe_exercise, strategy)

        if age > 40 and is_compound_exercise(safe_exercise):
            sets = 3
            intensity += " Recovery Tip: Volume reduced for structural recovery and joint resilience."

        if injury_modified:
            intensity += " Injury Modification Applied: keep range pain-free and prioritize stable control over load."

        calculated_routines.append({
            "name": safe_exercise,
            "sets": sets,
            "reps": reps,
            "coaching_cue": intensity,
        })

    for finisher in find_muscle_focus_finishers(workout_preferences):
        calculated_routines.append({
            "name": finisher,
            "sets": 3,
            "reps": "12 reps",
            "coaching_cue": f"Preference Finisher: Added to match your requested muscle-group focus. {get_dynamic_coaching_cue(finisher, strategy)}",
        })

    return calculated_routines


def get_available_tracks(character_id, strategy="physique"):
    """Returns all ordered track keys that exist for the given character and mode."""
    char_key = resolve_character_key({"selectedCharacter": character_id})
    raw_strategy = str(strategy or "physique").lower().replace("_", "-")
    mode = "train-like" if "train" in raw_strategy else "physique"
    char_template = CHARACTER_TEMPLATES.get(char_key, CHARACTER_TEMPLATES.get("toji", {}))
    if mode not in char_template:
        mode = "physique" if "physique" in char_template else list(char_template.keys())[0]
    mode_map = char_template.get(mode, {})
    ordered = [tk for tk in TRACK_ORDER if tk in mode_map and mode_map[tk]]
    if not ordered:
        return ["track_a"]
    return ordered


def get_track_for_count(character_id, strategy, completed_workouts_count):
    """Cycles through the character's actual available tracks using completed_workouts_count."""
    available = get_available_tracks(character_id, strategy)
    track_index = max(0, int(completed_workouts_count or 0)) % len(available)
    track_key = available[track_index]
    track_name = TRACK_NAMES.get(track_key, track_key.replace("_", " ").title())
    return track_index, track_key, track_name


def generate_custom_routine(profile_data, completed_workouts_count=None):
    """
    Takes a user profile data dictionary and calculates a personalized,
    biologically scaled, safety-filtered Shonen training program cycling through
    all tracks available for that character and mode.
    """
    char_key = resolve_character_key(profile_data)
    raw_strategy = str(profile_data.get("strategyGoal", "physique")).lower().replace("_", "-")
    if "train" in raw_strategy:
        strategy = "train-like"
    else:
        strategy = "physique" 

    age = parse_int(profile_data.get("age"), 25)
    weight = parse_float(profile_data.get("weight"), 70)
    height = parse_float(profile_data.get("height"), 175)
    medical_conditions = (
        profile_data.get("medical_conditions")
        or profile_data.get("medicalHistory")
        or ""
    )
    workout_preferences = (
        profile_data.get("workout_preferences")
        or profile_data.get("specialPreferences")
        or ""
    )

    if completed_workouts_count is None:
        raw_count = (
            profile_data.get("completed_workouts_count")
            if profile_data.get("completed_workouts_count") is not None
            else (
                profile_data.get("completed_workouts")
                if profile_data.get("completed_workouts") is not None
                else profile_data.get("completedWorkoutsCount")
            )
        )
        completed_workouts_count = parse_int(raw_count, 0)

    track_index, track_key, track_name = get_track_for_count(
        char_key, strategy, completed_workouts_count
    )
    available_tracks = get_available_tracks(char_key, strategy)

    char_template = CHARACTER_TEMPLATES.get(char_key, CHARACTER_TEMPLATES.get("toji", {}))
    if strategy not in char_template:
        strategy = "physique" if "physique" in char_template else list(char_template.keys())[0]
    
    selected_template = char_template[strategy] 
    # Dynamic Focus Directive Extraction (Auto-extracts header before ':')
    raw_exercises = selected_template.get(track_key, selected_template.get("track_a", []))
    first_exercise_str = raw_exercises[0] if raw_exercises else ""
    if ":" in first_exercise_str:
        focus_directive = first_exercise_str.split(":")[0].strip()
    else:
        # Generic fallback that fits any character without breaking the UI
        focus_directive = f"{strategy.replace('-', ' ').upper()} PROTOCOL" 
    exercises = replace_heavy_bodyweight_movements(raw_exercises, weight) 
    exercises = apply_preference_rules(exercises, workout_preferences)

    final_filtered_routines = build_routine_items(
        exercises, strategy, age, weight, height, medical_conditions, workout_preferences
    )
    
    # ⚡ HOOK INTERCEPT: Fetch current ACWR status from progression engine
    from progression import calculate_fatigue_status
    user_id = profile_data.get("user_id") or profile_data.get("id")
    
    if user_id:
        fatigue_data = calculate_fatigue_status(user_id)
        status = fatigue_data.get("status", "OPTIMAL")
        
        # Scale the routine parameters if neural strain is elevated
        if status in ["HIGH_FATIGUE", "DANGER_ZONE"]:
            for ex in final_filtered_routines:
                # Deload target rep numbers dynamically
                if "8 to 12" in ex["reps"]:
                    ex["reps"] = "6 to 8 deload reps"
                elif "12 reps" in ex["reps"]:
                    ex["reps"] = "8 reps"
                elif "5 explosive" in ex["reps"]:
                    ex["reps"] = "3 controlled reps"
                
                # Drop target working sets by 1 to manage training volume
                if ex["sets"] > 2:
                    ex["sets"] -= 1
                    
                # Inject recovery coaching modifiers to the cues
                ex["coaching_cue"] += " [FATIGUE DELOAD ACTIVE: Focus strictly on form over load]"

    if age > 40:
        focus_directive += " | Recovery Tip: reduced compound volume for structural recovery."

    return {
        "character_alignment": char_key.upper(),
        "strategy_paradigm": strategy.upper(),
        "core_focus_directive": focus_directive,
        "daily_track": track_key,
        "track_index": track_index,
        "track_letter": "R" if track_key == "recovery" else track_key.replace("track_", "").upper(),
        "track_name": track_name,
        "available_tracks": available_tracks,
        "completed_workouts_count": completed_workouts_count,
        "assigned_workout_routine": final_filtered_routines,
    } 

if __name__ == "__main__":
    test_user_profile = {
        "selectedUniverse": "jjk",
        "selectedCharacter": "Toji Fushiguro",
        "strategyGoal": "train-like",
        "weight": 82,
        "height": 185,
        "medicalHistory": "I have chronic lower back pain and a mild slip disc issue.",
    }

    result = generate_custom_routine(test_user_profile)
    print(f"--- PROTOCOL INITIALIZATION FOR USER TARGET: {result['character_alignment']} ({result['strategy_paradigm']}) ---")
    print(f"Directive Focus: {result['core_focus_directive']}\n")
    for index, ex in enumerate(result["assigned_workout_routine"], start=1):
        print(f"{index}. {ex['name']} -> {ex['sets']} sets x {ex['reps']}")
        print(f"   Cue: {ex['coaching_cue']}")
