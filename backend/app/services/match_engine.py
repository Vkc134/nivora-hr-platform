"""
AI Match Score Engine — Nexzibyte
=======================================
Pure calculation service. No DB writes. No external APIs. No ML libraries.
Designed to be completely fail-safe: always returns an int 0–100, never raises.

Weights:
    Skills Match         50%
    Experience Match     20%
    CTC Alignment        10%
    Notice Period        10%
    Profile Completeness 10%
"""

from typing import TYPE_CHECKING, Union, Any

if TYPE_CHECKING:
    from app.models import Profile, Job


def _get_val(obj: Any, key: str, default: Any = None) -> Any:
    """Helper to access both Beanie models and raw dictionaries."""
    if obj is None:
        return default
    if isinstance(obj, dict):
        return obj.get(key, default)
    return getattr(obj, key, default)


# --------------------------------------------------------------------------- #
#  Constants & Mappings                                                        #
# --------------------------------------------------------------------------- #

SKILL_SYNONYMS = {
    "reactjs": "react",
    "react.js": "react",
    "nodejs": "node",
    "node.js": "node",
    "nextjs": "next.js",
    "next.js": "next.js",
    "vuejs": "vue",
    "vue.js": "vue",
    "postgresql": "postgres",
    "mongodb": "mongo",
    "aws": "amazon web services",
    "gcp": "google cloud",
    "javascript": "js",
    "typescript": "ts",
    "python3": "python",
}

def _normalize_skill(skill: str) -> str:
    s = skill.lower().strip()
    return SKILL_SYNONYMS.get(s, s)


# --------------------------------------------------------------------------- #
#  Public API                                                                  #
# --------------------------------------------------------------------------- #

def calculate_ai_match_score(profile: Union["Profile", dict, None], job: "Job | None") -> int:
    """
    Return an integer 0–100 representing how well a candidate's profile
    matches a job posting.

    Always returns a safe integer. Never raises.
    Supports both Profile Beanie documents and raw dictionaries.
    """
    try:
        if profile is None or job is None:
            return 0

        skills_score       = _skills_score(profile, job)        # max 50
        experience_score   = _experience_score(profile, job)    # max 20
        ctc_score          = _ctc_score(profile, job)           # max 10
        notice_score       = _notice_score(profile)             # max 10
        completeness_score = _completeness_score(profile)       # max 10

        total = (
            skills_score
            + experience_score
            + ctc_score
            + notice_score
            + completeness_score
        )

        return int(max(0, min(100, round(total))))

    except Exception:           # ← absolute safety net
        return 0


# --------------------------------------------------------------------------- #
#  Component Scorers                                                           #
# --------------------------------------------------------------------------- #

def _skills_score(profile: Union["Profile", dict], job: "Job") -> float:
    """Up to 50 points — Jaccard-style overlap between profile & job skills."""
    skills = _get_val(profile, "skills") or []
    profile_skills = {_normalize_skill(s) for s in skills if s}
    job_skills     = {_normalize_skill(s) for s in (job.skills or []) if s}

    if not job_skills:
        return 25.0  # no job skills specified — give neutral 50 % of 50

    # Strict Matches (intersection of normalized skills)
    intersection = profile_skills & job_skills
    matched_count = len(intersection)
    
    # Partial / Fuzzy Matches
    unmatched_job_skills = job_skills - profile_skills
    fuzzy_matches = 0.0
    
    for js in unmatched_job_skills:
        for ps in profile_skills:
            # If one is a substring of another (e.g. "aws lambda" vs "aws")
            if js in ps or ps in js:
                fuzzy_matches += 0.8  # Strong partial match
                break
    
    effective_matched = matched_count + fuzzy_matches
    ratio = min(effective_matched / len(job_skills), 1.0)
    
    # Weighting: 100% of skills = 50 pts, 50% of skills = 25 pts, etc.
    return round(ratio * 50, 2)


def _experience_score(profile: Union["Profile", dict], job: "Job") -> float:
    """Up to 20 points — candidate vs job experience band."""
    exp = _get_val(profile, "experience_years") or 0
    exp_min = getattr(job, "experience_min", 0) or 0
    exp_max = getattr(job, "experience_max", 5) or 5

    if exp_max <= exp_min:
        exp_max = exp_min + 5   # safe guard against bad data

    if exp_min <= exp <= exp_max:
        # Perfect fit — scale within range
        range_mid  = (exp_min + exp_max) / 2
        distance   = abs(exp - range_mid) / max((exp_max - exp_min) / 2, 1)
        return round(20.0 * (1 - distance * 0.2), 2)   # 16 – 20 pts

    elif exp < exp_min:
        # Under-qualified: linear decay
        shortfall = exp_min - exp
        penalty   = min(shortfall * 4, 18)              # lose 4 pts/yr, max -18
        return max(2.0, 20.0 - penalty)

    else:
        # Over-qualified: gentle penalty
        excess  = exp - exp_max
        penalty = min(excess * 1.5, 10)                 # lose 1.5/yr, max -10
        return max(10.0, 20.0 - penalty)


def _ctc_score(profile: Union["Profile", dict], job: "Job") -> float:
    """Up to 10 points — expected CTC vs job salary band."""
    expected = _get_val(profile, "expected_ctc")
    sal_min  = getattr(job, "salary_min", None)
    sal_max  = getattr(job, "salary_max", None)

    if expected is None or (sal_min is None and sal_max is None):
        return 5.0  # no data — neutral half-credit

    sal_min = sal_min or 0
    sal_max = sal_max or sal_min

    if sal_min <= expected <= sal_max:
        return 10.0

    elif expected < sal_min:
        # Candidate is cheaper — good for employer (slight bonus)
        return 9.0

    else:
        # Over budget
        overshoot = (expected - sal_max) / max(sal_max, 1)
        penalty   = min(overshoot * 20, 8)              # up to -8
        return max(2.0, 10.0 - penalty)


def _notice_score(profile: Union["Profile", dict]) -> float:
    """Up to 10 points — immediate joiners are more attractive."""
    notice = (_get_val(profile, "notice_period") or "").lower().strip()

    NOTICE_MAP = {
        "immediate":  10.0,
        "0":          10.0,
        "0 days":     10.0,
        "15 days":    9.0,
        "15":         9.0,
        "30 days":    7.5,
        "1 month":    7.5,
        "30":         7.5,
        "45 days":    6.0,
        "45":         6.0,
        "60 days":    4.5,
        "2 months":   4.5,
        "60":         4.5,
        "90 days":    3.0,
        "3 months":   3.0,
        "90":         3.0,
    }

    for key, score in NOTICE_MAP.items():
        if key in notice:
            return score

    if not notice:
        return 5.0  # unknown — neutral

    return 3.0  # long / non-standard notice


def _completeness_score(profile: Union["Profile", dict]) -> float:
    """Up to 10 points — reward complete profiles."""
    score = 0.0

    if _get_val(profile, "skills"):
        score += 3.0
    if _get_val(profile, "bio"):
        score += 2.0
    if _get_val(profile, "education"):
        score += 2.0
    if _get_val(profile, "projects") or _get_val(profile, "certifications"):
        score += 2.0
    if _get_val(profile, "resume_url"):
        score += 1.0

    return score


# --------------------------------------------------------------------------- #
#  Human-readable label helpers (used by frontend mapping)                    #
# --------------------------------------------------------------------------- #

def match_label(score: int) -> str:
    if score >= 80:
        return "Excellent Match"
    if score >= 50:
        return "Good Match"
    return "Low Match"


def match_color_class(score: int) -> str:
    """Tailwind-style hint returned for convenience (frontend ignores this)."""
    if score >= 80:
        return "emerald"
    if score >= 50:
        return "amber"
    return "rose"
