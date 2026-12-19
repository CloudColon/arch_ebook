#!/usr/bin/env bash
# Builds ai-blueprint-sample.pdf (next to this script) from sample.html with headless Chrome.
# It is not on the site. It was the stand-in file in the R2 bucket until the real book went up on 19 Dec 2026.
set -euo pipefail
cd "$(dirname "$0")"
chrome=$(command -v google-chrome || command -v chromium || command -v chromium-browser)
"$chrome" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=10000 \
  --print-to-pdf=ai-blueprint-sample.pdf "file://$PWD/sample.html" 2>/dev/null
echo "Wrote scripts/sample-pdf/ai-blueprint-sample.pdf"
