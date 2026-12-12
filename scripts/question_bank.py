"""Review-gated question bank. Standard library only."""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BANK = ROOT / "data/questions.json"
BASELINE = "fcc702256c6872c29f4b70fc9747258005c10389"
SCORES = {"mathematics": 30, "clarity": 15, "explanation": 20, "scope": 15, "learning": 20}
FIELDS = ("id", "grade", "category", "subcategory", "type", "question", "answer",
          "explanation", "family_id", "variant", "difficulty")
ENUMS = {"grade": {"2級", "準1級"}, "type": {"concept", "formula", "calculation"},
         "difficulty": {"basic", "standard", "advanced"}}

def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))

def array(value, label):
    if not isinstance(value, list):
        raise ValueError(f"{label}: expected JSON array")
    return value

def read(path):
    return array(load(path), str(path))

def digest(q):
    data = json.dumps(q, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)
    return hashlib.sha256(data.encode("utf-8")).hexdigest()

def normalized(s):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", s)).casefold()

def schema(q):
    if not isinstance(q, dict):
        return ["not an object"]
    issues = [f"invalid {k}" for k in FIELDS if not isinstance(q.get(k), str) or not q[k].strip()]
    for k, values in ENUMS.items():
        if isinstance(q.get(k), str) and q[k] not in values:
            issues.append(f"invalid {k} value")
    tags = q.get("tags")
    if not isinstance(tags, list) or not tags or any(not isinstance(t, str) or not t.strip() for t in tags):
        issues.append("invalid tags")
    for k in ("question", "answer", "explanation"):
        s = q.get(k)
        if isinstance(s, str):
            # Delimiter balance, not a complete TeX parser.
            if s.count(r"\(") != s.count(r"\)") or s.count(r"\[") != s.count(r"\]"):
                issues.append(f"unbalanced LaTeX delimiters in {k}")
            if any(ord(c) < 32 and c != "\n" for c in s):
                issues.append(f"control character in {k}")
    return issues

def review_key(r):
    if not isinstance(r, dict):
        raise ValueError("review entry must be an object")
    ident, sha = r.get("id"), r.get("question_sha256")
    if not isinstance(ident, str) or not ident or not isinstance(sha, str) or not re.fullmatch("[0-9a-f]{64}", sha):
        raise ValueError("invalid review id/hash")
    if r.get("verdict") not in ("approved", "rejected", "hold"):
        raise ValueError(f"invalid verdict for {ident}")
    return ident, sha

def valid_approval(r):
    if r.get("verdict") != "approved" or r.get("blockers") != []:
        return False
    for k in ("generator", "reviewer", "reason", "source", "revision_plan"):
        if not isinstance(r.get(k), str) or not r[k].strip():
            return False
    if r["generator"].strip().casefold() == r["reviewer"].strip().casefold():
        return False
    scores = r.get("scores")
    return (isinstance(scores, dict) and set(scores) == set(SCORES)
            and all(type(scores[k]) is int and 0 <= scores[k] <= m for k, m in SCORES.items())
            and sum(scores.values()) >= 90)

def approved(q, reviews):
    records = reviews.get((q["id"], digest(q)), [])
    return bool(records) and all(valid_approval(r) for r in records)

def load_reviews():
    reviews = defaultdict(list)
    for p in sorted((ROOT / "data/reviews").glob("*.json")):
        for r in read(p):
            reviews[review_key(r)].append(r)
    return reviews

def git_bank(ref):
    raw = subprocess.check_output(["git", "show", f"{ref}:data/questions.json"], cwd=ROOT, text=True, encoding="utf-8")
    return array(json.loads(raw), ref)

def by_id(rows):
    out = {}
    for q in rows:
        if not isinstance(q, dict) or not isinstance(q.get("id"), str) or not q["id"]:
            raise ValueError("invalid problem id/object")
        if q["id"] in out:
            raise ValueError(f"duplicate id: {q['id']}")
        out[q["id"]] = q
    return out

def load_retired():
    rows = []
    for p in sorted((ROOT / "data/archive").glob("retired-*.json")):
        rows.extend(read(p))
    return rows

def valid_retirement(q, reviews):
    records = reviews.get((q["id"], digest(q)), [])
    return bool(records) and all(
        r.get("verdict") in ("rejected", "hold")
        and isinstance(r.get("blockers"), list) and bool(r["blockers"])
        and all(isinstance(r.get(k), str) and r[k].strip()
                for k in ("generator", "reviewer", "source", "reason", "revision_plan"))
        and r["generator"].strip().casefold() != r["reviewer"].strip().casefold()
        for r in records
    )

def check_bank(rows, baseline, reviews, previous=None, retired=()):
    errors = []
    existing = by_id(baseline)
    current = by_id(rows)
    prior = by_id(previous) if previous is not None else {}
    required = set(existing) | set(prior)
    archived = by_id(retired)
    allowed = set()
    for ident, q in archived.items():
        if ident in current:
            errors.append(f"active and retired id: {ident}")
        if ident not in existing or q != existing[ident] or (ident in prior and q != prior[ident]):
            errors.append(f"retirement must preserve exact legacy original: {ident}")
        elif not valid_retirement(q, reviews):
            errors.append(f"retirement missing valid rejection/hold: {ident}")
        else:
            allowed.add(ident)
    errors.extend(f"removed existing id: {i}" for i in sorted(required - set(current) - allowed))
    seen = defaultdict(list)
    unchanged = {i for i, q in current.items() if i in existing and q == existing[i]}
    for ident, q in current.items():
        if not isinstance(q.get("question"), str) or not q["question"].strip():
            errors.append(f"{ident}: invalid question")
            continue
        seen[normalized(q["question"])].append(ident)
        if (ident, digest(q)) in reviews and not approved(q, reviews):
            errors.append(f"{ident}: active question has non-approved review")
        if ident not in unchanged:
            errors.extend(f"{ident}: {s}" for s in schema(q))
            if not approved(q, reviews):
                errors.append(f"{ident}: missing valid independent approval")
    for ids in seen.values():
        if len(ids) > 1 and any(i not in unchanged for i in ids):
            errors.append("normalized duplicate: " + ", ".join(ids))
    return errors

def lint(rows):
    errors = []
    ids, questions = set(), set()
    for i, q in enumerate(rows, 1):
        errors.extend(f"row {i}: {s}" for s in schema(q))
        if not isinstance(q, dict):
            continue
        ident, question = q.get("id"), q.get("question")
        if isinstance(ident, str):
            if ident in ids:
                errors.append(f"row {i}: duplicate id {ident}")
            ids.add(ident)
        if isinstance(question, str):
            key = normalized(question)
            if key in questions:
                errors.append(f"row {i}: duplicate normalized question")
            questions.add(key)
    return errors

def select(rows, candidates, reviews):
    current = by_id(rows)
    seen = {normalized(q["question"]) for q in rows}
    additions, skipped = [], []
    for q in candidates:
        issues = schema(q)
        ident = q.get("id", "?") if isinstance(q, dict) else "?"
        if issues:
            skipped.append((ident, "; ".join(issues)))
            continue
        if ident in current:
            skipped.append((ident, "already present" if current[ident] == q else "id conflict"))
            continue
        key = normalized(q["question"])
        if key in seen:
            skipped.append((ident, "normalized duplicate"))
            continue
        if not approved(q, reviews):
            skipped.append((ident, "missing valid approval"))
            continue
        current[ident] = q
        seen.add(key)
        additions.append(q)
    return additions, skipped

def report(rows, baseline, reviews):
    verified = sum(approved(q, reviews) for q in rows)
    print(f"production={len(rows)} review_approved={verified} not_review_approved={len(rows)-verified}")
    for k in ("grade", "type", "category"):
        print(k, dict(Counter(q.get(k, "未分類") for q in rows)))
    print("approved quota progress (recorded classification):")
    counts = Counter((q.get("grade"), q.get("type")) for q in rows if approved(q, reviews))
    for grade in ("2級", "準1級"):
        for kind, target in (("concept", 600), ("formula", 300), ("calculation", 100)):
            n = counts[grade, kind]
            print(f"{grade} {kind}: {n}/{target} remaining={max(0, target-n)} excess={max(0, n-target)}")

def main():
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="command", required=True)
    check = sub.add_parser("check")
    check.add_argument("--base", help="previous git ref; prevent deletion of existing IDs")
    for name in ("lint", "hashes", "integrate"):
        cmd = sub.add_parser(name)
        cmd.add_argument("files", nargs="+", type=Path)
        if name == "integrate":
            cmd.add_argument("--apply", action="store_true")
    a = parser.parse_args()
    if a.command == "lint":
        errors = []
        for p in a.files:
            rows = read(p)
            errors.extend(f"{p}: {s}" for s in lint(rows))
            print(f"{p}: {len(rows)} rows")
        if errors:
            print("\n".join(errors), file=sys.stderr)
        return int(bool(errors))
    if a.command == "hashes":
        for p in a.files:
            for q in read(p):
                print(q["id"], digest(q))
        return 0
    rows = read(BANK)
    baseline = git_bank(BASELINE)
    reviews = load_reviews()
    retired = load_retired()
    if a.command == "check":
        errors = check_bank(rows, baseline, reviews, git_bank(a.base) if a.base else None, retired)
        if errors:
            print("\n".join(errors), file=sys.stderr)
            return 1
        report(rows, baseline, reviews)
        return 0
    errors = check_bank(rows, baseline, reviews, retired=retired)
    if errors:
        raise ValueError("existing bank invalid: " + "; ".join(errors))
    candidates = [q for p in a.files for q in read(p)]
    additions, skipped = select(rows, candidates, reviews)
    for ident, reason in skipped:
        print(f"SKIP {ident}: {reason}")
    result = rows + additions
    errors = check_bank(result, baseline, reviews, rows, retired)
    if errors:
        raise ValueError("; ".join(errors))
    print(f"{'APPLY' if a.apply else 'DRY RUN'}: add={len(additions)} skip={len(skipped)}")
    if a.apply and additions:
        temp = BANK.with_suffix(".json.tmp")
        temp.write_text(json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + "\n", encoding="utf-8")
        temp.replace(BANK)
    report(result, baseline, reviews)
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
