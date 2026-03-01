#!/bin/bash
# Frees disk space by removing Xcode DerivedData and project build folders.
# Run when you see "No space left on device" during iOS build.

set -e
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "Clearing iOS build caches..."

# This project's DerivedData (WeatherApp)
DERIVED="$HOME/Library/Developer/Xcode/DerivedData/WeatherApp-*"
if ls $DERIVED 1>/dev/null 2>&1; then
  rm -rf $DERIVED
  echo "  Removed WeatherApp DerivedData"
fi

# Project ios/build
if [ -d "$PROJECT_ROOT/ios/build" ]; then
  rm -rf "$PROJECT_ROOT/ios/build"
  echo "  Removed ios/build"
fi

# Optional: clear ALL DerivedData (uncomment to free more space)
# echo "  Removing all Xcode DerivedData..."
# rm -rf "$HOME/Library/Developer/Xcode/DerivedData/*"

echo "Done. Free space with: df -h ."
df -h .
