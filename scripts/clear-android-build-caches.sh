#!/bin/bash
# Frees disk space by stopping Gradle daemon and removing Android/Gradle caches.
# Run when you see "No space left on device" during Android build.

set -e
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "Stopping Gradle daemon..."
(cd "$PROJECT_ROOT/android" && ./gradlew --stop 2>/dev/null) || true

echo "Clearing Android build caches..."

# Project android/.gradle and build
rm -rf "$PROJECT_ROOT/android/.gradle"
rm -rf "$PROJECT_ROOT/android/build"
rm -rf "$PROJECT_ROOT/android/app/build"

# Reanimated native build cache (force rebuild after reanimated upgrade)
rm -rf "$PROJECT_ROOT/node_modules/react-native-reanimated/android/.cxx" 2>/dev/null || true

# Gradle caches inside node_modules (expo, react-native plugins)
rm -rf "$PROJECT_ROOT/node_modules/@react-native/gradle-plugin/.gradle" 2>/dev/null || true
rm -rf "$PROJECT_ROOT/node_modules/expo-modules-core/expo-module-gradle-plugin/.gradle" 2>/dev/null || true
rm -rf "$PROJECT_ROOT/node_modules/expo-modules-autolinking/android/expo-gradle-plugin/.gradle" 2>/dev/null || true

# User Gradle caches (frees a lot)
if [ -d "$HOME/.gradle/caches" ]; then
  rm -rf "$HOME/.gradle/caches/build-cache-1"
  rm -rf "$HOME/.gradle/caches/9.0.0/executionHistory"
  rm -rf "$HOME/.gradle/caches/9.0.0/md-supplier"
  rm -rf "$HOME/.gradle/caches/9.0.0/md-rule"
  echo "  Cleared ~/.gradle/caches (partial)"
fi

# Optional: remove entire ~/.gradle/caches (uncomment to free more)
# rm -rf "$HOME/.gradle/caches"

echo "Done. Free space:"
df -h .
