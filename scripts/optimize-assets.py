"""
ZENTRO NETWORKS 2.0 — Official Brand & Portfolio Asset Optimizer
Preserves all original 68 baseline assets and 5 official ZENTRO logos untouched,
and generates WebP derivatives, favicons, Apple Touch Icon, and PWA icons.
"""
import os
import shutil
from PIL import Image

ROOT = os.getcwd()
BASELINE_PUBLIC = os.path.join(ROOT, "reference", "baseline-source", "Zentro_Networks_Portfolio-main", "public")
OFFICIAL_LOGOS = os.path.join(ROOT, "reference", "official-logos")

TARGETS = [
    os.path.join(ROOT, "apps", "public", "public"),
    os.path.join(ROOT, "apps", "admin", "public"),
    os.path.join(ROOT, "apps", "api", "uploads", "seed"),
]

def ensure_dir(p):
    os.makedirs(p, exist_ok=True)

def copy_and_optimize_baseline():
    for target in TARGETS:
        ensure_dir(target)
        for dirpath, _, filenames in os.walk(BASELINE_PUBLIC):
            rel_dir = os.path.relpath(dirpath, BASELINE_PUBLIC)
            dest_dir = os.path.join(target, rel_dir) if rel_dir != "." else target
            ensure_dir(dest_dir)
            for fname in filenames:
                src = os.path.join(dirpath, fname)
                dst = os.path.join(dest_dir, fname)
                shutil.copy2(src, dst)
                # Generate WebP derivative alongside original
                ext = os.path.splitext(fname)[1].lower()
                if ext in (".png", ".jpg", ".jpeg"):
                    webp_path = os.path.splitext(dst)[0] + ".webp"
                    try:
                        with Image.open(src) as im:
                            if im.mode in ("RGBA", "LA"):
                                im.save(webp_path, "WEBP", quality=86, method=6)
                            else:
                                im.convert("RGB").save(webp_path, "WEBP", quality=86, method=6)
                    except Exception as e:
                        print(f"Warn WebP {fname}: {e}")

def process_official_logos():
    for target in TARGETS:
        logos_dir = os.path.join(target, "logos")
        ensure_dir(logos_dir)
        icons_dir = os.path.join(target, "icons")
        ensure_dir(icons_dir)

        for fname in sorted(os.listdir(OFFICIAL_LOGOS)):
            if not fname.lower().endswith(".png"):
                continue
            src = os.path.join(OFFICIAL_LOGOS, fname)
            dst_orig = os.path.join(logos_dir, fname)
            shutil.copy2(src, dst_orig)

            base = os.path.splitext(fname)[0]
            with Image.open(src) as im:
                # Full-res WebP
                im.convert("RGB").save(os.path.join(logos_dir, f"{base}.webp"), "WEBP", quality=90, method=6)
                # Navigation-sized derivative (max width 480px)
                w, h = im.size
                if w > 480:
                    nh = int(h * (480 / w))
                    resized = im.resize((480, nh), Image.Resampling.LANCZOS)
                    resized.save(os.path.join(logos_dir, f"{base}-sm.png"), "PNG", optimize=True)
                    resized.convert("RGB").save(os.path.join(logos_dir, f"{base}-sm.webp"), "WEBP", quality=88, method=6)

        # Generate square app icons & favicons from zentro_logo_2.png (official square emblem)
        emblem_src = os.path.join(OFFICIAL_LOGOS, "zentro_logo_2.png")
        with Image.open(emblem_src) as emblem:
            # Make exact square canvas with #040C0D background
            side = max(emblem.size)
            sq = Image.new("RGB", (side, side), (4, 12, 13))
            ox = (side - emblem.width) // 2
            oy = (side - emblem.height) // 2
            sq.paste(emblem.convert("RGB"), (ox, oy))

            for sz in [16, 32, 48, 96, 180, 192, 512]:
                out = sq.resize((sz, sz), Image.Resampling.LANCZOS)
                out.save(os.path.join(icons_dir, f"icon-{sz}x{sz}.png"), "PNG", optimize=True)
                if sz == 180:
                    out.save(os.path.join(target, "apple-touch-icon.png"), "PNG", optimize=True)
                if sz == 32:
                    out.save(os.path.join(target, "favicon-32x32.png"), "PNG", optimize=True)
                if sz == 16:
                    out.save(os.path.join(target, "favicon-16x16.png"), "PNG", optimize=True)

            # Maskable 512x512 with safe-zone padding (12% margin)
            maskable = Image.new("RGB", (512, 512), (4, 12, 13))
            inner = sq.resize((400, 400), Image.Resampling.LANCZOS)
            maskable.paste(inner, (56, 56))
            maskable.save(os.path.join(icons_dir, "icon-maskable-512x512.png"), "PNG", optimize=True)

            # Multi-size favicon.ico
            sq.resize((48, 48), Image.Resampling.LANCZOS).save(
                os.path.join(target, "favicon.ico"),
                format="ICO",
                sizes=[(16, 16), (32, 32), (48, 48)],
            )

if __name__ == "__main__":
    copy_and_optimize_baseline()
    process_official_logos()
    print("Asset optimization complete across public, admin, and api seed directories.")
