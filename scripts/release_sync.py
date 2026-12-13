#!/usr/bin/env python3
"""Release automation for Ad Astra // LONE TRAIL for T3 Code."""

from __future__ import annotations

import argparse
import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
import zipfile
from datetime import datetime, timezone
from pathlib import Path

GITHUB_REPO = "Apollyonin/astra-theme-t3code"
THEMES = ("ad-astra-orbital.json", "ad-astra-survey.json", "ad-astra-crt.json")
EXCLUDES = {"node_modules", ".git", "release", "dist", "__pycache__", ".vite", "Thumbs.db", ".DS_Store"}


def run(cmd: list[str], *, cwd: Path | None = None, check: bool = True, use_shell: bool = False) -> subprocess.CompletedProcess[str]:
    proc = subprocess.run(
        cmd,
        cwd=cwd,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        shell=use_shell,
    )
    if check and proc.returncode != 0:
        raise RuntimeError(
            f"command failed ({proc.returncode}): {' '.join(cmd)}\n"
            f"stdout: {proc.stdout.strip()}\nstderr: {proc.stderr.strip()}"
        )
    return proc


def gh_api(endpoint: str, method: str = "GET", payload: dict | None = None, retries: int = 3) -> dict:
    cmd = ["gh", "api", endpoint, "-X", method]
    data = None
    if payload is not None:
        cmd += ["--input", "-"]
        data = json.dumps(payload).encode("utf-8")
    last_err = ""
    for attempt in range(retries):
        proc = subprocess.run(cmd, input=data, capture_output=True)
        if proc.returncode == 0:
            out = proc.stdout.decode("utf-8", errors="replace").strip()
            return json.loads(out) if out else {}
        last_err = proc.stderr.decode("utf-8", errors="replace").strip()
        if attempt + 1 < retries:
            time.sleep(2 ** attempt)
    raise RuntimeError(f"gh api {method} {endpoint} failed: {last_err}")


def current_version(root: Path) -> str:
    return str(json.loads((root / "package.json").read_text(encoding="utf-8")).get("version", "0.1.0")).strip()


def parse_version(version: str) -> tuple[int, int, int, int]:
    m = re.match(r"^(\d+)\.(\d+)\.(\d+)(?:(?:-beta\.|\.)(\d+))?$", version.strip())
    if not m:
        raise ValueError(f"unsupported version: {version!r}")
    return tuple(int(x or 0) for x in m.groups())


def display_version(version: str) -> str:
    a, b, c, n = parse_version(version)
    return f"{a}.{b}.{c}.{n}" if n else f"{a}.{b}.{c}"


def to_npm_version(version: str) -> str:
    a, b, c, n = parse_version(version)
    return f"{a}.{b}.{c}-beta.{n}" if n else f"{a}.{b}.{c}"


def next_version(version: str, channel: str, bump: str) -> str:
    a, b, c, n = parse_version(version)
    if channel == "beta":
        if bump == "beta":
            return f"{a}.{b}.{c}-beta.{n + 1}"
        if bump == "major":
            a, b, c = a + 1, 0, 0
        elif bump == "minor":
            a, b, c = a, b + 1, 0
        elif bump == "patch":
            a, b, c = a, b, c + 1
        return f"{a}.{b}.{c}-beta.1"
    if bump == "major":
        a, b, c = a + 1, 0, 0
    elif bump == "minor":
        a, b, c = a, b + 1, 0
    else:
        a, b, c = a, b, c + 1
    return f"{a}.{b}.{c}"


def update_versions(root: Path, version: str) -> None:
    npm_ver = to_npm_version(version)
    shown = display_version(version)

    pkg_path = root / "package.json"
    pkg_data = json.loads(pkg_path.read_text(encoding="utf-8"))
    pkg_data["version"] = npm_ver
    pkg_path.write_text(json.dumps(pkg_data, indent=2) + "\n", encoding="utf-8")

    pattern = re.compile(r"(?i)(Ad Astra // LONE TRAIL for T3 Code\s+v)\d+\.\d+\.\d+(?:(?:-beta\.|\.)\d+)?")
    for name in ("README.md", "README.en.md"):
        doc_path = root / name
        if doc_path.exists():
            text = doc_path.read_text(encoding="utf-8")
            updated = pattern.sub(rf"\g<1>{shown}", text)
            if updated != text:
                doc_path.write_text(updated, encoding="utf-8")


def build_release(root: Path, version: str, channel: str, repo: str) -> list[Path]:
    run(["npm", "run", "verify"], cwd=root, use_shell=(os.name == "nt"))
    shown = display_version(version)
    tag = f"v{shown}-beta" if channel == "beta" else f"v{shown}"

    release_dir = root / "release"
    release_dir.mkdir(exist_ok=True)
    for old_zip in release_dir.glob("ad-astra-t3-bundle-*.zip"):
        old_zip.unlink()

    copied_themes: list[Path] = []
    for name in THEMES:
        src = root / "dist" / "themes" / name
        if not src.exists():
            raise FileNotFoundError(src)
        dst = release_dir / name
        shutil.copy2(src, dst)
        copied_themes.append(dst)

    bundle = release_dir / f"ad-astra-t3-bundle-v{shown}.zip"
    with zipfile.ZipFile(bundle, "w", zipfile.ZIP_DEFLATED) as zf:
        for theme_path in copied_themes:
            zf.write(theme_path, f"themes/{theme_path.name}")
        showcase = root / "dist" / "preview" / "showcase.html"
        if showcase.exists():
            zf.write(showcase, "preview/showcase.html")
        for doc in ("README.md", "README.en.md", "LICENSE"):
            doc_path = root / doc
            if doc_path.exists():
                zf.write(doc_path, doc)

    assets = []
    for path in [*copied_themes, bundle]:
        raw = path.read_bytes()
        assets.append({
            "name": path.name,
            "bytes": len(raw),
            "sha256": hashlib.sha256(raw).hexdigest(),
        })

    manifest = release_dir / "ad-astra-t3-manifest.json"
    manifest.write_text(
        json.dumps(
            {
                "version": shown,
                "npmVersion": to_npm_version(version),
                "channel": channel,
                "tag": tag,
                "generatedAt": datetime.now(timezone.utc).isoformat(),
                "repo": repo,
                "assets": assets,
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    return [*copied_themes, bundle, manifest]


def tracked_files(root: Path) -> list[Path]:
    files: list[Path] = []
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        rel_parts = path.relative_to(root).parts
        if any(part in EXCLUDES for part in rel_parts):
            continue
        if path.suffix in (".log", ".pyc"):
            continue
        files.append(path)
    return files


def ensure_branch_ref(repo: str, branch: str, sha: str) -> None:
    check = subprocess.run(["gh", "api", f"repos/{repo}/git/ref/heads/{branch}"], capture_output=True)
    if check.returncode == 0:
        gh_api(f"repos/{repo}/git/refs/heads/{branch}", "PATCH", {"sha": sha, "force": True})
    else:
        gh_api(f"repos/{repo}/git/refs", "POST", {"ref": f"refs/heads/{branch}", "sha": sha})


def push_and_release(
    root: Path,
    version: str,
    channel: str,
    repo: str,
    message: str,
    create_repo: bool,
    no_release: bool,
    asset_paths: list[Path],
) -> None:
    if create_repo:
        exists = subprocess.run(["gh", "api", f"repos/{repo}"], capture_output=True)
        if exists.returncode != 0:
            run(
                [
                    "gh",
                    "repo",
                    "create",
                    repo,
                    "--public",
                    "--description",
                    "Ad Astra // LONE TRAIL NASA-Punk theme plugin for T3 Code",
                ]
            )

    try:
        main_ref = gh_api(f"repos/{repo}/git/ref/heads/main")
    except RuntimeError:
        readme_bytes = (
            (root / "README.md").read_bytes()
            if (root / "README.md").exists()
            else b"# Ad Astra // LONE TRAIL for T3 Code\n"
        )
        gh_api(
            f"repos/{repo}/contents/README.md",
            "PUT",
            {
                "message": "chore: bootstrap repository",
                "content": base64.b64encode(readme_bytes).decode("ascii"),
            },
        )
        main_ref = gh_api(f"repos/{repo}/git/ref/heads/main")

    target_branch = "beta" if channel == "beta" else "main"
    try:
        target_ref = gh_api(f"repos/{repo}/git/ref/heads/{target_branch}")
    except RuntimeError:
        target_ref = main_ref

    parent_sha = target_ref["object"]["sha"]
    parent_commit = gh_api(f"repos/{repo}/git/commits/{parent_sha}")
    base_tree = gh_api(f"repos/{repo}/git/trees/{parent_commit['tree']['sha']}?recursive=1")
    existing_blobs = {
        item["path"]: item["sha"]
        for item in base_tree.get("tree", [])
        if item.get("type") == "blob"
    }

    tree_entries = []
    for file_path in tracked_files(root):
        rel = file_path.relative_to(root).as_posix()
        data = file_path.read_bytes()
        expected_sha = hashlib.sha1(b"blob " + str(len(data)).encode("ascii") + b"\0" + data).hexdigest()
        if existing_blobs.get(rel) == expected_sha:
            blob_sha = expected_sha
        else:
            blob_res = gh_api(
                f"repos/{repo}/git/blobs",
                "POST",
                {"content": base64.b64encode(data).decode("ascii"), "encoding": "base64"},
            )
            blob_sha = blob_res["sha"]
        tree_entries.append({"path": rel, "mode": "100644", "type": "blob", "sha": blob_sha})

    tree_sha = gh_api(f"repos/{repo}/git/trees", "POST", {"tree": tree_entries})["sha"]
    commit_sha = gh_api(
        f"repos/{repo}/git/commits",
        "POST",
        {"message": message, "tree": tree_sha, "parents": [parent_sha]},
    )["sha"]

    ensure_branch_ref(repo, target_branch, commit_sha)
    if channel == "stable":
        ensure_branch_ref(repo, "beta", commit_sha)

    print(f"[AD-ASTRA-T3] Pushed {commit_sha[:10]} to {repo}@{target_branch}")

    if no_release:
        return

    shown = display_version(version)
    tag = f"v{shown}-beta" if channel == "beta" else f"v{shown}"
    is_prerelease = channel == "beta"
    notes = (
        f"Ad Astra // LONE TRAIL for T3 Code v{shown} ({channel} channel).\n\n"
        f"- 3 dual-polarity native T3 Code themes covering all 6 orbital phases:\n"
        f"  - `ad-astra-orbital.json` (RL-01 TRIMOUNT / RL-02 AD ASTRA)\n"
        f"  - `ad-astra-survey.json` (RL-03 PIONEER / RL-04 ARC-01)\n"
        f"  - `ad-astra-crt.json` (RL-05 PRESERVER / RL-06 FRISTON)\n"
        f"- Verified against T3 Code EnvironmentThemeFile schema and CSS security sanitizer.\n"
    )

    existing_rel = subprocess.run(["gh", "api", f"repos/{repo}/releases/tags/{tag}"], capture_output=True)
    if existing_rel.returncode == 0:
        rel_obj = json.loads(existing_rel.stdout.decode("utf-8"))
        gh_api(f"repos/{repo}/git/refs/tags/{tag}", "PATCH", {"sha": commit_sha, "force": True})
        rel_out = gh_api(
            f"repos/{repo}/releases/{rel_obj['id']}",
            "PATCH",
            {
                "tag_name": tag,
                "target_commitish": target_branch,
                "name": f"Ad Astra for T3 Code {tag}",
                "body": notes,
                "prerelease": is_prerelease,
                "make_latest": "false" if is_prerelease else "true",
            },
        )
    else:
        rel_out = gh_api(
            f"repos/{repo}/releases",
            "POST",
            {
                "tag_name": tag,
                "target_commitish": target_branch,
                "name": f"Ad Astra for T3 Code {tag}",
                "body": notes,
                "prerelease": is_prerelease,
                "make_latest": "false" if is_prerelease else "true",
            },
        )

    if asset_paths:
        run(["gh", "release", "upload", tag, *[str(p) for p in asset_paths], "--repo", repo, "--clobber"])
    print(f"[AD-ASTRA-T3] Published release: {rel_out.get('html_url', tag)}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Ad Astra // LONE TRAIL for T3 Code release sync")
    parser.add_argument("--repo", default=GITHUB_REPO)
    parser.add_argument("--channel", choices=("beta", "stable"), default="beta")
    parser.add_argument("--bump", choices=("beta", "patch", "minor", "major"))
    parser.add_argument("--no-bump", action="store_true")
    parser.add_argument("--build", action="store_true")
    parser.add_argument("--push", action="store_true")
    parser.add_argument("--create-repo", action="store_true")
    parser.add_argument("--no-release", action="store_true")
    parser.add_argument("--message")
    parser.add_argument("--dry-run", action="store_true")
    cli = parser.parse_args()

    root = Path(__file__).resolve().parents[1]
    old_ver = current_version(root)
    bump = cli.bump or ("beta" if cli.channel == "beta" else "patch")
    new_ver = old_ver if cli.no_bump else next_version(old_ver, cli.channel, bump)
    shown = display_version(new_ver)
    tag = f"v{shown}-beta" if cli.channel == "beta" else f"v{shown}"
    target_branch = "beta" if cli.channel == "beta" else "main"
    commit_msg = cli.message or f"release({cli.channel}): Ad Astra for T3 Code v{shown}"

    print(
        f"[AD-ASTRA-T3] current={display_version(old_ver)} next={shown} "
        f"channel={cli.channel} tag={tag} branch={target_branch} files={len(tracked_files(root))}"
    )
    if cli.dry_run:
        return

    update_versions(root, new_ver)
    asset_paths: list[Path] = []
    if cli.build:
        asset_paths = build_release(root, new_ver, cli.channel, cli.repo)
    if cli.push:
        if not asset_paths and not cli.no_release:
            release_dir = root / "release"
            asset_paths = [
                release_dir / n for n in THEMES if (release_dir / n).exists()
            ] + [
                p
                for p in (
                    release_dir / f"ad-astra-t3-bundle-v{shown}.zip",
                    release_dir / "ad-astra-t3-manifest.json",
                )
                if p.exists()
            ]
        push_and_release(
            root=root,
            version=new_ver,
            channel=cli.channel,
            repo=cli.repo,
            message=commit_msg,
            create_repo=cli.create_repo,
            no_release=cli.no_release,
            asset_paths=asset_paths,
        )


if __name__ == "__main__":
    main()
