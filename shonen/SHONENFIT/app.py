from dotenv import load_dotenv
load_dotenv() 
from flask import Flask, request, jsonify, session, send_from_directory 
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import hashlib
import os
import re
import logging
from datetime import datetime, timezone, timedelta
from progression import calculate_fatigue_status 
# Import core routine generation engine
from generator import generate_custom_routine, get_available_tracks, get_track_for_count
import db 


def enforce_production_configuration():
    """
    Enforces mandatory security configuration in production environments.
    Production is defined as FLASK_ENV=production or VERCEL=1.
    Fails closed with a clear RuntimeError if any production secret is missing
    or set to an insecure default.
    """
    env = os.environ.get('FLASK_ENV', 'development').lower()
    is_production = (env == 'production') or (os.environ.get('VERCEL') == '1')

    if is_production:
        secret_key = os.environ.get('SECRET_KEY', '').strip()
        if not secret_key or secret_key == 'shonenfit-dev-secret':
            raise RuntimeError(
                "FATAL: SECRET_KEY must be explicitly configured in production environments. "
                "Using default or development secrets is strictly prohibited."
            )
        supabase_url = os.environ.get('SUPABASE_URL', '').strip()
        if not supabase_url:
            raise RuntimeError(
                "FATAL: SUPABASE_URL must be explicitly configured in production environments."
            )

enforce_production_configuration()

def get_allowed_cors_origins():
    """
    Resolves allowed CORS origins.
    Includes local dev origins, Vercel preview/production domains,
    and custom domains configured via ALLOWED_ORIGINS.
    """
    origins = [
        "http://127.0.0.1:5000",
        "http://localhost:5000",
        "http://127.0.0.1:3000",
        "http://localhost:3000",
        re.compile(r"^https:\/\/.*\.vercel\.app$")
    ]
    extra = os.environ.get('ALLOWED_ORIGINS', '').strip()
    if extra:
        for o in extra.split(','):
            o = o.strip()
            if o:
                origins.append(o)
    return origins

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'shonenfit-dev-secret')
CORS(
    app,
    origins=get_allowed_cors_origins(),
    supports_credentials=True,
    allow_headers=["Content-Type", "Authorization", "X-Idempotency-Key", "X-Dev-User"],
    methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
)

DATABASE_FILE = os.environ.get('SQLITE_DATABASE_FILE', 'shonenfit.db')

CHARACTER_DISPLAY_NAMES = {
    'itadori': 'Yuji Itadori',
    'toji': 'Toji Fushiguro',
    'maki': 'Maki Zenin',
    'tanjiro': 'Tanjiro Kamado',
    'tengen': 'Tengen Uzui',
    'inosuke': 'Inosuke Hashibira',
    'deku': 'Izuku Midoriya (Deku)',
    'bakugo': 'Katsuki Bakugo',
    'all-might': 'All Might (Prime)',
}

CHARACTER_UNIVERSE_MAP = {
    'itadori': 'jjk',
    'yuji': 'jjk',
    'toji': 'jjk',
    'maki': 'jjk',
    'tanjiro': 'demon-slayer',
    'tengen': 'demon-slayer',
    'inosuke': 'demon-slayer',
    'deku': 'mha',
    'bakugo': 'mha',
    'all-might': 'mha',
}

UNIVERSE_DISPLAY_NAMES = {
    'jjk': 'Jujutsu Kaisen',
    'demon-slayer': 'Demon Slayer',
    'mha': 'My Hero Academia',
}

CHARACTER_IMAGES = {
    'itadori': 'images/itadori.jpg',
    'toji': 'images/toji.jpg',
    'maki': 'images/maki.jpg',
    'tanjiro': 'images/tanjiro.jpg',
    'tengen': 'images/tengen.jpg',
    'inosuke': 'images/inosuke.jpg',
    'deku': 'images/deku.jpg',
    'bakugo': 'images/bakugo.jpg',
    'all-might': 'images/all-might.jpg',
}

CHARACTER_TEMPLATES_KEYS = list(CHARACTER_DISPLAY_NAMES.keys())

CANONICAL_CHARACTERS = [
    'itadori',
    'toji',
    'maki',
    'tanjiro',
    'tengen',
    'inosuke',
    'deku',
    'bakugo',
    'all-might',
]

CHARACTER_ALIAS_MAP = {
    'all-might': 'all-might',
    'all_might': 'all-might',
    'allmight': 'all-might',
    'all might': 'all-might',
    'all might (prime)': 'all-might',
    'all': 'all-might',
    'might': 'all-might',
    'yuji': 'itadori',
    'itadori': 'itadori',
    'yuji itadori': 'itadori',
    'toji': 'toji',
    'fushiguro': 'toji',
    'toji fushiguro': 'toji',
    'maki': 'maki',
    'zenin': 'maki',
    'maki zenin': 'maki',
    'tanjiro': 'tanjiro',
    'kamado': 'tanjiro',
    'tanjiro kamado': 'tanjiro',
    'tengen': 'tengen',
    'uzui': 'tengen',
    'tengen uzui': 'tengen',
    'inosuke': 'inosuke',
    'hashibira': 'inosuke',
    'inosuke hashibira': 'inosuke',
    'deku': 'deku',
    'izuku': 'deku',
    'midoriya': 'deku',
    'izuku midoriya': 'deku',
    'izuku midoriya (deku)': 'deku',
    'bakugo': 'bakugo',
    'katsuki': 'bakugo',
    'katsuki bakugo': 'bakugo',
}

def normalize_character_id(raw_char: str) -> str:
    if not raw_char:
        return 'toji'
    clean = str(raw_char).lower().strip()
    if clean in CHARACTER_ALIAS_MAP:
        return CHARACTER_ALIAS_MAP[clean]

    # Keyword / token matching for robust matching
    if 'might' in clean:
        return 'all-might'
    if 'yuji' in clean or 'itadori' in clean:
        return 'itadori'
    if 'toji' in clean or 'fushiguro' in clean:
        return 'toji'
    if 'maki' in clean or 'zenin' in clean:
        return 'maki'
    if 'tanjiro' in clean or 'kamado' in clean:
        return 'tanjiro'
    if 'tengen' in clean or 'uzui' in clean:
        return 'tengen'
    if 'inosuke' in clean or 'hashibira' in clean:
        return 'inosuke'
    if 'deku' in clean or 'midoriya' in clean or 'izuku' in clean:
        return 'deku'
    if 'bakugo' in clean or 'katsuki' in clean:
        return 'bakugo'

    # Fallback slug match
    slug = clean.replace(' ', '-').replace('_', '-')
    for k in CANONICAL_CHARACTERS:
        if k in slug:
            return k

    return clean

def normalize_universe_id(raw_uni: str, character_id: str = None) -> str:
    clean = str(raw_uni or '').lower().strip()
    if 'jujutsu' in clean or clean == 'jjk':
        return 'jjk'
    if 'demon' in clean or clean == 'demon-slayer':
        return 'demon-slayer'
    if 'hero' in clean or clean == 'mha':
        return 'mha'
    if character_id:
        canon_c = normalize_character_id(character_id)
        return CHARACTER_UNIVERSE_MAP.get(canon_c, 'jjk')
    return 'jjk'

def normalize_mode_id(raw_mode: str) -> str:
    clean = str(raw_mode or 'train-like').lower().replace('_', '-').strip()
    return 'physique' if 'physique' in clean else 'train-like'

CANONICAL_RANKS = [
    {
        "badge": "G4",
        "tag": "Grade 4",
        "name": "Novice Sorcerer",
        "floor": 0,
        "ceil": 1000,
        "desc": "Foundation arc — joint integrity, breath mechanics, base conditioning. 0 — 1,000 EXP.",
        "exp": "0 — 1,000",
        "drills": "4 sessions",
        "time": "~1w",
        "pct": "20%",
        "w": "20%",
        "special": False,
    },
    {
        "badge": "G3",
        "tag": "Grade 3",
        "name": "Field Sorcerer",
        "floor": 1000,
        "ceil": 2500,
        "desc": "Hypertrophy chains, maximal intent sets, cursed-grip protocols. 1,000 — 2,500 EXP.",
        "exp": "1,000 — 2,500",
        "drills": "6 sessions",
        "time": "~2w",
        "pct": "40%",
        "w": "40%",
        "special": False,
    },
    {
        "badge": "G2",
        "tag": "Grade 2",
        "name": "Second-Grade Sorcerer",
        "floor": 2500,
        "ceil": 5000,
        "desc": "Heavy compound loading, weaponized conditioning, rotational power. 2,500 — 5,000 EXP.",
        "exp": "2,500 — 5,000",
        "drills": "10 sessions",
        "time": "~3w",
        "pct": "60%",
        "w": "60%",
        "special": False,
    },
    {
        "badge": "G1",
        "tag": "Grade 1",
        "name": "First-Grade Sorcerer",
        "floor": 5000,
        "ceil": 10000,
        "desc": "Peak strength, reactive neuro training, full compensation mechanics. 5,000 — 10,000 EXP.",
        "exp": "5,000 — 10,000",
        "drills": "20 sessions",
        "time": "~6w",
        "pct": "80%",
        "w": "80%",
        "special": False,
    },
    {
        "badge": "SG",
        "tag": "Special Grade",
        "name": "Special Grade Sorcerer",
        "floor": 10000,
        "ceil": None,
        "desc": "Mythic-tier conditioning at the apex of the hierarchy. 10,000+ EXP.",
        "exp": "10,000+",
        "drills": "40+ sessions",
        "time": "~10w+",
        "pct": "100%",
        "w": "100%",
        "special": True,
    },
]

def to_iso_utc(ts_value):
    """Formats a DB timestamp (datetime or SQLite string) as an ISO-8601 UTC string."""
    if not ts_value:
        return None
    if isinstance(ts_value, datetime):
        dt = ts_value if ts_value.tzinfo is not None else ts_value.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat().replace('+00:00', 'Z')
    raw = str(ts_value).strip()
    if not raw:
        return None
    try:
        dt = datetime.fromisoformat(raw.replace('Z', '+00:00'))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat().replace('+00:00', 'Z')
    except ValueError:
        return raw

def get_user_workout_meta(cursor, user_id):
    """Returns (weekly_workout_count, last_logged_iso) from authoritative workout_history."""
    if db.is_postgres():
        cursor.execute('''
            SELECT COUNT(*) FROM public.workout_history
            WHERE user_id = %s AND timestamp >= NOW() - INTERVAL '7 days'
        ''', (str(user_id),))
        weekly_count = int(extract_scalar(cursor.fetchone(), default=0) or 0)

        cursor.execute('''
            SELECT timestamp FROM public.workout_history
            WHERE user_id = %s
            ORDER BY timestamp DESC LIMIT 1
        ''', (str(user_id),))
        row = cursor.fetchone()
        last_ts = row['timestamp'] if (row and isinstance(row, dict)) else (row[0] if row else None)
        return weekly_count, to_iso_utc(last_ts)

    weekly_row = cursor.execute('''
        SELECT COUNT(*) FROM workout_history
        WHERE user_id = ? AND datetime(timestamp) >= datetime('now', '-7 days')
    ''', (user_id,)).fetchone()
    weekly_count = int(weekly_row[0] or 0) if weekly_row else 0

    last_row = cursor.execute('''
        SELECT timestamp FROM workout_history
        WHERE user_id = ?
        ORDER BY datetime(timestamp) DESC, id DESC LIMIT 1
    ''', (user_id,)).fetchone()
    last_ts = last_row[0] if last_row else None
    return weekly_count, to_iso_utc(last_ts)

def calculate_grade_from_exp(total_exp: int):
    """
    Authoritative grade and threshold calculation matching frontend thresholds:
    - Special Grade: 10,000+ EXP
    - Grade 1: 5,000 - 9,999 EXP
    - Grade 2: 2,500 - 4,999 EXP
    - Grade 3: 1,000 - 2,499 EXP
    - Grade 4: 0 - 999 EXP
    """
    exp = max(0, int(total_exp or 0))
    if exp >= 10000:
        return "Special Grade", 0
    elif exp >= 5000:
        return "Grade 1", 10000 - exp
    elif exp >= 2500:
        return "Grade 2", 5000 - exp
    elif exp >= 1000:
        return "Grade 3", 2500 - exp
    else:
        return "Grade 4", 1000 - exp

def get_db_connection(timeout=30.0):
    return db.get_db_connection(timeout=timeout)

def ensure_database_tables():
    if db.is_postgres():
        db.init_postgres_schema()
        return
    conn = get_db_connection(timeout=30.0)
    try:
        conn.execute('PRAGMA journal_mode=WAL')
    except Exception:
        pass
    cursor = conn.cursor()

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            age INTEGER NOT NULL,
            weight REAL NOT NULL,
            height REAL NOT NULL,
            current_grade TEXT DEFAULT 'Grade 4',
            total_exp INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            selected_universe TEXT NOT NULL,
            selected_character TEXT NOT NULL,
            training_strategy TEXT NOT NULL,
            age INTEGER NOT NULL,
            height_cm REAL NOT NULL,
            weight_kg REAL NOT NULL,
            medical_history TEXT,
            special_preferences TEXT,
            current_grade TEXT DEFAULT 'Grade 4',
            total_exp INTEGER DEFAULT 0,
            weekly_workout_count INTEGER DEFAULT 0,
            last_workout_logged_at TEXT,
            current_streak_weeks INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    history_columns = {
        row[1] for row in cursor.execute("PRAGMA table_info(workout_history)").fetchall()
    }

    if history_columns and 'user_id' not in history_columns:
        cursor.execute('''
            INSERT OR IGNORE INTO users (
                id, username, password_hash, age, weight, height, current_grade, total_exp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            1,
            'legacy_recruit',
            'local-dev-auth-pending',
            25,
            70,
            175,
            'Grade 4',
            0
        ))
        cursor.execute('ALTER TABLE workout_history RENAME TO workout_history_legacy')
        cursor.execute('''
            CREATE TABLE workout_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                character_id TEXT NOT NULL,
                paradigm TEXT NOT NULL,
                sets_completed INTEGER NOT NULL,
                exp_earned INTEGER NOT NULL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ''')
        cursor.execute('''
            INSERT INTO workout_history (
                id, user_id, character_id, paradigm, sets_completed, exp_earned, timestamp
            )
            SELECT id, 1, character_id, paradigm, sets_completed, exp_earned, timestamp
            FROM workout_history_legacy
        ''')
        cursor.execute('DROP TABLE workout_history_legacy')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS workout_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            character_id TEXT NOT NULL,
            paradigm TEXT NOT NULL,
            sets_completed INTEGER NOT NULL,
            exp_earned INTEGER NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS training_journeys (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            universe TEXT NOT NULL,
            character_id TEXT NOT NULL,
            mode TEXT NOT NULL,
            completed_workouts INTEGER DEFAULT 0,
            current_track TEXT DEFAULT 'track_a',
            last_activity_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            UNIQUE(user_id, universe, character_id, mode)
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS idempotency_keys (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            idempotency_key TEXT UNIQUE NOT NULL,
            user_id INTEGER NOT NULL,
            endpoint TEXT NOT NULL,
            response_body TEXT NOT NULL,
            status_code INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    # Safe idempotent migration and deduplication for training_journeys
    try:
        all_journeys = cursor.execute('''
            SELECT id, user_id, universe, character_id, mode, completed_workouts, current_track, last_activity_at
            FROM training_journeys
        ''').fetchall()

        for j in all_journeys:
            j_id = j[0]
            u_id = j[1]
            raw_u = j[2]
            raw_c = j[3]
            raw_m = j[4]
            workouts_cnt = int(j[5] or 0)
            cur_track = j[6]
            last_ts = j[7]

            canon_c = normalize_character_id(raw_c)
            canon_u = normalize_universe_id(raw_u, canon_c)
            canon_m = normalize_mode_id(raw_m)

            if raw_c != canon_c or raw_u != canon_u or raw_m != canon_m:
                canonical_row = cursor.execute('''
                    SELECT id, completed_workouts, current_track, last_activity_at
                    FROM training_journeys
                    WHERE user_id = ? AND universe = ? AND character_id = ? AND mode = ? AND id != ?
                ''', (u_id, canon_u, canon_c, canon_m, j_id)).fetchone()

                if canonical_row:
                    canon_row_id = canonical_row[0]
                    canon_cnt = int(canonical_row[1] or 0)
                    canon_ts = str(canonical_row[3] or '')
                    best_workouts = max(canon_cnt, workouts_cnt)
                    _, t_track, _ = get_track_for_count(canon_c, canon_m, best_workouts)
                    best_ts = max(canon_ts, str(last_ts or ''))

                    cursor.execute('''
                        UPDATE training_journeys
                        SET completed_workouts = ?, current_track = ?, last_activity_at = ?
                        WHERE id = ?
                    ''', (best_workouts, t_track, best_ts, canon_row_id))

                    cursor.execute('DELETE FROM training_journeys WHERE id = ?', (j_id,))
                else:
                    cursor.execute('''
                        UPDATE training_journeys
                        SET universe = ?, character_id = ?, mode = ?
                        WHERE id = ?
                    ''', (canon_u, canon_c, canon_m, j_id))
    except Exception as e:
        pass

    # Safe idempotent backfill for existing workout_history records
    try:
        existing_groups = cursor.execute('''
            SELECT user_id, character_id, paradigm, COUNT(*) as cnt, MAX(timestamp) as last_ts
            FROM workout_history
            GROUP BY user_id, character_id, paradigm
        ''').fetchall()
        for g in existing_groups:
            uid = g[0]
            raw_c = str(g[1] or '').lower().strip()
            c_key = normalize_character_id(raw_c)
            p_mode = normalize_mode_id(str(g[2] or ''))
            u_key = normalize_universe_id(CHARACTER_UNIVERSE_MAP.get(c_key, 'jjk'), c_key)
            c_count = g[3]
            _, c_track, _ = get_track_for_count(c_key, p_mode, c_count)
            l_ts = g[4] or datetime.now().isoformat()
            cursor.execute('''
                INSERT OR IGNORE INTO training_journeys (
                    user_id, universe, character_id, mode, completed_workouts, current_track, last_activity_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (uid, u_key, c_key, p_mode, c_count, c_track, l_ts))
    except Exception as e:
        pass

    # Safe idempotent progression consistency repair:
    # If a user's total_exp in users table is less than SUM(exp_earned) from verified workout_history,
    # safely repair users.total_exp and users.current_grade to reflect genuine successful history.
    try:
        user_sums = cursor.execute('''
            SELECT u.id, u.username, u.total_exp, COALESCE(SUM(w.exp_earned), 0) as hist_exp
            FROM users u
            JOIN workout_history w ON u.id = w.user_id
            GROUP BY u.id
        ''').fetchall()
        for u_row in user_sums:
            u_id, u_name, current_exp, hist_exp = u_row[0], u_row[1], int(u_row[2] or 0), int(u_row[3] or 0)
            if hist_exp > current_exp:
                correct_grade, _ = calculate_grade_from_exp(hist_exp)
                cursor.execute('''
                    UPDATE users
                    SET total_exp = ?, current_grade = ?
                    WHERE id = ?
                ''', (hist_exp, correct_grade, u_id))
                cursor.execute('''
                    UPDATE user_profiles
                    SET total_exp = ?, current_grade = ?
                    WHERE id = (SELECT id FROM user_profiles WHERE username = ? ORDER BY id DESC LIMIT 1)
                ''', (hist_exp, correct_grade, u_name))
    except Exception as e:
        pass

    conn.commit()
    conn.close()

def hash_password(password: str) -> str:
    return generate_password_hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    if not password_hash or not password:
        return False
    if password_hash.startswith('pbkdf2:') or password_hash.startswith('scrypt:'):
        return check_password_hash(password_hash, password)
    # Legacy unsalted SHA-256 fallback for existing accounts
    return hashlib.sha256(password.encode('utf-8')).hexdigest() == password_hash


ensure_database_tables()

@app.route('/')
def index():
    # This serves your index.html file when you go to http://127.0.0.1:5000/
    return send_from_directory('.', 'index.html') 

@app.route('/<path:path>')
def serve_static(path):
    # This automatically catches requests for style.css, script.js, images, or falls back to SPA index.html
    if os.path.exists(path) and os.path.isfile(path):
        return send_from_directory('.', path)
    return send_from_directory('.', 'index.html')


@app.route('/api/config', methods=['GET'])
def get_public_config():
    """
    Public configuration endpoint for frontend client bootstrapping.
    Only exposes non-sensitive publishable configuration.
    """
    supabase_url = os.environ.get('SUPABASE_URL', '').strip() or 'https://ndgsxsrqspdogwnaqzsm.supabase.co'
    supabase_anon_key = os.environ.get('SUPABASE_ANON_KEY', '').strip() or 'sb_publishable_Z4rnNqk0P6LAt8aMMnu-6Q_ZjKWNUL8'
    return jsonify({
        "status": "success",
        "supabase_url": supabase_url,
        "supabase_anon_key": supabase_anon_key,
        "backend": db.get_database_backend(),
        "is_production": (os.environ.get('FLASK_ENV') == 'production') or (os.environ.get('VERCEL') == '1')
    }), 200


def safe_cursor_rollback(cursor):
    """
    Safely rolls back the active transaction if an error occurred,
    clearing PostgreSQL's aborted transaction block state.
    """
    if cursor and hasattr(cursor, 'connection') and cursor.connection:
        try:
            cursor.connection.rollback()
        except Exception:
            pass


def ensure_valid_uuid(val, fallback="00000000-0000-0000-0000-000000000001"):
    if not val:
        return fallback
    import uuid
    try:
        return str(uuid.UUID(str(val)))
    except (ValueError, AttributeError):
        return fallback


def get_local_dev_user(cursor):
    """
    Safely retrieves a local recruitment / dev user for development environments.
    Guarantees rollback before and after queries if any Postgres error occurs.
    """
    safe_cursor_rollback(cursor)
    from flask import has_request_context
    dev_uid = None
    if has_request_context():
        try:
            dev_uid = request.headers.get('X-Dev-User')
        except Exception:
            dev_uid = None

    try:
        if db.is_postgres():
            if dev_uid:
                valid_dev_uid = ensure_valid_uuid(dev_uid, None)
                if valid_dev_uid:
                    try:
                        cursor.execute("SELECT * FROM public.profiles WHERE id = %s", (valid_dev_uid,))
                        dev_user = cursor.fetchone()
                        if dev_user:
                            return dev_user
                    except Exception:
                        safe_cursor_rollback(cursor)

            try:
                cursor.execute("SELECT * FROM public.profiles ORDER BY created_at ASC LIMIT 1")
                dev_user = cursor.fetchone()
                if dev_user:
                    return dev_user
            except Exception:
                safe_cursor_rollback(cursor)

            return {
                "id": "00000000-0000-0000-0000-000000000001",
                "username": "legacy_recruit",
                "email": "recruit@shonenfit.local",
                "is_new": False
            }
        else:
            target_id = int(dev_uid) if (dev_uid and str(dev_uid).isdigit()) else 1
            dev_user = cursor.execute('SELECT * FROM users WHERE id = ?', (target_id,)).fetchone()
            if not dev_user:
                dev_user = cursor.execute('SELECT * FROM users ORDER BY id ASC LIMIT 1').fetchone()
            if not dev_user:
                dev_user = {
                    "id": 1,
                    "username": "Recruit",
                    "email": "recruit@shonenfit.local",
                    "is_new": False
                }
            return dev_user
    except Exception as e:
        safe_cursor_rollback(cursor)
        import logging
        logging.warning(f"[Dev User Fallback] Failed to retrieve dev user: {e}")
        return {
            "id": "00000000-0000-0000-0000-000000000001" if db.is_postgres() else 1,
            "username": "Recruit",
            "email": "recruit@shonenfit.local",
            "is_new": False
        }


_jwks_client = None


def get_jwks_client():
    """
    Returns a cached PyJWKClient configured with the Supabase JWKS endpoint.
    Caches keys in-memory to prevent outbound network calls on every API request.
    """
    global _jwks_client
    if _jwks_client is not None:
        return _jwks_client

    supabase_url = os.environ.get('SUPABASE_URL', '').strip() or 'https://ndgsxsrqspdogwnaqzsm.supabase.co'
    jwks_url = f"{supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
    from jwt import PyJWKClient
    _jwks_client = PyJWKClient(jwks_url, cache_keys=True)
    return _jwks_client


def reset_jwks_client():
    """Utility for testing or dynamic configuration resets."""
    global _jwks_client
    _jwks_client = None


def resolve_request_user(cursor):
    """
    Authoritatively resolves the currently authenticated user.
    1. In production (is_production=True):
       - Strictly verifies Authorization: Bearer <token> using Supabase JWKS (RS256/ES256).
       - Zero dev fallbacks. Invalid/missing tokens strictly return None (yielding 401 Unauthorized).
    2. In development (not is_production):
       - Decodes JWT claims (with verify_signature=False) for smooth local testing across algorithm types.
       - Falls back to local dev user / recruitment profile if unauthenticated.
    Never trusts client-provided user_id or username query/body parameters as identity.
    """
    env = os.environ.get('FLASK_ENV', 'development').lower()
    is_production = (env == 'production') or (os.environ.get('VERCEL') == '1')

    # 1. Bearer JWT check
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer '):
        token = auth_header[7:].strip()
        import jwt
        token_payload = None

        if not is_production:
            # In development mode, decode unverified to extract sub/email without crashing on dev algorithm mismatches
            try:
                token_payload = jwt.decode(
                    token,
                    options={"verify_signature": False, "verify_aud": False, "verify_exp": False}
                )
            except Exception as e:
                import logging
                logging.warning(f"[JWT Auth Dev] Unverified JWT decoding failed ({type(e).__name__}): {e}")
                token_payload = None
        else:
            # Production: strictly verify asymmetric signature against Supabase JWKS
            try:
                jwks_client = get_jwks_client()
                signing_key = jwks_client.get_signing_key_from_jwt(token)
                token_payload = jwt.decode(
                    token,
                    signing_key.key,
                    algorithms=['RS256', 'ES256'],
                    audience='authenticated',
                    options={'verify_signature': True, 'verify_exp': True, 'verify_aud': True}
                )
            except Exception as e:
                error_type = type(e).__name__
                error_msg = str(e)
                import logging
                logging.warning(f"[JWT Auth Error] Production JWKS JWT verification failed ({error_type}): {error_msg}")
                token_payload = None

        if token_payload:
            uid = token_payload.get('sub') or token_payload.get('user_id')
            if uid:
                try:
                    if db.is_postgres():
                        valid_uid = ensure_valid_uuid(uid, uid)
                        cursor.execute("SELECT * FROM public.profiles WHERE id = %s", (str(valid_uid),))
                        acc = cursor.fetchone()
                        if acc:
                            return acc
                    else:
                        uname = token_payload.get('user_metadata', {}).get('username') or token_payload.get('username')
                        if uname:
                            acc = cursor.execute("SELECT * FROM users WHERE username = ?", (str(uname),)).fetchone()
                            if acc:
                                return acc
                        if str(uid).isdigit():
                            acc = cursor.execute("SELECT * FROM users WHERE id = ?", (int(uid),)).fetchone()
                            if acc:
                                return acc
                except Exception as query_err:
                    safe_cursor_rollback(cursor)
                    import logging
                    logging.warning(f"[JWT User Query Error] Query failed for uid {uid}: {query_err}")

                # If user profile not found in database yet, return synthetic new user dict for profile creation
                return {
                    "id": uid,
                    "username": token_payload.get("email", "Recruit").split("@")[0] if token_payload.get("email") else "Recruit",
                    "email": token_payload.get("email", ""),
                    "is_new": True
                }

        # If Bearer token was present but verification/payload failed:
        if is_production:
            return None

        # In development mode: fallback to local dev user
        safe_cursor_rollback(cursor)
        dev_user = get_local_dev_user(cursor)
        if dev_user:
            return dev_user

    # In production mode: missing or non-Bearer token strictly yields None (401 Unauthorized)
    if is_production:
        return None

    # 2. Local session check (development only)
    session_user_id = session.get('user_id')
    if session_user_id:
        try:
            if db.is_postgres():
                valid_session_uid = ensure_valid_uuid(session_user_id, None)
                if valid_session_uid:
                    cursor.execute('SELECT * FROM public.profiles WHERE id = %s', (valid_session_uid,))
                    acc = cursor.fetchone()
                    if acc:
                        return acc
            else:
                acc = cursor.execute('SELECT * FROM users WHERE id = ?', (int(session_user_id),)).fetchone()
                if acc:
                    return acc
        except Exception:
            safe_cursor_rollback(cursor)

    session_username = session.get('username')
    if session_username:
        try:
            if db.is_postgres():
                cursor.execute('SELECT * FROM public.profiles WHERE username = %s', (str(session_username),))
                acc = cursor.fetchone()
            else:
                acc = cursor.execute('SELECT * FROM users WHERE username = ?', (str(session_username),)).fetchone()
            if acc:
                return acc
        except Exception:
            safe_cursor_rollback(cursor)

    # 3. Offline / Local Dev Fallback (development only)
    safe_cursor_rollback(cursor)
    dev_user = get_local_dev_user(cursor)
    if dev_user:
        return dev_user

    return None

def extract_scalar(row, default=0):
    if not row:
        return default
    if isinstance(row, dict) or hasattr(row, 'keys'):
        return list(row.values())[0]
    return row[0]

def format_journey_dict(row, is_active=False):
    char_id = normalize_character_id(row['character_id'])
    uni_id = normalize_universe_id(row['universe'], char_id)
    mode_id = normalize_mode_id(row['mode'])
    completed_workouts = int(row['completed_workouts'] or 0)
    _, track_key, track_name = get_track_for_count(char_id, mode_id, completed_workouts)
    available_tracks = get_available_tracks(char_id, mode_id)

    return {
        'id': row['id'],
        'user_id': row['user_id'],
        'universe': uni_id,
        'universe_name': UNIVERSE_DISPLAY_NAMES.get(uni_id, uni_id),
        'character_id': char_id,
        'character_name': CHARACTER_DISPLAY_NAMES.get(char_id, char_id.title()),
        'mode': mode_id,
        'mode_label': 'Physique Like Them' if mode_id == 'physique' else 'Train Like Them',
        'completed_workouts': completed_workouts,
        'current_day': completed_workouts + 1,
        'current_track': track_key,
        'current_track_name': track_name,
        'available_tracks': available_tracks,
        'last_activity_at': str(row['last_activity_at']),
        'image': CHARACTER_IMAGES.get(char_id, 'images/toji.jpg'),
        'is_active': is_active
    }

def get_or_create_journey(cursor, user_id, universe, character_id, mode):
    char_key = normalize_character_id(character_id)
    uni_key = normalize_universe_id(universe, char_key)
    mode_key = normalize_mode_id(mode)

    if db.is_postgres():
        cursor.execute('''
            SELECT COUNT(*) FROM public.workout_history
            WHERE user_id = %s AND character_id = %s AND paradigm = %s
        ''', (str(user_id), char_key, mode_key))
        completed_count = extract_scalar(cursor.fetchone())

        _, current_track, _ = get_track_for_count(char_key, mode_key, completed_count)

        cursor.execute('''
            INSERT INTO public.training_journeys (
                user_id, universe, character_id, mode, completed_workouts, current_track, last_activity_at
            ) VALUES (%s, %s, %s, %s, %s, %s, NOW())
            ON CONFLICT(user_id, universe, character_id, mode) DO UPDATE SET
                completed_workouts = EXCLUDED.completed_workouts,
                current_track = EXCLUDED.current_track,
                last_activity_at = NOW()
        ''', (str(user_id), uni_key, char_key, mode_key, completed_count, current_track))

        cursor.execute('''
            SELECT id, user_id, universe, character_id, mode, completed_workouts, current_track, last_activity_at, created_at
            FROM public.training_journeys
            WHERE user_id = %s AND universe = %s AND character_id = %s AND mode = %s
        ''', (str(user_id), uni_key, char_key, mode_key))
        journey_row = cursor.fetchone()
        journey_dict = dict(journey_row) if journey_row else {}
        return journey_dict, completed_count
    else:
        completed_count = cursor.execute('''
            SELECT COUNT(*) FROM workout_history
            WHERE user_id = ? AND character_id = ? AND paradigm = ?
        ''', (user_id, char_key, mode_key)).fetchone()[0]

        _, current_track, _ = get_track_for_count(char_key, mode_key, completed_count)

        cursor.execute('''
            INSERT INTO training_journeys (
                user_id, universe, character_id, mode, completed_workouts, current_track, last_activity_at
            ) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(user_id, universe, character_id, mode) DO UPDATE SET
                completed_workouts = excluded.completed_workouts,
                current_track = excluded.current_track,
                last_activity_at = CURRENT_TIMESTAMP
        ''', (user_id, uni_key, char_key, mode_key, completed_count, current_track))

        journey_row = cursor.execute('''
            SELECT id, user_id, universe, character_id, mode, completed_workouts, current_track, last_activity_at, created_at
            FROM training_journeys
            WHERE user_id = ? AND universe = ? AND character_id = ? AND mode = ?
        ''', (user_id, uni_key, char_key, mode_key)).fetchone()

        if isinstance(journey_row, sqlite3.Row):
            journey_dict = dict(journey_row)
        elif journey_row:
            cols = ['id', 'user_id', 'universe', 'character_id', 'mode', 'completed_workouts', 'current_track', 'last_activity_at', 'created_at']
            journey_dict = dict(zip(cols, journey_row))
        else:
            journey_dict = {}

        return journey_dict, completed_count

def upsert_user_account(cursor, username, age, weight, height, current_grade=None, total_exp=None, password_hash=None):
    safe_password_hash = password_hash or 'local-dev-auth-pending'
    existing = cursor.execute(
        'SELECT id, current_grade, total_exp FROM users WHERE username = ?',
        (username,)
    ).fetchone()

    if existing:
        user_id = existing[0]
        if total_exp is not None and current_grade is not None:
            cursor.execute('''
                UPDATE users
                SET age = ?, weight = ?, height = ?, current_grade = ?, total_exp = ?
                WHERE id = ?
            ''', (age, weight, height, current_grade, total_exp, user_id))
        else:
            cursor.execute('''
                UPDATE users
                SET age = ?, weight = ?, height = ?
                WHERE id = ?
            ''', (age, weight, height, user_id))
        return user_id
    else:
        init_grade = current_grade or 'Grade 4'
        init_exp = total_exp if total_exp is not None else 0
        cursor.execute('''
            INSERT INTO users (
                username, password_hash, age, weight, height, current_grade, total_exp
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            username,
            safe_password_hash,
            age,
            weight,
            height,
            init_grade,
            init_exp
        ))
        return cursor.lastrowid

def calculate_streak(user_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    if db.is_postgres():
        cursor.execute('''
            SELECT DISTINCT (timestamp AT TIME ZONE 'UTC')::date AS training_date
            FROM public.workout_history
            WHERE user_id = %s
            ORDER BY training_date DESC
        ''', (str(user_id),))
        rows = cursor.fetchall()
        conn.close()
        if not rows:
            return 0
        training_dates = []
        for r in rows:
            d = r['training_date'] if isinstance(r, dict) else r[0]
            if d:
                if isinstance(d, str):
                    training_dates.append(datetime.strptime(d, '%Y-%m-%d').date())
                else:
                    training_dates.append(d)
    else:
        rows = cursor.execute('''
            SELECT DISTINCT DATE(timestamp) AS training_date
            FROM workout_history
            WHERE user_id = ?
            ORDER BY training_date DESC
        ''', (user_id,)).fetchall()
        conn.close()
        if not rows:
            return 0
        training_dates = [
            datetime.strptime(row[0], '%Y-%m-%d').date()
            for row in rows
            if row[0]
        ]

    if not training_dates:
        return 0

    today_local = datetime.now().date()
    today_utc = datetime.now(timezone.utc).date()
    most_recent = training_dates[0]

    # Check whether the most recent workout is from today or yesterday.
    # If the most recent workout was before yesterday (gap >= 2 days), the streak is broken (0).
    diff_days = min((today_local - most_recent).days, (today_utc - most_recent).days)
    if diff_days > 1:
        return 0

    streak_count = 1
    expected_previous_day = most_recent - timedelta(days=1)

    for training_date in training_dates[1:]:
        if training_date == expected_previous_day:
            streak_count += 1
            expected_previous_day -= timedelta(days=1)
        elif training_date > expected_previous_day:
            # Same calendar day (already filtered by DISTINCT, but defensive)
            continue
        else:
            # A missing calendar day breaks the consecutive streak immediately
            break

    return streak_count

@app.route('/api/signup', methods=['POST'])
def signup():
    if db.is_postgres():
        return jsonify({
            "status": "error",
            "message": "Direct credential login is disabled. Please use Supabase authentication."
        }), 400
    try:
        data = request.get_json(silent=True) or {}
        username = (data.get('username') or '').strip()
        password = data.get('password') or ''
        age = int(data.get('age', 25))
        weight = float(data.get('weight', 70))
        height = float(data.get('height', 175))

        if not username or not password:
            return jsonify({"status": "error", "message": "Username and password are required."}), 400

        ensure_database_tables()

        conn = sqlite3.connect(DATABASE_FILE)
        conn.execute('PRAGMA foreign_keys = ON')
        cursor = conn.cursor()

        existing_user = cursor.execute(
            'SELECT id FROM users WHERE username = ?',
            (username,)
        ).fetchone()

        if existing_user:
            conn.close()
            return jsonify({"status": "error", "message": "Username already exists."}), 409

        password_hash = hash_password(password)
        cursor.execute('''
            INSERT INTO users (
                username, password_hash, age, weight, height, current_grade, total_exp
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            username,
            password_hash,
            age,
            weight,
            height,
            'Grade 4',
            0
        ))
        user_id = cursor.lastrowid

        conn.commit() 
        conn.close()

        session['user_id'] = user_id
        session['username'] = username

        return jsonify({
            "status": "success",
            "message": "Account created successfully.",
            "user": {
                "id": user_id,
                "username": username,
                "age": age,
                "weight": weight,
                "height": height,
                "current_grade": "Grade 4"
            }
        }), 201

    except Exception as e:
        logging.error(f"[API Error] in /api/signup: {str(e)}")
        return jsonify({"status": "error", "message": "An error occurred while processing your request."}), 500


@app.route('/api/login', methods=['POST'])
def login():
    if db.is_postgres():
        return jsonify({
            "status": "error",
            "message": "Direct credential login is disabled. Please use Supabase authentication."
        }), 400
    try:
        data = request.get_json(silent=True) or {}
        username = (data.get('username') or '').strip()
        password = data.get('password') or ''

        if not username or not password:
            return jsonify({"status": "error", "message": "Username and password are required."}), 400

        ensure_database_tables()

        conn = get_db_connection()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        user = cursor.execute(
            'SELECT id, username, password_hash, age, weight, height, current_grade, total_exp FROM users WHERE username = ?',
            (username,)
        ).fetchone()

        if not user or not verify_password(password, user['password_hash']):
            conn.close()
            return jsonify({"status": "error", "message": "Invalid username or password."}), 401

        # Transparent password upgrade for legacy SHA-256 hashes
        if not (user['password_hash'].startswith('pbkdf2:') or user['password_hash'].startswith('scrypt:')):
            try:
                new_hash = hash_password(password)
                cursor.execute('UPDATE users SET password_hash = ? WHERE id = ?', (new_hash, user['id']))
                conn.commit()
            except Exception:
                pass

        conn.close()

        session['user_id'] = user['id']
        session['username'] = user['username']

        return jsonify({
            "status": "success",
            "message": "Logged in successfully.",
            "user": {
                "id": user['id'],
                "username": user['username'],
                "age": user['age'],
                "weight": user['weight'],
                "height": user['height'],
                "current_grade": user['current_grade']
            }
        }), 200

    except Exception as e:
        logging.error(f"[API Error] in /api/login: {str(e)}")
        return jsonify({"status": "error", "message": "An error occurred while processing your request."}), 500


@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({"status": "success", "message": "Logged out successfully."}), 200


@app.route('/api/profile', methods=['GET', 'POST'])
def create_profile():
    if request.method == 'GET':
        conn = get_db_connection()
        if db.is_sqlite():
            conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        auth_user = resolve_request_user(cursor)
        if not auth_user:
            conn.close()
            return jsonify({"status": "error", "message": "Unauthorized"}), 401

        if db.is_postgres():
            user_id = str(auth_user['id'])
            user_account = auth_user
            user_profile = auth_user

            if auth_user.get('is_new'):
                conn.close()
                return jsonify({
                    "status": "success",
                    "user_id": user_id,
                    "is_new": True,
                    "profile": None,
                    "current_grade": "Grade 4",
                    "total_exp": 0,
                    "completed_workouts_count": 0,
                    "journey_completed_count": 0,
                    "message": "New recruit detected. Please complete profile onboarding."
                }), 200

            cursor.execute('SELECT COUNT(*) FROM public.workout_history WHERE user_id = %s', (user_id,))
            completed_workouts_count = extract_scalar(cursor.fetchone())

            norm_c = normalize_character_id(user_profile.get('selected_character') or 'toji')
            norm_m = normalize_mode_id(user_profile.get('training_strategy') or 'train-like')
            norm_u = normalize_universe_id(user_profile.get('selected_universe'), norm_c)

            cursor.execute('''
                SELECT COUNT(*) FROM public.workout_history
                WHERE user_id = %s AND character_id = %s AND paradigm = %s
            ''', (user_id, norm_c, norm_m))
            journey_workouts_count = extract_scalar(cursor.fetchone())

            journey_row, _ = get_or_create_journey(cursor, user_id, norm_u, norm_c, norm_m)
            weekly_workout_count, last_logged_at = get_user_workout_meta(cursor, user_id)
            conn.commit()
            conn.close()

            profile_data = {
                'selectedUniverse': norm_u,
                'selectedCharacter': norm_c,
                'strategyGoal': norm_m,
                'age': user_profile.get('age') or 25,
                'height': user_profile.get('height_cm') or 175.0,
                'weight': user_profile.get('weight_kg') or 70.0,
                'medicalHistory': user_profile.get('medical_history') or 'None',
                'specialPreferences': user_profile.get('special_preferences') or 'None',
                'user_id': user_id,
                'completed_workouts_count': journey_workouts_count,
            }
            routine_payload = generate_custom_routine(profile_data, completed_workouts_count=journey_workouts_count)
            return jsonify({
                "status": "success",
                "user_id": user_id,
                "profile": dict(user_profile),
                "journey": format_journey_dict(journey_row, is_active=True),
                "workout_data": routine_payload,
                "current_streak": calculate_streak(user_id),
                "weekly_workout_count": weekly_workout_count,
                "last_logged_at": last_logged_at,
                "completed_workouts_count": completed_workouts_count,
                "journey_completed_count": journey_workouts_count,
                "current_grade": user_account.get('current_grade') or 'Grade 4',
                "total_exp": user_account.get('total_exp') or 0
            }), 200

        user_id = auth_user['id']
        user_account = cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
        user_profile = cursor.execute(
            'SELECT * FROM user_profiles WHERE username = ? ORDER BY id DESC LIMIT 1',
            (user_account['username'],)
        ).fetchone() if user_account else None

        completed_workouts_count = cursor.execute(
            'SELECT COUNT(*) FROM workout_history WHERE user_id = ?',
            (user_id,)
        ).fetchone()[0] if user_account else 0

        if user_account and user_profile:
            norm_c = normalize_character_id(user_profile['selected_character'])
            norm_m = normalize_mode_id(user_profile['training_strategy'])
            norm_u = normalize_universe_id(user_profile['selected_universe'], norm_c)

            journey_workouts_count = cursor.execute('''
                SELECT COUNT(*) FROM workout_history
                WHERE user_id = ? AND character_id = ? AND paradigm = ?
            ''', (user_id, norm_c, norm_m)).fetchone()[0]

            journey_row, _ = get_or_create_journey(cursor, user_id, norm_u, norm_c, norm_m)
            weekly_workout_count, last_logged_at = get_user_workout_meta(cursor, user_id)
            conn.commit()
            conn.close()

            profile_data = {
                'selectedUniverse': norm_u,
                'selectedCharacter': norm_c,
                'strategyGoal': norm_m,
                'age': user_profile['age'],
                'height': user_profile['height_cm'],
                'weight': user_profile['weight_kg'],
                'medicalHistory': user_profile['medical_history'],
                'specialPreferences': user_profile['special_preferences'],
                'user_id': user_id,
                'completed_workouts_count': journey_workouts_count,
            }
            routine_payload = generate_custom_routine(profile_data, completed_workouts_count=journey_workouts_count)
            return jsonify({
                "status": "success",
                "user_id": user_id,
                "profile": dict(user_profile),
                "journey": format_journey_dict(journey_row, is_active=True),
                "workout_data": routine_payload,
                "current_streak": calculate_streak(user_id),
                "weekly_workout_count": weekly_workout_count,
                "last_logged_at": last_logged_at,
                "completed_workouts_count": completed_workouts_count,
                "journey_completed_count": journey_workouts_count,
                "current_grade": user_account['current_grade'],
                "total_exp": user_account['total_exp']
            }), 200

        weekly_workout_count, last_logged_at = get_user_workout_meta(cursor, user_id)
        conn.close()
        return jsonify({
            "status": "success",
            "user_id": user_id,
            "username": user_account['username'] if user_account else 'Recruit',
            "user": dict(user_account) if user_account else None,
            "current_grade": user_account['current_grade'] if user_account else 'Grade 4',
            "total_exp": user_account['total_exp'] if user_account else 0,
            "current_streak": calculate_streak(user_id),
            "weekly_workout_count": weekly_workout_count,
            "last_logged_at": last_logged_at,
            "completed_workouts_count": completed_workouts_count
        }), 200

    try:
        data = request.get_json(silent=True) or {}
        ensure_database_tables()
        conn = get_db_connection()
        if db.is_sqlite():
            conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        if db.is_postgres():
            auth_user = resolve_request_user(cursor)
            if not auth_user:
                conn.close()
                return jsonify({"status": "error", "message": "Unauthorized"}), 401

            user_id = str(auth_user['id'])
            if auth_user.get('is_new'):
                username = (data.get('username') or '').strip() or auth_user.get('username') or 'Recruit'
            else:
                username = auth_user.get('username') or (data.get('username') or '').strip() or 'Recruit'

            selected_universe = data.get('selectedUniverse')
            selected_character = data.get('selectedCharacter')
            training_strategy = data.get('strategyGoal')
            age = int(data.get('age', 25))
            height = float(data.get('height', 175))
            weight = float(data.get('weight', 70))
            medical_history = data.get('medicalHistory', '')
            special_preferences = data.get('specialPreferences', '')

            norm_c = normalize_character_id(selected_character)
            norm_m = normalize_mode_id(training_strategy)
            norm_u = normalize_universe_id(selected_universe, norm_c)

            updated_profile = None
            if not auth_user.get('is_new'):
                cursor.execute('''
                    UPDATE public.profiles
                    SET username = COALESCE(%s, username),
                        selected_universe = %s,
                        selected_character = %s,
                        training_strategy = %s,
                        age = %s,
                        height_cm = %s,
                        weight_kg = %s,
                        medical_history = %s,
                        special_preferences = %s,
                        updated_at = NOW()
                    WHERE id = %s
                    RETURNING *;
                ''', (
                    username, norm_u, norm_c, norm_m,
                    age, height, weight, medical_history, special_preferences,
                    user_id
                ))
                updated_profile = cursor.fetchone()

            if not updated_profile:
                cursor.execute('''
                    INSERT INTO public.profiles (
                        id, username, selected_universe, selected_character, training_strategy,
                        age, height_cm, weight_kg, medical_history, special_preferences,
                        current_grade, total_exp, updated_at
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 'Grade 4', 0, NOW())
                    ON CONFLICT (id) DO UPDATE SET
                        username = EXCLUDED.username,
                        selected_universe = EXCLUDED.selected_universe,
                        selected_character = EXCLUDED.selected_character,
                        training_strategy = EXCLUDED.training_strategy,
                        age = EXCLUDED.age,
                        height_cm = EXCLUDED.height_cm,
                        weight_kg = EXCLUDED.weight_kg,
                        medical_history = EXCLUDED.medical_history,
                        special_preferences = EXCLUDED.special_preferences,
                        updated_at = NOW()
                    RETURNING *;
                ''', (
                    user_id, username, norm_u, norm_c, norm_m,
                    age, height, weight, medical_history, special_preferences
                ))
                updated_profile = cursor.fetchone()

            user_current_grade = updated_profile.get('current_grade') or 'Grade 4'
            user_total_exp = int(updated_profile.get('total_exp') or 0)

            cursor.execute('SELECT COUNT(*) FROM public.workout_history WHERE user_id = %s', (user_id,))
            completed_workouts_count = extract_scalar(cursor.fetchone())

            journey_row, journey_workouts_count = get_or_create_journey(
                cursor, user_id, norm_u, norm_c, norm_m
            )

            conn.commit()
            conn.close()

            data['user_id'] = user_id
            data['completed_workouts_count'] = journey_workouts_count
            data['selectedUniverse'] = norm_u
            data['selectedCharacter'] = norm_c
            data['strategyGoal'] = norm_m
            routine_payload = generate_custom_routine(data, completed_workouts_count=journey_workouts_count)

            return jsonify({
                "status": "success",
                "message": "Profile synced to database and custom pipeline initialized!",
                "initial_grade": user_current_grade,
                "current_grade": user_current_grade,
                "total_exp": user_total_exp,
                "current_streak": calculate_streak(user_id),
                "completed_workouts_count": completed_workouts_count,
                "journey_completed_count": journey_workouts_count,
                "journey": format_journey_dict(journey_row, is_active=True),
                "workout_data": routine_payload
            }), 201

        session_username = session.get('username')
        session_user_id = session.get('user_id')

        requested_username = (data.get('username') or '').strip()

        # If already authenticated, the session identity is authoritative
        if session_username:
            if requested_username and requested_username != session_username:
                return jsonify({
                    "status": "error",
                    "message": "Forbidden: Cannot modify another user's profile."
                }), 403
            username = session_username
        elif requested_username:
            username = requested_username
        else:
            username = 'Recruit'

        selected_universe = data.get('selectedUniverse')
        selected_character = data.get('selectedCharacter')
        training_strategy = data.get('strategyGoal')
        age = int(data.get('age', 25))
        height = float(data.get('height', 175))
        weight = float(data.get('weight', 70))
        medical_history = data.get('medicalHistory', '')
        special_preferences = data.get('specialPreferences', '')

        user_account_id = upsert_user_account(
            cursor,
            username=username,
            age=age,
            weight=weight,
            height=height,
            password_hash=data.get('password_hash') or data.get('passwordHash')
        )

        if session_user_id and user_account_id != session_user_id:
            conn.close()
            return jsonify({
                "status": "error",
                "message": "Forbidden: Cannot modify another user's profile."
            }), 403

        user_acc = cursor.execute(
            'SELECT current_grade, total_exp FROM users WHERE id = ?',
            (user_account_id,)
        ).fetchone()
        user_current_grade = user_acc['current_grade'] if user_acc else 'Grade 4'
        user_total_exp = int(user_acc['total_exp'] or 0) if user_acc else 0

        cursor.execute('''
            INSERT INTO user_profiles (
                username, selected_universe, selected_character, training_strategy,
                age, height_cm, weight_kg, medical_history, special_preferences,
                current_grade, total_exp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            username, selected_universe, selected_character, training_strategy,
            age, height, weight, medical_history, special_preferences,
            user_current_grade, user_total_exp
        ))

        completed_workouts_count = cursor.execute(
            'SELECT COUNT(*) FROM workout_history WHERE user_id = ?',
            (user_account_id,)
        ).fetchone()[0]

        norm_c = normalize_character_id(selected_character)
        norm_m = normalize_mode_id(training_strategy)
        norm_u = normalize_universe_id(selected_universe, norm_c)

        journey_row, journey_workouts_count = get_or_create_journey(
            cursor, user_account_id, norm_u, norm_c, norm_m
        )

        session['user_id'] = user_account_id
        session['username'] = username

        conn.commit()
        conn.close()

        data['user_id'] = user_account_id
        data['completed_workouts_count'] = journey_workouts_count
        data['selectedUniverse'] = norm_u
        data['selectedCharacter'] = norm_c
        data['strategyGoal'] = norm_m
        routine_payload = generate_custom_routine(data, completed_workouts_count=journey_workouts_count)

        return jsonify({
            "status": "success",
            "message": "Profile synced to database and custom pipeline initialized!",
            "initial_grade": user_current_grade,
            "current_grade": user_current_grade,
            "total_exp": user_total_exp,
            "current_streak": calculate_streak(user_account_id),
            "completed_workouts_count": completed_workouts_count,
            "journey_completed_count": journey_workouts_count,
            "journey": format_journey_dict(journey_row, is_active=True),
            "workout_data": routine_payload
        }), 201

    except Exception as e:
        logging.error(f"[API Error] in /api/profile: {str(e)}")
        return jsonify({"status": "error", "message": "An error occurred while processing your request."}), 500


@app.route('/api/complete-workout', methods=['POST'])
def complete_workout():
    conn = None
    try:
        data = request.get_json(silent=True) or {}
        character_id = normalize_character_id(data.get('character') or data.get('character_id') or data.get('selected_character') or 'toji')
        raw_track_param = data.get('track') or data.get('daily_track')
        requested_track = str(raw_track_param).strip().lower() if raw_track_param is not None and str(raw_track_param).strip() != '' else None
        user_id_param = data.get('user_id') or data.get('userId')
        # Canonical backend rule: flat 250 EXP per completed workout (never trust client-supplied EXP)
        exp_earned = 250

        # Enforce set completion requirements
        raw_sets = data.get('sets_completed')
        sets_list = data.get('sets')
        if raw_sets is not None:
            try:
                sets_completed = int(raw_sets)
            except (ValueError, TypeError):
                sets_completed = 0
        elif isinstance(sets_list, list) and len(sets_list) > 0:
            sets_completed = len(sets_list)
        else:
            sets_completed = 0

        if sets_completed <= 0:
            return jsonify({
                "success": False,
                "status": "incomplete",
                "message": "Workout incomplete. Complete all required sets before recording your training arc."
            }), 400

        paradigm = data.get('paradigm') or data.get('strategy') or data.get('strategyGoal') or 'train-like'

        ensure_database_tables()

        conn = get_db_connection()
        if db.is_sqlite():
            conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        # 1. Authoritative session authentication
        auth_user = resolve_request_user(cursor)
        if not auth_user:
            conn.close()
            return jsonify({"success": False, "status": "error", "message": "Unauthorized"}), 401

        # 2. Prevent user identity spoofing
        if user_id_param and str(user_id_param) != str(auth_user['id']):
            conn.close()
            return jsonify({"success": False, "status": "error", "message": "Forbidden: Cannot log workouts for another user"}), 403

        user_account_id = auth_user['id']
        username = auth_user['username']

        # 3. Check idempotency key for request deduplication
        idempotency_key = request.headers.get('X-Idempotency-Key') or data.get('idempotency_key')
        if idempotency_key:
            if db.is_postgres():
                cursor.execute(
                    'SELECT response_body, status_code FROM public.idempotency_keys WHERE idempotency_key = %s AND user_id = %s',
                    (str(idempotency_key), str(user_account_id))
                )
                cached = cursor.fetchone()
            else:
                cached = cursor.execute(
                    'SELECT response_body, status_code FROM idempotency_keys WHERE idempotency_key = ? AND user_id = ?',
                    (str(idempotency_key), user_account_id)
                ).fetchone()

            if cached:
                conn.close()
                import json
                resp_body = cached['response_body'] if isinstance(cached, dict) or hasattr(cached, 'keys') else cached[0]
                status_code = cached['status_code'] if isinstance(cached, dict) or hasattr(cached, 'keys') else cached[1]
                if isinstance(resp_body, dict):
                    return jsonify(resp_body), status_code
                return jsonify(json.loads(resp_body)), status_code

        # PostgreSQL Branch
        if db.is_postgres():
            cursor.execute("SELECT * FROM public.profiles WHERE id = %s FOR UPDATE", (str(user_account_id),))
            profile_row = cursor.fetchone()
            if not profile_row:
                conn.close()
                return jsonify({"success": False, "status": "error", "message": "User profile not found"}), 404

            age = profile_row.get('age') or 25
            weight = profile_row.get('weight_kg') or 70.0
            height = profile_row.get('height_cm') or 175.0
            current_grade = profile_row.get('current_grade') or 'Grade 4'
            current_total_exp = int(profile_row.get('total_exp') or 0)

            # 24-HOUR WORKOUT RESTRICTION ENFORCEMENT
            cursor.execute('''
                SELECT timestamp, EXTRACT(EPOCH FROM (NOW() - timestamp)) / 3600.0 AS hours_elapsed
                FROM public.workout_history
                WHERE user_id = %s
                ORDER BY timestamp DESC LIMIT 1
            ''', (str(user_account_id),))
            latest_history = cursor.fetchone()

            last_hours_elapsed = None
            if latest_history and latest_history.get('hours_elapsed') is not None:
                last_hours_elapsed = float(latest_history['hours_elapsed'])

            if last_hours_elapsed is not None and last_hours_elapsed < 24.0:
                conn.rollback()
                conn.close()
                remaining_hours = max(0.0, 24.0 - last_hours_elapsed)
                hours = int(remaining_hours)
                minutes = int((remaining_hours - hours) * 60)
                return jsonify({
                    "success": False,
                    "status": "locked",
                    "message": f"Daily training cap reached! You have already registered a workout within the last 24 hours. Recovery is mandatory before your next training arc. Cooldown active for {hours}h {minutes}m.",
                    "time_remaining_seconds": int(remaining_hours * 3600),
                    "total_exp": current_total_exp,
                    "current_grade": current_grade,
                    "exp_earned": 0,
                    "exp": 0
                }), 200

            norm_char = normalize_character_id(character_id)
            norm_mode = normalize_mode_id(paradigm)
            norm_uni = normalize_universe_id(profile_row.get('selected_universe'), norm_char)

            # Enforce strict sequential track progression server-side
            cursor.execute('''
                SELECT COUNT(*) FROM public.workout_history
                WHERE user_id = %s AND character_id = %s AND paradigm = %s
            ''', (str(user_account_id), norm_char, norm_mode))
            current_journey_count = extract_scalar(cursor.fetchone())
            _, expected_track, expected_track_name = get_track_for_count(norm_char, norm_mode, current_journey_count)

            if requested_track is not None and requested_track != expected_track:
                conn.rollback()
                conn.close()
                return jsonify({
                    "success": False,
                    "status": "invalid_track",
                    "message": f"Track progression is sequential. Your current scheduled track is {expected_track_name} ({expected_track}).",
                    "expected_track": expected_track,
                    "expected_track_name": expected_track_name,
                }), 400

            # Unlocked: Award EXP and persist completed session atomically
            total_exp = current_total_exp + exp_earned
            current_grade, xp_to_next_level = calculate_grade_from_exp(total_exp)

            cursor.execute('''
                UPDATE public.profiles
                SET total_exp = %s,
                    current_grade = %s,
                    updated_at = NOW()
                WHERE id = %s
            ''', (total_exp, current_grade, str(user_account_id)))

            cursor.execute('''
                INSERT INTO public.workout_history (
                    user_id, character_id, paradigm, sets_completed, exp_earned, timestamp
                ) VALUES (%s, %s, %s, %s, %s, NOW())
                RETURNING id
            ''', (
                str(user_account_id),
                character_id,
                paradigm,
                sets_completed,
                exp_earned
            ))

            cursor.execute('SELECT COUNT(*) FROM public.workout_history WHERE user_id = %s', (str(user_account_id),))
            completed_workouts_count = extract_scalar(cursor.fetchone())

            cursor.execute('''
                SELECT COUNT(*) FROM public.workout_history
                WHERE user_id = %s AND character_id = %s AND paradigm = %s
            ''', (str(user_account_id), norm_char, norm_mode))
            journey_workouts_count = extract_scalar(cursor.fetchone())

            _, next_track_key, _ = get_track_for_count(norm_char, norm_mode, journey_workouts_count)

            cursor.execute('''
                INSERT INTO public.training_journeys (
                    user_id, universe, character_id, mode, completed_workouts, current_track, last_activity_at
                ) VALUES (%s, %s, %s, %s, %s, %s, NOW())
                ON CONFLICT(user_id, universe, character_id, mode) DO UPDATE SET
                    completed_workouts = EXCLUDED.completed_workouts,
                    current_track = EXCLUDED.current_track,
                    last_activity_at = NOW()
            ''', (str(user_account_id), norm_uni, norm_char, norm_mode, journey_workouts_count, next_track_key))

            cursor.execute('''
                SELECT id, user_id, universe, character_id, mode, completed_workouts, current_track, last_activity_at, created_at
                FROM public.training_journeys
                WHERE user_id = %s AND universe = %s AND character_id = %s AND mode = %s
            ''', (str(user_account_id), norm_uni, norm_char, norm_mode))
            journey_row = cursor.fetchone()
            journey_dict = dict(journey_row) if journey_row else {}

            profile_data = {
                'selectedUniverse': norm_uni,
                'selectedCharacter': norm_char,
                'strategyGoal': norm_mode,
                'age': age,
                'height': height,
                'weight': weight,
                'medicalHistory': profile_row.get('medical_history') or 'None',
                'specialPreferences': profile_row.get('special_preferences') or 'None',
                'user_id': str(user_account_id),
                'completed_workouts_count': journey_workouts_count,
            }
            next_workout_data = generate_custom_routine(profile_data, completed_workouts_count=journey_workouts_count)
            new_track = next_workout_data.get('daily_track', 'track_a')

            current_streak = calculate_streak(user_account_id)

            response_payload = {
                "success": True,
                "status": "success",
                "new_track": new_track,
                "track": new_track,
                "exp": exp_earned,
                "exp_earned": exp_earned,
                "exp_gained": exp_earned,
                "new_exp": exp_earned,
                "total_exp": total_exp,
                "current_grade": current_grade,
                "xp_to_next_level": xp_to_next_level,
                "current_streak": current_streak,
                "completed_sessions": completed_workouts_count,
                "completed_workouts_count": completed_workouts_count,
                "journey_completed_count": journey_workouts_count,
                "journey": format_journey_dict(journey_dict, is_active=True),
                "workout_data": next_workout_data,
                "message": f"Workout completed! Claimed +{exp_earned} EXP."
            }

            if idempotency_key:
                import json
                cursor.execute('''
                    INSERT INTO public.idempotency_keys (
                        idempotency_key, user_id, endpoint, response_body, status_code
                    ) VALUES (%s, %s, %s, %s::jsonb, %s)
                    ON CONFLICT (idempotency_key) DO NOTHING
                ''', (str(idempotency_key), str(user_account_id), '/api/complete-workout', json.dumps(response_payload), 200))

            conn.commit()
            conn.close()

            return jsonify(response_payload), 200

        # SQLite Branch
        conn.isolation_level = None
        conn.execute('BEGIN IMMEDIATE')

        user_account = cursor.execute('SELECT * FROM users WHERE id = ?', (user_account_id,)).fetchone()
        user = cursor.execute('SELECT * FROM user_profiles WHERE username = ? ORDER BY id DESC LIMIT 1', (username,)).fetchone()

        age = user['age'] if user else (user_account['age'] or 25)
        weight = user['weight_kg'] if user else (user_account['weight'] or 70.0)
        height = user['height_cm'] if user else (user_account['height'] or 175.0)
        current_grade = user_account['current_grade'] or (user['current_grade'] if user else 'Grade 4')
        current_total_exp = int(user_account['total_exp'] or 0)

        # ------------------------------------------------------------------
        # CRITICAL: 24-HOUR WORKOUT RESTRICTION ENFORCEMENT
        # Authoritative database check on persisted workout history
        # ------------------------------------------------------------------
        latest_history = cursor.execute('''
            SELECT timestamp, (julianday('now') - julianday(timestamp)) * 24.0 AS hours_elapsed
            FROM workout_history
            WHERE user_id = ?
            ORDER BY id DESC LIMIT 1
        ''', (user_account_id,)).fetchone()

        last_hours_elapsed = None
        if latest_history and latest_history['hours_elapsed'] is not None:
            last_hours_elapsed = float(latest_history['hours_elapsed'])
        elif user and user['last_workout_logged_at']:
            try:
                raw_time = str(user['last_workout_logged_at']).replace('Z', '+00:00')
                last_time = datetime.fromisoformat(raw_time)
                if last_time.tzinfo is None:
                    last_time = last_time.replace(tzinfo=timezone.utc)
                now_utc = datetime.now(timezone.utc)
                last_hours_elapsed = (now_utc - last_time).total_seconds() / 3600.0
            except Exception:
                last_hours_elapsed = None

        if last_hours_elapsed is not None and last_hours_elapsed < 24.0:
            conn.execute('ROLLBACK')
            conn.close()
            remaining_hours = max(0.0, 24.0 - last_hours_elapsed)
            hours = int(remaining_hours)
            minutes = int((remaining_hours - hours) * 60)
            return jsonify({
                "success": False,
                "status": "locked",
                "message": f"Daily training cap reached! You have already registered a workout within the last 24 hours. Recovery is mandatory before your next training arc. Cooldown active for {hours}h {minutes}m.",
                "time_remaining_seconds": int(remaining_hours * 3600),
                "total_exp": current_total_exp,
                "current_grade": current_grade,
                "exp_earned": 0,
                "exp": 0
            }), 200

        norm_char = normalize_character_id(character_id)
        norm_mode = normalize_mode_id(paradigm)
        norm_uni = normalize_universe_id(user['selected_universe'] if user else None, norm_char)

        # Enforce strict sequential track progression server-side
        current_journey_count = cursor.execute('''
            SELECT COUNT(*) FROM workout_history
            WHERE user_id = ? AND character_id = ? AND paradigm = ?
        ''', (user_account_id, norm_char, norm_mode)).fetchone()[0]
        _, expected_track, expected_track_name = get_track_for_count(norm_char, norm_mode, current_journey_count)

        if requested_track is not None and requested_track != expected_track:
            conn.execute('ROLLBACK')
            conn.close()
            return jsonify({
                "success": False,
                "status": "invalid_track",
                "message": f"Track progression is sequential. Your current scheduled track is {expected_track_name} ({expected_track}).",
                "expected_track": expected_track,
                "expected_track_name": expected_track_name,
            }), 400

        # Unlocked: Award EXP and persist completed session atomically
        total_exp = current_total_exp + exp_earned
        current_grade, xp_to_next_level = calculate_grade_from_exp(total_exp)

        if user:
            cursor.execute('''
                UPDATE user_profiles
                SET total_exp = ?,
                    current_grade = ?,
                    weekly_workout_count = COALESCE(weekly_workout_count, 0) + 1,
                    last_workout_logged_at = CURRENT_TIMESTAMP
                WHERE id = ?
            ''', (
                total_exp,
                current_grade,
                user['id']
            ))

        cursor.execute('''
            UPDATE users
            SET total_exp = ?,
                current_grade = ?
            WHERE id = ?
        ''', (
            total_exp,
            current_grade,
            user_account_id
        ))

        cursor.execute('''
            INSERT INTO workout_history (
                user_id, character_id, paradigm, sets_completed, exp_earned, timestamp
            ) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ''', (
            user_account_id,
            character_id,
            paradigm,
            sets_completed,
            exp_earned
        ))

        completed_workouts_count = cursor.execute(
            'SELECT COUNT(*) FROM workout_history WHERE user_id = ?',
            (user_account_id,)
        ).fetchone()[0]

        # Authoritative count of completed workouts for THIS character/mode journey
        journey_workouts_count = cursor.execute('''
            SELECT COUNT(*) FROM workout_history
            WHERE user_id = ? AND character_id = ? AND paradigm = ?
        ''', (user_account_id, norm_char, norm_mode)).fetchone()[0]

        _, next_track_key, _ = get_track_for_count(norm_char, norm_mode, journey_workouts_count)

        cursor.execute('''
            INSERT INTO training_journeys (
                user_id, universe, character_id, mode, completed_workouts, current_track, last_activity_at
            ) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(user_id, universe, character_id, mode) DO UPDATE SET
                completed_workouts = excluded.completed_workouts,
                current_track = excluded.current_track,
                last_activity_at = CURRENT_TIMESTAMP
        ''', (user_account_id, norm_uni, norm_char, norm_mode, journey_workouts_count, next_track_key))

        journey_row = cursor.execute('''
            SELECT id, user_id, universe, character_id, mode, completed_workouts, current_track, last_activity_at, created_at
            FROM training_journeys
            WHERE user_id = ? AND universe = ? AND character_id = ? AND mode = ?
        ''', (user_account_id, norm_uni, norm_char, norm_mode)).fetchone()

        if isinstance(journey_row, sqlite3.Row):
            journey_dict = dict(journey_row)
        elif journey_row:
            cols = ['id', 'user_id', 'universe', 'character_id', 'mode', 'completed_workouts', 'current_track', 'last_activity_at', 'created_at']
            journey_dict = dict(zip(cols, journey_row))
        else:
            journey_dict = {}

        profile_data = {
            'selectedUniverse': norm_uni,
            'selectedCharacter': norm_char,
            'strategyGoal': norm_mode,
            'age': age,
            'height': height,
            'weight': weight,
            'medicalHistory': user['medical_history'] if user else 'None',
            'specialPreferences': user['special_preferences'] if user else 'None',
            'user_id': user_account_id,
            'completed_workouts_count': journey_workouts_count,
        }
        next_workout_data = generate_custom_routine(profile_data, completed_workouts_count=journey_workouts_count)
        new_track = next_workout_data.get('daily_track', 'track_a')

        current_streak = calculate_streak(user_account_id)

        response_payload = {
            "success": True,
            "status": "success",
            "new_track": new_track,
            "track": new_track,
            "exp": exp_earned,
            "exp_earned": exp_earned,
            "exp_gained": exp_earned,
            "new_exp": exp_earned,
            "total_exp": total_exp,
            "current_grade": current_grade,
            "xp_to_next_level": xp_to_next_level,
            "current_streak": current_streak,
            "completed_sessions": completed_workouts_count,
            "completed_workouts_count": completed_workouts_count,
            "journey_completed_count": journey_workouts_count,
            "journey": format_journey_dict(journey_dict, is_active=True),
            "workout_data": next_workout_data,
            "message": f"Workout completed! Claimed +{exp_earned} EXP."
        }

        if idempotency_key:
            import json
            cursor.execute('''
                INSERT OR REPLACE INTO idempotency_keys (
                    idempotency_key, user_id, endpoint, response_body, status_code
                ) VALUES (?, ?, ?, ?, ?)
            ''', (str(idempotency_key), user_account_id, '/api/complete-workout', json.dumps(response_payload), 200))

        conn.execute('COMMIT')
        conn.close()

        return jsonify(response_payload), 200

    except Exception as e:
        if conn:
            try:
                if db.is_postgres():
                    conn.rollback()
                else:
                    conn.execute('ROLLBACK')
                conn.close()
            except Exception:
                pass
        logging.error(f"[API Error] in /api/complete-workout: {str(e)}")
        return jsonify({"success": False, "status": "error", "message": "An error occurred while processing your request."}), 500


@app.route('/api/workout-history', methods=['GET'])
def get_workout_history():
    try:
        ensure_database_tables()

        conn = get_db_connection()
        if db.is_sqlite():
            conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        auth_user = resolve_request_user(cursor)
        if not auth_user:
            conn.close()
            return jsonify({"status": "error", "message": "Unauthorized"}), 401

        # Check for user spoofing via query parameters
        param_uid = request.args.get('user_id')
        if param_uid and str(param_uid) != str(auth_user['id']):
            conn.close()
            return jsonify({"status": "error", "message": "Forbidden: Cannot access another user's workout history"}), 403

        param_uname = request.args.get('username')
        if param_uname and str(param_uname) != str(auth_user['username']):
            conn.close()
            return jsonify({"status": "error", "message": "Forbidden: Cannot access another user's workout history"}), 403

        param_char = request.args.get('character')
        norm_char_filter = normalize_character_id(param_char) if param_char else None

        if db.is_postgres():
            if norm_char_filter:
                cursor.execute('''
                    SELECT id, user_id, character_id, paradigm, sets_completed, exp_earned, timestamp
                    FROM public.workout_history
                    WHERE user_id = %s AND character_id = %s
                    ORDER BY timestamp DESC
                ''', (str(auth_user['id']), norm_char_filter))
            else:
                cursor.execute('''
                    SELECT id, user_id, character_id, paradigm, sets_completed, exp_earned, timestamp
                    FROM public.workout_history
                    WHERE user_id = %s
                    ORDER BY timestamp DESC
                ''', (str(auth_user['id']),))
            rows = cursor.fetchall()
            history = []
            for row in rows:
                character_id = row['character_id']
                character_name = CHARACTER_DISPLAY_NAMES.get(character_id, character_id)
                paradigm = row['paradigm']
                sets_completed = row['sets_completed']
                exp_earned = row['exp_earned']
                timestamp = str(row['timestamp'])

                history.append({
                    "id": row['id'],
                    "user_id": row['user_id'],
                    "character_id": character_id,
                    "character_name": character_name,
                    "paradigm": paradigm,
                    "sets_completed": sets_completed,
                    "exp_earned": exp_earned,
                    "timestamp": timestamp,
                    "summary": f"{character_name} completed {sets_completed} sets via {paradigm} and earned {exp_earned} EXP."
                })

            conn.close()
            return jsonify(history), 200

        if norm_char_filter:
            rows = cursor.execute('''
                SELECT id, user_id, character_id, paradigm, sets_completed, exp_earned, timestamp
                FROM workout_history
                WHERE user_id = ? AND character_id = ?
                ORDER BY timestamp DESC
            ''', (auth_user['id'], norm_char_filter)).fetchall()
        else:
            rows = cursor.execute('''
                SELECT id, user_id, character_id, paradigm, sets_completed, exp_earned, timestamp
                FROM workout_history
                WHERE user_id = ?
                ORDER BY timestamp DESC
            ''', (auth_user['id'],)).fetchall()

        history = []
        for row in rows:
            character_id = row['character_id']
            character_name = CHARACTER_DISPLAY_NAMES.get(character_id, character_id)
            paradigm = row['paradigm']
            sets_completed = row['sets_completed']
            exp_earned = row['exp_earned']
            timestamp = row['timestamp']

            history.append({
                "id": row['id'],
                "user_id": row['user_id'],
                "character_id": character_id,
                "character_name": character_name,
                "paradigm": paradigm,
                "sets_completed": sets_completed,
                "exp_earned": exp_earned,
                "timestamp": timestamp,
                "summary": f"{character_name} completed {sets_completed} sets via {paradigm} and earned {exp_earned} EXP."
            })

        conn.close()
        return jsonify(history), 200

    except Exception as e:
        logging.error(f"[API Error] in /api/workout-history: {str(e)}")
        return jsonify({"status": "error", "message": "An error occurred while processing your request."}), 500


@app.route('/api/progression', methods=['GET'])
def get_progression():
    """Returns canonical rank ladder and progression telemetry for the authenticated user."""
    conn = None
    try:
        ensure_database_tables()
        conn = get_db_connection()
        if db.is_sqlite():
            conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        auth_user = resolve_request_user(cursor)
        if not auth_user:
            conn.close()
            return jsonify({"status": "error", "message": "Unauthorized"}), 401

        param_uid = request.args.get('user_id')
        if param_uid and str(param_uid) != str(auth_user['id']):
            conn.close()
            return jsonify({"status": "error", "message": "Forbidden: Cannot access another user's progression"}), 403

        is_new_user = isinstance(auth_user, dict) and bool(auth_user.get('is_new'))
        if is_new_user:
            total_exp = 0
            weekly_count = 0
            current_streak = 0
        else:
            user_id = auth_user['id']
            if db.is_postgres():
                total_exp = int(auth_user.get('total_exp') or 0)
            else:
                acc = cursor.execute('SELECT total_exp FROM users WHERE id = ?', (user_id,)).fetchone()
                total_exp = int(acc['total_exp'] or 0) if acc else 0
            weekly_count, _ = get_user_workout_meta(cursor, user_id)
            current_streak = calculate_streak(user_id)

        conn.close()

        current_grade, to_next_rank = calculate_grade_from_exp(total_exp)
        rank_idx = next(
            (i for i, r in enumerate(CANONICAL_RANKS) if r['tag'] == current_grade),
            0,
        )
        rank_info = CANONICAL_RANKS[rank_idx]
        floor = rank_info['floor']
        ceil = rank_info['ceil']
        exp_in_tier = max(0, total_exp - floor)
        if ceil is None:
            tier_span = None
            progress_pct = 100
        else:
            tier_span = ceil - floor
            progress_pct = max(0, min(100, round((exp_in_tier / tier_span) * 100)))

        return jsonify({
            "status": "success",
            "total_exp": total_exp,
            "current_grade": current_grade,
            "weekly_count": weekly_count,
            "current_streak": current_streak,
            "floor": floor,
            "ceil": ceil,
            "exp_in_tier": exp_in_tier,
            "tier_span": tier_span,
            "to_next_rank": to_next_rank,
            "progress_pct": progress_pct,
            "current_rank_index": rank_idx,
            "ranks": CANONICAL_RANKS,
        }), 200
    except Exception as e:
        if conn:
            try:
                conn.close()
            except Exception:
                pass
        logging.error(f"[API Error] in /api/progression: {str(e)}")
        return jsonify({"status": "error", "message": "An error occurred while processing your request."}), 500


@app.route('/api/fatigue', methods=['GET'])
def get_fatigue():
    """Returns ACWR fatigue status and 28-day rolling acute/chronic series."""
    conn = None
    try:
        ensure_database_tables()
        conn = get_db_connection()
        if db.is_sqlite():
            conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        auth_user = resolve_request_user(cursor)
        if not auth_user:
            conn.close()
            return jsonify({"status": "error", "message": "Unauthorized"}), 401

        param_uid = request.args.get('user_id')
        if param_uid and str(param_uid) != str(auth_user['id']):
            conn.close()
            return jsonify({"status": "error", "message": "Forbidden: Cannot access another user's fatigue data"}), 403

        is_new_user = isinstance(auth_user, dict) and bool(auth_user.get('is_new'))
        if is_new_user:
            conn.close()
            now_utc = datetime.now(timezone.utc)
            empty_series = [
                {"day": (now_utc - timedelta(days=i)).strftime('%Y-%m-%d'), "acute": 0, "chronic": 0}
                for i in range(27, -1, -1)
            ]
            return jsonify({
                "status": "success",
                "fatigue_status": "OPTIMAL",
                "ratio": 1.0,
                "message": "Baseline established. Body is fully adapted and ready to train.",
                "series": empty_series,
                "total_logs": 0,
                "acute_volume": 0,
                "chronic_volume": 0,
                "data_source": "baseline",
            }), 200

        user_id = auth_user['id']
        now_utc = datetime.now(timezone.utc)

        # Prefer granular workout_logs (weight_kg * reps_completed) when available
        entries = []
        data_source = "workout_logs"
        try:
            if db.is_postgres():
                cursor.execute('''
                    SELECT log_date::text AS dt, COALESCE(SUM(reps_completed * weight_kg), 0) AS vol
                    FROM public.workout_logs
                    WHERE user_id = %s AND log_date >= CURRENT_DATE - INTERVAL '35 days'
                    GROUP BY log_date
                ''', (str(user_id),))
                rows = cursor.fetchall()
                entries = [
                    (datetime.strptime(str(r['dt'])[:10], '%Y-%m-%d').replace(tzinfo=timezone.utc), float(r['vol'] or 0))
                    for r in rows
                ]
            else:
                rows = cursor.execute('''
                    SELECT DATE(log_date) AS dt, COALESCE(SUM(reps_completed * weight_kg), 0) AS vol
                    FROM workout_logs
                    WHERE user_id = ? AND DATE(log_date) >= DATE('now', '-35 days')
                    GROUP BY DATE(log_date)
                ''', (user_id,)).fetchall()
                entries = [
                    (datetime.strptime(str(r[0])[:10], '%Y-%m-%d').replace(tzinfo=timezone.utc), float(r[1] or 0))
                    for r in rows if r[0]
                ]
        except Exception:
            safe_cursor_rollback(cursor)
            entries = []

        # Count authoritative workout_history sessions for total_logs & fallback load series
        total_logs = 0
        history_entries = []
        if db.is_postgres():
            cursor.execute('''
                SELECT COUNT(*) FROM public.workout_history WHERE user_id = %s
            ''', (str(user_id),))
            total_logs = int(extract_scalar(cursor.fetchone(), default=0) or 0)
            if not entries:
                cursor.execute('''
                    SELECT timestamp, sets_completed FROM public.workout_history
                    WHERE user_id = %s AND timestamp >= NOW() - INTERVAL '35 days'
                ''', (str(user_id),))
                for r in cursor.fetchall():
                    ts_iso = to_iso_utc(r['timestamp'])
                    if ts_iso:
                        dt = datetime.fromisoformat(ts_iso.replace('Z', '+00:00'))
                        history_entries.append((dt, float((r['sets_completed'] or 0) * 200)))
        else:
            total_logs = int(cursor.execute(
                'SELECT COUNT(*) FROM workout_history WHERE user_id = ?', (user_id,)
            ).fetchone()[0] or 0)
            if not entries:
                for r in cursor.execute('''
                    SELECT timestamp, sets_completed FROM workout_history
                    WHERE user_id = ? AND datetime(timestamp) >= datetime('now', '-35 days')
                ''', (user_id,)).fetchall():
                    ts_iso = to_iso_utc(r[0])
                    if ts_iso:
                        dt = datetime.fromisoformat(ts_iso.replace('Z', '+00:00'))
                        history_entries.append((dt, float((r[1] or 0) * 200)))

        conn.close()
        conn = None

        if not entries and history_entries:
            entries = history_entries
            data_source = "workout_history_estimate"

        # Build 28-day rolling ACWR series
        series = []
        for i in range(27, -1, -1):
            end_dt = now_utc - timedelta(days=i)
            acute_win = sum(vol for dt, vol in entries if (end_dt - timedelta(days=7)) <= dt <= end_dt)
            chronic_win = sum(vol for dt, vol in entries if (end_dt - timedelta(days=28)) <= dt <= end_dt) / 4.0
            series.append({
                "day": end_dt.strftime('%Y-%m-%d'),
                "acute": round(acute_win),
                "chronic": round(chronic_win),
            })

        acute_volume = round(sum(vol for dt, vol in entries if (now_utc - timedelta(days=7)) <= dt <= now_utc))
        chronic_volume = round(sum(vol for dt, vol in entries if (now_utc - timedelta(days=28)) <= dt <= now_utc))

        if data_source == "workout_logs":
            base_fatigue = calculate_fatigue_status(user_id)
            ratio = float(base_fatigue.get("ratio", 1.0))
            fatigue_status = base_fatigue.get("status", "OPTIMAL")
            message = base_fatigue.get("message", "Baseline established. Body is fully adapted and ready to train.")
        else:
            chronic_avg = chronic_volume / 4.0
            if chronic_avg == 0:
                ratio = 1.0
                fatigue_status = "OPTIMAL"
                message = "Baseline established. Body is fully adapted and ready to train."
            else:
                ratio = round(acute_volume / chronic_avg, 2)
                if ratio < 0.8:
                    fatigue_status = "UNDER_TRAINING"
                    message = "Fatigue is low, but volume dropped. Time to scale up intensity to prevent detraining."
                elif ratio <= 1.3:
                    fatigue_status = "OPTIMAL"
                    message = "Sweet spot achieved. Workload is perfectly balanced. Prime state to push for a new PR."
                elif ratio <= 1.5:
                    fatigue_status = "HIGH_FATIGUE"
                    message = "Workload climbing fast. Fatigue accumulation is out-pacing recovery. Focus on deep rest cycles."
                else:
                    fatigue_status = "DANGER_ZONE"
                    message = "CRITICAL OVER-TRAINING. Workload spike detected. Deload immediately to protect against systemic breakdown."

        return jsonify({
            "status": "success",
            "fatigue_status": fatigue_status,
            "ratio": ratio,
            "message": message,
            "series": series,
            "total_logs": total_logs,
            "acute_volume": acute_volume,
            "chronic_volume": chronic_volume,
            "data_source": data_source,
        }), 200
    except Exception as e:
        if conn:
            try:
                conn.close()
            except Exception:
                pass
        logging.error(f"[API Error] in /api/fatigue: {str(e)}")
        return jsonify({"status": "error", "message": "An error occurred while processing your request."}), 500


@app.route('/api/journeys', methods=['GET'])
def get_user_journeys():
    try:
        ensure_database_tables()
        conn = get_db_connection()
        if db.is_sqlite():
            conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        user = resolve_request_user(cursor)
        if not user:
            conn.close()
            return jsonify({"status": "error", "message": "Unauthorized"}), 401

        # Check for user spoofing via query parameters
        param_uid = request.args.get('user_id')
        if param_uid and str(param_uid) != str(user['id']):
            conn.close()
            return jsonify({"status": "error", "message": "Forbidden: Cannot access another user's journeys"}), 403

        param_uname = request.args.get('username')
        if param_uname and str(param_uname) != str(user['username']):
            conn.close()
            return jsonify({"status": "error", "message": "Forbidden: Cannot access another user's journeys"}), 403

        if db.is_postgres():
            active_char = normalize_character_id(user.get('selected_character')) if user.get('selected_character') else None
            active_mode = normalize_mode_id(user.get('training_strategy')) if user.get('training_strategy') else None

            cursor.execute('''
                SELECT * FROM public.training_journeys
                WHERE user_id = %s
                ORDER BY last_activity_at DESC, id DESC
            ''', (str(user['id']),))
            rows = cursor.fetchall()

            journeys = []
            for r in rows:
                cursor.execute('''
                    SELECT COUNT(*) FROM public.workout_history
                    WHERE user_id = %s AND character_id = %s AND paradigm = %s
                ''', (str(user['id']), r['character_id'], r['mode']))
                wh_count = extract_scalar(cursor.fetchone())

                if wh_count != r['completed_workouts']:
                    _, t_track, _ = get_track_for_count(r['character_id'], r['mode'], wh_count)
                    cursor.execute('''
                        UPDATE public.training_journeys
                        SET completed_workouts = %s, current_track = %s
                        WHERE id = %s
                    ''', (wh_count, t_track, r['id']))
                    conn.commit()
                    cursor.execute('SELECT * FROM public.training_journeys WHERE id = %s', (r['id'],))
                    r = cursor.fetchone()

                is_active = (r['character_id'] == active_char and r['mode'] == active_mode)
                journeys.append(format_journey_dict(r, is_active=is_active))

            conn.close()
            return jsonify({
                "status": "success",
                "journeys": journeys,
                "count": len(journeys)
            }), 200

        # Get latest active profile to know current character & mode
        active_profile = cursor.execute(
            'SELECT * FROM user_profiles WHERE username = ? ORDER BY id DESC LIMIT 1',
            (user['username'],)
        ).fetchone()

        active_char = normalize_character_id(active_profile['selected_character']) if active_profile else None
        active_mode = normalize_mode_id(active_profile['training_strategy']) if active_profile else None

        rows = cursor.execute('''
            SELECT * FROM training_journeys
            WHERE user_id = ?
            ORDER BY datetime(last_activity_at) DESC, id DESC
        ''', (user['id'],)).fetchall()

        journeys = []
        for r in rows:
            # Synchronize completed_workouts with authoritative workout_history
            wh_count = cursor.execute('''
                SELECT COUNT(*) FROM workout_history
                WHERE user_id = ? AND character_id = ? AND paradigm = ?
            ''', (user['id'], r['character_id'], r['mode'])).fetchone()[0]

            if wh_count != r['completed_workouts']:
                _, t_track, _ = get_track_for_count(r['character_id'], r['mode'], wh_count)
                cursor.execute('''
                    UPDATE training_journeys
                    SET completed_workouts = ?, current_track = ?
                    WHERE id = ?
                ''', (wh_count, t_track, r['id']))
                conn.commit()
                r = cursor.execute('SELECT * FROM training_journeys WHERE id = ?', (r['id'],)).fetchone()

            is_active = (r['character_id'] == active_char and r['mode'] == active_mode)
            journeys.append(format_journey_dict(r, is_active=is_active))

        conn.close()
        return jsonify({
            "status": "success",
            "journeys": journeys,
            "count": len(journeys)
        }), 200

    except Exception as e:
        logging.error(f"[API Error] in /api/journeys: {str(e)}")
        return jsonify({"status": "error", "message": "An error occurred while processing your request."}), 500


@app.route('/api/journeys/start', methods=['POST'])
def start_or_get_journey():
    try:
        ensure_database_tables()
        data = request.get_json(silent=True) or {}

        conn = get_db_connection()
        if db.is_sqlite():
            conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        user = resolve_request_user(cursor)
        if not user:
            conn.close()
            return jsonify({"status": "error", "message": "Unauthorized"}), 401

        # Prevent user identity spoofing
        client_uid = data.get('user_id') or data.get('userId')
        if client_uid and str(client_uid) != str(user['id']):
            conn.close()
            return jsonify({"status": "error", "message": "Forbidden: Cannot start journeys for another user"}), 403

        raw_char = data.get('character') or data.get('character_id') or data.get('selectedCharacter') or 'toji'
        char_key = normalize_character_id(raw_char)
        raw_uni = data.get('universe') or data.get('selectedUniverse')
        uni_key = normalize_universe_id(raw_uni, char_key)
        raw_mode = data.get('mode') or data.get('strategy') or data.get('strategyGoal') or 'train-like'
        mode_key = normalize_mode_id(raw_mode)

        if db.is_postgres():
            journey_row, completed_count = get_or_create_journey(cursor, str(user['id']), uni_key, char_key, mode_key)

            cursor.execute('''
                UPDATE public.profiles
                SET selected_universe = %s, selected_character = %s, training_strategy = %s, updated_at = NOW()
                WHERE id = %s
            ''', (uni_key, char_key, mode_key, str(user['id'])))

            profile_data = {
                'selectedUniverse': uni_key,
                'selectedCharacter': char_key,
                'strategyGoal': mode_key,
                'age': user.get('age') or 25,
                'height': user.get('height_cm') or 175.0,
                'weight': user.get('weight_kg') or 70.0,
                'medicalHistory': data.get('medicalHistory', 'None'),
                'specialPreferences': data.get('specialPreferences', 'None'),
                'user_id': str(user['id']),
                'completed_workouts_count': completed_count,
            }
            routine_payload = generate_custom_routine(profile_data, completed_workouts_count=completed_count)

            conn.commit()
            conn.close()

            formatted = format_journey_dict(journey_row, is_active=True)
            return jsonify({
                "status": "success",
                "journey": formatted,
                "workout_data": routine_payload
            }), 200

        journey_row, completed_count = get_or_create_journey(cursor, user['id'], uni_key, char_key, mode_key)

        # Update or insert active profile for this user
        cursor.execute('''
            INSERT INTO user_profiles (
                username, selected_universe, selected_character, training_strategy,
                age, height_cm, weight_kg, medical_history, special_preferences,
                total_exp, current_grade, weekly_workout_count, last_workout_logged_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL)
        ''', (
            user['username'], uni_key, char_key, mode_key,
            user['age'], user['height'], user['weight'],
            data.get('medicalHistory', 'None'), data.get('specialPreferences', 'None'),
            user['total_exp'], user['current_grade']
        ))

        profile_data = {
            'selectedUniverse': uni_key,
            'selectedCharacter': char_key,
            'strategyGoal': mode_key,
            'age': user['age'],
            'height': user['height'],
            'weight': user['weight'],
            'medicalHistory': data.get('medicalHistory', 'None'),
            'specialPreferences': data.get('specialPreferences', 'None'),
            'user_id': user['id'],
            'completed_workouts_count': completed_count,
        }
        routine_payload = generate_custom_routine(profile_data, completed_workouts_count=completed_count)

        conn.commit()
        conn.close()

        formatted = format_journey_dict(journey_row, is_active=True)
        return jsonify({
            "status": "success",
            "journey": formatted,
            "workout_data": routine_payload
        }), 200

    except Exception as e:
        logging.error(f"[API Error] in /api/journeys/start: {str(e)}")
        return jsonify({"status": "error", "message": "An error occurred while processing your request."}), 500


@app.route('/api/journeys/resume', methods=['POST'])
def resume_journey():
    try:
        ensure_database_tables()
        data = request.get_json(silent=True) or {}

        conn = get_db_connection()
        if db.is_sqlite():
            conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        user = resolve_request_user(cursor)
        if not user:
            conn.close()
            return jsonify({"status": "error", "message": "Unauthorized"}), 401

        # Prevent user identity spoofing
        client_uid = data.get('user_id') or data.get('userId')
        if client_uid and str(client_uid) != str(user['id']):
            conn.close()
            return jsonify({"status": "error", "message": "Forbidden: Cannot access another user's journey"}), 403

        if db.is_postgres():
            journey_id = data.get('journey_id') or data.get('id')
            journey_row = None

            if journey_id:
                try:
                    cursor.execute('SELECT * FROM public.training_journeys WHERE id = %s', (int(journey_id),))
                    existing_j = cursor.fetchone()
                    if existing_j and str(existing_j['user_id']) != str(user['id']):
                        conn.close()
                        return jsonify({"status": "error", "message": "Forbidden: Cannot access another user's journey"}), 403
                    journey_row = existing_j
                except (ValueError, TypeError):
                    journey_row = None

            if not journey_row:
                raw_char = data.get('character') or data.get('character_id') or data.get('selectedCharacter')
                raw_mode = data.get('mode') or data.get('strategy') or data.get('strategyGoal')
                if raw_char:
                    char_key = normalize_character_id(raw_char)
                    mode_key = normalize_mode_id(raw_mode)
                    raw_uni = data.get('universe') or data.get('selectedUniverse')
                    uni_key = normalize_universe_id(raw_uni, char_key)
                    journey_row, _ = get_or_create_journey(cursor, str(user['id']), uni_key, char_key, mode_key)

            if not journey_row:
                conn.close()
                return jsonify({"status": "error", "message": "Journey not found"}), 404

            char_key = journey_row['character_id']
            uni_key = journey_row['universe']
            mode_key = journey_row['mode']

            cursor.execute('''
                SELECT COUNT(*) FROM public.workout_history
                WHERE user_id = %s AND character_id = %s AND paradigm = %s
            ''', (str(user['id']), char_key, mode_key))
            completed_count = extract_scalar(cursor.fetchone())

            _, current_track, _ = get_track_for_count(char_key, mode_key, completed_count)

            cursor.execute('''
                UPDATE public.training_journeys
                SET completed_workouts = %s, current_track = %s, last_activity_at = NOW()
                WHERE id = %s
            ''', (completed_count, current_track, journey_row['id']))

            cursor.execute('''
                UPDATE public.profiles
                SET selected_universe = %s, selected_character = %s, training_strategy = %s, updated_at = NOW()
                WHERE id = %s
            ''', (uni_key, char_key, mode_key, str(user['id'])))

            profile_data = {
                'selectedUniverse': uni_key,
                'selectedCharacter': char_key,
                'strategyGoal': mode_key,
                'age': user.get('age') or 25,
                'height': user.get('height_cm') or 175.0,
                'weight': user.get('weight_kg') or 70.0,
                'medicalHistory': 'None',
                'specialPreferences': 'None',
                'user_id': str(user['id']),
                'completed_workouts_count': completed_count,
            }
            routine_payload = generate_custom_routine(profile_data, completed_workouts_count=completed_count)

            conn.commit()
            cursor.execute('SELECT * FROM public.training_journeys WHERE id = %s', (journey_row['id'],))
            journey_row = cursor.fetchone()
            conn.close()

            formatted = format_journey_dict(journey_row, is_active=True)
            return jsonify({
                "status": "success",
                "journey": formatted,
                "workout_data": routine_payload
            }), 200

        journey_id = data.get('journey_id') or data.get('id')
        journey_row = None

        if journey_id:
            try:
                existing_j = cursor.execute('SELECT user_id FROM training_journeys WHERE id = ?', (int(journey_id),)).fetchone()
                if existing_j and existing_j['user_id'] != user['id']:
                    conn.close()
                    return jsonify({"status": "error", "message": "Forbidden: Cannot access another user's journey"}), 403

                journey_row = cursor.execute('''
                    SELECT * FROM training_journeys WHERE id = ? AND user_id = ?
                ''', (int(journey_id), user['id'])).fetchone()
            except (ValueError, TypeError):
                journey_row = None

        if not journey_row:
            raw_char = data.get('character') or data.get('character_id') or data.get('selectedCharacter')
            raw_mode = data.get('mode') or data.get('strategy') or data.get('strategyGoal')
            if raw_char:
                char_key = normalize_character_id(raw_char)
                mode_key = normalize_mode_id(raw_mode)
                raw_uni = data.get('universe') or data.get('selectedUniverse')
                uni_key = normalize_universe_id(raw_uni, char_key)
                journey_row, _ = get_or_create_journey(cursor, user['id'], uni_key, char_key, mode_key)

        if not journey_row:
            conn.close()
            return jsonify({"status": "error", "message": "Journey not found"}), 404

        char_key = journey_row['character_id']
        uni_key = journey_row['universe']
        mode_key = journey_row['mode']

        completed_count = cursor.execute('''
            SELECT COUNT(*) FROM workout_history
            WHERE user_id = ? AND character_id = ? AND paradigm = ?
        ''', (user['id'], char_key, mode_key)).fetchone()[0]

        _, current_track, _ = get_track_for_count(char_key, mode_key, completed_count)

        cursor.execute('''
            UPDATE training_journeys
            SET completed_workouts = ?, current_track = ?, last_activity_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (completed_count, current_track, journey_row['id']))

        cursor.execute('''
            INSERT INTO user_profiles (
                username, selected_universe, selected_character, training_strategy,
                age, height_cm, weight_kg, medical_history, special_preferences,
                total_exp, current_grade
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'None', 'None', ?, ?)
        ''', (
            user['username'], uni_key, char_key, mode_key,
            user['age'], user['height'], user['weight'],
            user['total_exp'], user['current_grade']
        ))

        profile_data = {
            'selectedUniverse': uni_key,
            'selectedCharacter': char_key,
            'strategyGoal': mode_key,
            'age': user['age'],
            'height': user['height'],
            'weight': user['weight'],
            'medicalHistory': 'None',
            'specialPreferences': 'None',
            'user_id': user['id'],
            'completed_workouts_count': completed_count,
        }
        routine_payload = generate_custom_routine(profile_data, completed_workouts_count=completed_count)

        conn.commit()
        journey_row = cursor.execute('SELECT * FROM training_journeys WHERE id = ?', (journey_row['id'],)).fetchone()
        conn.close()

        formatted = format_journey_dict(journey_row, is_active=True)
        return jsonify({
            "status": "success",
            "journey": formatted,
            "workout_data": routine_payload
        }), 200

    except Exception as e:
        logging.error(f"[API Error] in /api/journeys/resume: {str(e)}")
        return jsonify({"status": "error", "message": "An error occurred while processing your request."}), 500


@app.route('/api/dev/reset-today', methods=['POST'])
def dev_reset_today():
    """
    DEVELOPER UTILITY: Bypasses the training cap and ACWR restrictions by 
    purging today's training log entries.
    Scoped strictly to the authenticated user.
    """
    is_production = os.environ.get("FLASK_ENV") == "production" or os.environ.get("VERCEL") == "1"
    if is_production:
        return jsonify({
            "status": "error",
            "message": "Dev endpoints are disabled in production."
        }), 403

    ensure_database_tables()
    conn = get_db_connection()
    if db.is_sqlite():
        conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    auth_user = resolve_request_user(cursor)
    if not auth_user:
        conn.close()
        return jsonify({"status": "error", "message": "Unauthorized"}), 401

    if db.is_postgres():
        try:
            cursor.execute(
                "DELETE FROM public.workout_logs WHERE user_id = %s AND (log_date AT TIME ZONE 'UTC')::date = CURRENT_DATE",
                (str(auth_user['id']),)
            )
            cursor.execute(
                "DELETE FROM public.workout_history WHERE user_id = %s AND (timestamp AT TIME ZONE 'UTC')::date = CURRENT_DATE",
                (str(auth_user['id']),)
            )
            conn.commit()
            conn.close()
            return jsonify({
                "status": "success",
                "message": f"Time Chamber activated. Purged today's log entries for {auth_user['username']}."
            }), 200
        except Exception as e:
            conn.close()
            logging.error(f"[API Error] in /api/dev/reset-today: {str(e)}")
            return jsonify({
                "status": "error",
                "message": "An error occurred while processing your request."
            }), 500

    today_str = datetime.now().strftime('%Y-%m-%d')

    try:
        # 1. Clear entries from the detailed workout metrics log table for this user
        cursor.execute(
            "DELETE FROM workout_logs WHERE user_id = ? AND DATE(log_date) = DATE(?)", 
            (auth_user['id'], today_str)
        )

        # 2. Clear entries from the high-level summary workout history table for this user
        cursor.execute(
            "DELETE FROM workout_history WHERE user_id = ? AND DATE(timestamp) = DATE(?)", 
            (auth_user['id'], today_str)
        )

        conn.commit()
        conn.close()

        return jsonify({
            "status": "success", 
            "message": f"Time Chamber activated. Purged today's log entries for {auth_user['username']}."
        }), 200

    except Exception as e:
        conn.close()
        logging.error(f"[API Error] in /api/dev/reset-today: {str(e)}")
        return jsonify({
            "status": "error", 
            "message": "An error occurred while processing your request."
        }), 500 


if __name__ == '__main__':
    debug_mode = os.environ.get('FLASK_DEBUG', '').lower() in ('true', '1')
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=debug_mode, port=port)

