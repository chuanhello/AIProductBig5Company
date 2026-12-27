#!/usr/bin/env python3
"""
Render the #slide-canvas editorial matrix from index.html into a crisp 2x Retina PNG.

Usage:
    python3 scripts/render_image.py
    python3 scripts/render_image.py --output assets/ai-five-giants-matrix.png
"""

from __future__ import annotations

import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_HTML = ROOT / "index.html"
DEFAULT_OUTPUT = ROOT / "assets" / "ai-five-giants-matrix.png"


def find_chrome_executable() -> str | None:
    for candidate in (
        "/usr/bin/google-chrome",
        "/usr/bin/google-chrome-stable",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
    ):
        if os.path.exists(candidate):
            return candidate
    return None


def render_chart_png(html_path: Path, output_path: Path, scale: int = 2) -> tuple[int, int, int]:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    executable_path = find_chrome_executable()

    with sync_playwright() as p:
        launch_kwargs = {"headless": True}
        if executable_path:
            launch_kwargs["executable_path"] = executable_path
        browser = p.chromium.launch(**launch_kwargs)
        try:
            context = browser.new_context(
                viewport={"width": 1440, "height": 1200},
                device_scale_factor=scale,
            )
            page = context.new_page()

            # Keep rendering deterministic and fast by aborting external CDN requests;
            # local Noto Sans CJK TC & Noto Serif CJK TC fonts render natively.
            page.route(
                "**/*",
                lambda route: route.continue_()
                if route.request.url.startswith("file://") or route.request.url.startswith("data:")
                else route.abort(),
            )

            page.goto(html_path.resolve().as_uri(), wait_until="domcontentloaded")
            page.add_style_tag(
                content="""
                .no-print { display: none !important; }
                body { background: #F5F2EB !important; padding: 0 !important; }
                .page-wrap { margin: 0 !important; padding: 0 !important; max-width: none !important; }
                #slide-canvas {
                    width: 1360px !important;
                    max-width: 1360px !important;
                    margin: 0 !important;
                    border-radius: 0 !important;
                    box-shadow: none !important;
                    padding: 2.35rem 3.1rem !important;
                }
                .table-scroll { overflow: visible !important; }
                """
            )
            page.evaluate("() => document.fonts.ready")

            canvas = page.locator("#slide-canvas")
            box = canvas.bounding_box()
            if not box:
                raise RuntimeError("Could not locate #slide-canvas element in index.html")

            canvas.screenshot(path=str(output_path), type="png")
            width = int(round(box["width"] * scale))
            height = int(round(box["height"] * scale))
            size_bytes = output_path.stat().st_size
            return width, height, size_bytes
        finally:
            browser.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Render AI Five Giants matrix chart to PNG.")
    parser.add_argument("--html", type=Path, default=DEFAULT_HTML, help="Path to index.html")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="Output PNG path")
    parser.add_argument("--scale", type=int, default=2, help="Device scale factor (default: 2)")
    args = parser.parse_args()

    width, height, size_bytes = render_chart_png(args.html, args.output, scale=args.scale)
    print(f"Rendered {args.output} ({width}x{height}px, {size_bytes:,} bytes)")


if __name__ == "__main__":
    main()
