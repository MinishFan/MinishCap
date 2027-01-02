"""Verify the playable files and build the Pages site with an optional offline pack."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import struct


SOURCE = Path(__file__).resolve().parents[2] / "src"
BASE = "https://minishfan.github.io/MinishCap/"
VERSION_TAG = '<meta name="game-version" content="{}">'


def app_icons():
    manifest = json.loads((SOURCE / "manifest.webmanifest").read_text(encoding="utf-8"))
    if any(manifest.get(key) != "./" for key in ("id", "scope", "start_url")):
        raise SystemExit("Keep the app inside the GitHub Pages project directory")
    if not manifest.get("name") or manifest.get("display") != "standalone":
        raise SystemExit("Missing standalone app name or display mode")
    icons = set()
    for icon in manifest["icons"]:
        name = icon["src"]
        if not re.fullmatch(r"[\w-]+\.png", name) or icon["type"] != "image/png":
            raise SystemExit(f"Unexpected app icon {name}")
        data = (SOURCE / name).read_bytes()
        if not data.startswith(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"):
            raise SystemExit(f"Invalid PNG header in {name}")
        width, height = struct.unpack(">II", data[16:24])
        if icon["sizes"] != f"{width}x{height}":
            raise SystemExit(f"Incorrect icon dimensions for {name}")
        icons.add(name)
    if not {"192x192", "512x512"} <= {icon["sizes"] for icon in manifest["icons"]}:
        raise SystemExit("Missing 192px or 512px app icon")
    return icons


def dependencies():
    page = (SOURCE / "index.html").read_text(encoding="utf-8")
    if page.count(VERSION_TAG.format("dev")) != 1:
        raise SystemExit("Expected one game-version placeholder in index.html")
    refs = re.findall(r'(?:src|href)="([^"]+)"', page)
    refs += re.findall(r'(?:property="og:image"|name="twitter:image") content="([^"]+)"', page)
    required = {url.removeprefix(BASE) or "index.html" for url in refs}
    if not {"game.js", "pwa.js", "pwa.css", "manifest.webmanifest"} <= required:
        raise SystemExit("Missing game script or PWA dependencies in index.html")
    required.update({"index.html", "vendor/THREE-LICENSE.txt", "sw.js"})
    required.update(app_icons())
    for name in sorted(required):
        if not re.fullmatch(r"(?:vendor/)?[\w.-]+", name):
            raise SystemExit(f"Unexpected page dependency {name}")
        if not name.endswith(".js") or name.startswith("vendor/"):
            continue
        script = (SOURCE / name).read_text(encoding="utf-8")
        if "../assets/" in script:
            raise SystemExit(f"External workspace reference in {name}")
        for song in re.findall(r"\btune\('([\w-]+)'(?:,\s*\d+)?\)", script):
            required.add(f"audio/music/{song}.mp3")
        effects = re.findall(r"((?:SE_[A-Z0-9_]+|LINK_VOICE)/\d{3}_\d{4}_[A-Z0-9_]+)", script)
        effects += ["SE_SYSTEM/007_" + part for part in re.findall(r"'(\d{4}_SE_SY_[A-Z0-9_]+)'", script)]
        required.update(f"audio/effects/{effect}.wav" for effect in effects)

    # The ending selects the nine illustrations at runtime. The paper texture
    # comes from credits.css, so neither is a direct dependency of index.html.
    required.update(f"credits/{image}.svg" for image in (*range(9), "paper"))
    files = {f.relative_to(SOURCE).as_posix() for f in SOURCE.rglob("*") if f.is_file()}
    if files != required:
        raise SystemExit(f"Missing files {sorted(required - files)}, unused files {sorted(files - required)}")
    return sorted(required)


def check_output(site, names):
    if site.is_relative_to(SOURCE) or SOURCE.is_relative_to(site):
        raise SystemExit("Choose a separate output directory outside src")
    # Allow repeated builds in the same folder, but never delete unrelated
    # files or silently ship leftovers from an older checkout.
    expected = set(names) | {"offline.json"}
    for path in site.rglob("*"):
        if path.is_symlink() or not path.resolve().is_relative_to(site):
            raise SystemExit(f"Unsafe output path {path}")
        if path.is_file() and path.relative_to(site).as_posix() not in expected:
            raise SystemExit(f"Unexpected output file {path}. Choose a fresh directory.")


def version_assets(page, files):
    # A new HTML document must never load last release's scripts or styles
    # from the browser's HTTP cache. Keep the manifest URL stable for installs.
    hashes = {item["path"]: item["sha256"] for item in files}

    def stamp(match):
        attr, name = match.groups()
        if name == "manifest.webmanifest" or name not in hashes:
            return match.group()
        return f'{attr}="{name}?sha256={hashes[name]}"'

    return re.sub(r'\b(src|href)="([^"]+)"', stamp, page)


def build(site):
    site = site.resolve()
    names = dependencies()
    check_output(site, names)
    # Hash source bytes before stamping the HTML to avoid a circular version.
    # A worker-only change also needs to trigger an update for existing players.
    version = hashlib.sha256()
    files = []
    for name in names:
        source = SOURCE / name
        if not source.stat().st_size or source.is_symlink() or not source.resolve().is_relative_to(SOURCE):
            raise SystemExit(f"Invalid runtime file {name}")
        data = source.read_bytes()
        if name == "index.html":
            index = data.decode("utf-8")
            continue
        digest = hashlib.sha256(data).hexdigest()
        version.update(f"{name}\0{digest}\n".encode())
        target = site / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        if name != "sw.js":
            files.append({"path": name, "bytes": len(data), "sha256": digest})

    index = version_assets(index, files)
    version.update(index.encode())
    release = version.hexdigest()
    page = index.replace(VERSION_TAG.format("dev"), VERSION_TAG.format(release)).encode()
    (site / "index.html").write_bytes(page)
    files.append({"path": "index.html", "bytes": len(page), "sha256": hashlib.sha256(page).hexdigest()})
    total = sum(entry["bytes"] for entry in files)
    pack = {"version": release, "bytes": total, "files": files}
    (site / "offline.json").write_text(json.dumps(pack, separators=(",", ":")), encoding="utf-8")
    print(f"Verified {len(names)} files. Offline pack {release} contains {total} bytes.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", type=Path, default=Path("_site"))
    build(parser.parse_args().output)
