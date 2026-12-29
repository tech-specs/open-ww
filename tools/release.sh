#!/usr/bin/env bash
# The historical 0.2 auto-publication path is retired. Review-only CI
# generates checksummed candidates; publication is a separate authorized action.
set -euo pipefail
echo "Automatic publication is disabled. Review the candidate manifest and release gates." >&2
exit 1
