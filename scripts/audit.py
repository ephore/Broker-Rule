#!/usr/bin/env python3
"""Audit the Clash/ ↔ Loon/ rule sets for consistency.

Four things must agree, line for line and in order, for every rule set:

    1. Clash/<name>.yaml      — the source of truth (classical rule-provider)
    2. YAML parse of (1)      — what mihomo actually loads
    3. Loon/<name>.list       — the generated list file in the repo
    4. raw.githubusercontent  — what FlClash / Loon actually download

On top of that this script checks:

    · 去重      no entry appears twice inside one file
    · CRLF      Clash/*.yaml and Loon/*.list are pure CRLF (repo .gitattributes)
    · 跨组覆盖   no DOMAIN-SUFFIX is shadowed by a broader suffix in another group
    · 顺序      Loon [Rule] order in Loon/README.md == FlClash prepend order
    · 覆盖      every rule set named in the override script exists and is synced

Usage:
    python scripts/audit.py              # full audit, exit 1 on any failure
    python scripts/audit.py --no-remote  # skip the raw.githubusercontent checks
    python scripts/audit.py --json       # machine-readable summary on stdout
"""
import argparse
import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Order in which RULE-SET lines must appear — must match
# Clash/flclash-override-mesl.js `prepend`.
ORDER = ["direct", "adblock", "proxy", "meta", "jp", "tw", "hk", "eu", "us", "sea", "sg", "uk", "oracle"]

RAW_BASE = "https://raw.githubusercontent.com/ephore/Broker-Rule/main/"
TIMEOUT = 40


# ── helpers ────────────────────────────────────────────────────────────────
def clash_entries(text):
    """Payload entries of a classical rule-provider, in file order."""
    out = []
    for line in text.splitlines():
        s = line.strip()
        if not s.startswith("-"):
            continue
        s = s[1:].strip()
        if len(s) >= 2 and s[0] == s[-1] and s[0] in "'\"":
            s = s[1:-1]
        if s:
            out.append(s)
    return out


def list_entries(text):
    return [x.strip() for x in text.splitlines() if x.strip()]


def pure_crlf(data: bytes):
    return data.count(b"\n") == data.count(b"\r\n") and data.count(b"\r\n") > 0


def fetch(url):
    """Return (ok, text_or_error)."""
    req = urllib.request.Request(url, headers={"Cache-Control": "no-cache"})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            return True, r.read().decode("utf-8")
    except Exception as e:  # noqa: BLE001 - report whatever went wrong
        # curl fallback: some Windows Python builds have no working CA store
        try:
            p = subprocess.run(["curl", "-sS", "-m", str(TIMEOUT), url],
                               capture_output=True, text=True)
            if p.returncode == 0 and p.stdout:
                return True, p.stdout
            return False, (p.stderr or "empty body")[:200]
        except Exception:  # noqa: BLE001
            return False, str(e)[:200]


def parse_yaml_payload(text):
    """Parse the payload with PyYAML; fall back to the regex reader if absent."""
    try:
        import yaml  # noqa: PLC0415
        data = yaml.safe_load(text)
        if isinstance(data, dict) and isinstance(data.get("payload"), list):
            return [str(x) for x in data["payload"]], None
        return None, "payload 不是列表"
    except ImportError:
        return clash_entries(text), None
    except Exception as e:  # noqa: BLE001
        return None, f"YAML 解析失败: {e}"


def snippet(seq, i, width=2):
    lo, hi = max(0, i - width), min(len(seq), i + width + 1)
    return seq[lo:hi]


# ── checks ─────────────────────────────────────────────────────────────────
# Files whose repo stem differs from the lower-case rule-set name
# (Clash/Meta.yaml -> name "meta" -> Loon/meta.list).
STEM = {"meta": "Meta"}


def check_set(name, remote):
    problems = []
    stem = STEM.get(name, name)
    ypath = ROOT / "Clash" / f"{stem}.yaml"
    lpath = ROOT / "Loon" / f"{name}.list"

    if not ypath.exists():
        return {"name": name, "ok": False, "count": 0,
                "problems": [f"缺少 {ypath.relative_to(ROOT)}"]}
    raw = ypath.read_bytes()
    text = raw.decode("utf-8")
    entries = clash_entries(text)

    parsed, perr = parse_yaml_payload(text)
    if perr:
        problems.append(perr)
    elif parsed != entries:
        problems.append("YAML 解析结果与逐行解析不一致")

    if not pure_crlf(raw):
        problems.append(f"{ypath.name} 不是纯 CRLF")

    dupes = sorted({e for e in entries if entries.count(e) > 1})
    if dupes:
        problems.append(f"重复条目 {len(dupes)} 个: {dupes[:6]}")

    list_count = 0
    if not lpath.exists():
        problems.append(f"缺少 {lpath.relative_to(ROOT)}")
    else:
        lraw = lpath.read_bytes()
        lines = list_entries(lraw.decode("utf-8"))
        list_count = len(lines)
        ldupes = sorted({e for e in lines if lines.count(e) > 1})
        if ldupes:
            problems.append(f"list 重复条目: {ldupes[:6]}")
        if lraw and not pure_crlf(lraw):
            problems.append(f"{lpath.name} 不是纯 CRLF")
        if lines != entries:
            idx = next((i for i, (a, b) in enumerate(zip(lines, entries)) if a != b),
                       min(len(lines), len(entries)))
            problems.append(
                f"list 与 yaml 不一致: yaml {len(entries)} 条 / list {len(lines)} 条；"
                f"首个差异在 #第 {idx + 1} 行 yaml={snippet(entries, idx)!r} "
                f"list={snippet(lines, idx)!r}")

    remote_count = None
    if remote:
        for kind, path, expect in (
                ("Clash yaml", f"Clash/{stem}.yaml", entries),
                ("Loon list", f"Loon/{name}.list", entries)):
            ok, body = fetch(RAW_BASE + path)
            if not ok:
                problems.append(f"raw 拉取失败 {path}: {body}")
                continue
            got = clash_entries(body) if path.endswith(".yaml") else list_entries(body)
            if path.endswith(".list"):
                remote_count = len(got)
            if got != expect:
                problems.append(
                    f"raw 内容与仓库不一致 {path}: 期望 {len(expect)} 条，下载到 {len(got)} 条")

    return {"name": name, "ok": not problems, "count": len(entries),
            "list_count": list_count, "remote_count": remote_count,
            "problems": problems}


def check_cross_group(all_entries):
    """A narrower DOMAIN-SUFFIX in group A is dead if a broader one lives in B."""
    problems = []
    by_domain = {}
    for entry, groups in all_entries.items():
        if entry.startswith("DOMAIN-SUFFIX,"):
            by_domain[entry.split(",", 1)[1].lower()] = groups
    for entry, groups in all_entries.items():
        if not entry.startswith("DOMAIN-SUFFIX,"):
            continue
        parts = entry.split(",", 1)[1].lower().split(".")
        for i in range(1, len(parts) - 1):
            broader = ".".join(parts[i:])
            if broader in by_domain and by_domain[broader] != groups:
                problems.append(
                    f"{groups[0]} 的 {entry} 被 {by_domain[broader][0]} 的 "
                    f"DOMAIN-SUFFIX,{broader} 覆盖，永远不会命中")
    duplicated = [f"{groups} {e}" for e, groups in all_entries.items() if len(groups) > 1]
    if duplicated:
        problems.append(f"跨组重复条目: {duplicated[:8]}")
    return problems


def check_order():
    """Loon [Rule] order in README must equal the FlClash prepend order."""
    problems = []
    script = ROOT / "Clash" / "flclash-override-mesl.js"
    readme = ROOT / "Loon" / "README.md"
    if not script.exists():
        return ["缺少 Clash/flclash-override-mesl.js"]
    if not readme.exists():
        return ["缺少 Loon/README.md"]
    stext = script.read_text(encoding="utf-8")
    prepend = [m.group(1) for m in re.finditer(r'"RULE-SET,(?:my-)?([\w-]+),', stext)]
    prepend = [n for n in prepend if n != "bm7-ad"]  # blackmatrix7 has no Loon list
    prepend = [n for n in prepend if n != "matrix-ad"]  # Matrix-io 广告集为外部 provider（domain 格式），无 Loon list
    rtext = readme.read_text(encoding="utf-8")
    loon = [m.group(1) for m in re.finditer(r"Loon/(\w+)\.list,", rtext)]
    if loon != prepend:
        problems.append(f"Loon [Rule] 顺序 {loon} 与 FlClash prepend {prepend} 不一致")
    for name in prepend:
        if name not in ORDER:
            problems.append(f"prepend 引用的 {name} 不在 ORDER 里")
        stem = STEM.get(name, name)
        if not (ROOT / "Clash" / f"{stem}.yaml").exists():
            problems.append(f"prepend 引用的 Clash/{stem}.yaml 不存在")
    # providers declared in the script must point at existing repo files
    for m in re.finditer(
            r'url:\s*"https://raw\.githubusercontent\.com/ephore/Broker-Rule/main/(Clash/[\w.-]+\.yaml)"',
            stext):
        if not (ROOT / m.group(1)).exists():
            problems.append(f"provider 指向不存在的文件 {m.group(1)}")
    return problems


def check_readme_counts(results, all_entries):
    """README totals and per-file counts must match reality."""
    problems = []
    readme = ROOT / "Loon" / "README.md"
    if not readme.exists():
        return problems
    text = readme.read_text(encoding="utf-8")
    total = sum(r["count"] for r in results)
    m = re.search(r"共 \*\*(\d+) 条\*\*", text)
    if m and int(m.group(1)) != total:
        problems.append(f"README 总数写 {m.group(1)}，实际 {total}")
    for row in re.finditer(r"\| `(\w+)\.list` \| (\d+) \|", text):
        name, claimed = row.group(1), int(row.group(2))
        actual = next((r["count"] for r in results if r["name"] == name), None)
        if actual is None:
            problems.append(f"README 列了 {name}.list，但仓库无此规则集")
        elif claimed != actual:
            problems.append(f"README 写 {name}.list {claimed} 条，实际 {actual}")
    # orphan yaml: a rule set on disk that README/kr-style notes do not mention
    for y in sorted((ROOT / "Clash").glob("*.yaml")):
        if not y.with_name(y.name).exists():
            continue
        if re.search(r"[+*]%s" % re.escape(y.name), text) is None and \
                f"`Clash/{y.name}`" not in text and \
                f"Clash/{y.stem}.yaml" not in text:
            problems.append(f"Clash/{y.name} 未在 Loon/README.md 中提及")
    return problems


# ── main ───────────────────────────────────────────────────────────────────
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--no-remote", action="store_true",
                    help="不检查 raw.githubusercontent 上的实际内容")
    ap.add_argument("--json", action="store_true", help="输出 JSON 摘要")
    args = ap.parse_args()

    results = [check_set(name, remote=not args.no_remote) for name in ORDER]

    all_entries = defaultdict(list)
    for r in results:
        ypath = ROOT / "Clash" / f"{STEM.get(r['name'], r['name'])}.yaml"
        if ypath.exists():
            for e in clash_entries(ypath.read_text(encoding="utf-8")):
                all_entries[e].append(r["name"])

    cross = check_cross_group(all_entries)
    order = check_order()
    readme = check_readme_counts(results, all_entries)

    failed = [r for r in results if not r["ok"]]
    total = sum(r["count"] for r in results)
    ok = not failed and not cross and not order and not readme

    if args.json:
        print(json.dumps({
            "ok": ok, "total": total,
            "sets": [{k: v for k, v in r.items() if k != "problems"} for r in results],
            "failed_sets": [{"name": r["name"], "problems": r["problems"]} for r in failed],
            "cross_group": cross, "order": order, "readme": readme,
        }, ensure_ascii=False, indent=2))
    else:
        print(f"{'规则集':<10}{'条数':>6}{'list':>7}{'raw':>6}   状态")
        print("-" * 46)
        for r in results:
            state = "ok" if r["ok"] else "FAIL"
            rc = "-" if r.get("remote_count") is None else str(r["remote_count"])
            print(f"{r['name']:<10}{r['count']:>6}{r.get('list_count', 0):>7}{rc:>6}   {state}")
        print("-" * 46)
        print(f"合计 {total} 条，{len(results)} 个规则集\n")

        for r in failed:
            print(f"[{r['name']}]")
            for p in r["problems"]:
                print("  -", p)
        if cross:
            print("[跨组]")
            for p in cross:
                print("  -", p)
        if order:
            print("[顺序 / 引用]")
            for p in order:
                print("  -", p)
        if readme:
            print("[README]")
            for p in readme:
                print("  -", p)
        print("\n全部通过 ✅" if ok else "\n存在问题 ❌")

    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
