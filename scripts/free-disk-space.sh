#!/bin/bash
# Звільняє місце на Mac: Gradle, Xcode, CocoaPods, npm, нативні кеші проєкту.
# Запуск: ./scripts/free-disk-space.sh   або   ./scripts/free-disk-space.sh --aggressive

set -e
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
AGGRESSIVE="${1:-}"

echo "=== Місце до очищення ==="
df -h . | tail -1

# ——— Gradle ———
echo ""
echo "Gradle..."
(cd "$PROJECT_ROOT/android" && ./gradlew --stop 2>/dev/null) || true
rm -rf "$PROJECT_ROOT/android/.gradle" "$PROJECT_ROOT/android/build" "$PROJECT_ROOT/android/app/build"
rm -rf "$PROJECT_ROOT/node_modules/react-native-reanimated/android/.cxx" 2>/dev/null || true
rm -rf "$PROJECT_ROOT/node_modules/react-native-worklets/android/.cxx" 2>/dev/null || true
rm -rf "$PROJECT_ROOT/node_modules/react-native-screens/android/.cxx" 2>/dev/null || true
rm -rf "$PROJECT_ROOT/node_modules/@react-native/gradle-plugin/.gradle" 2>/dev/null || true
rm -rf "$PROJECT_ROOT/node_modules/expo-modules-core/expo-module-gradle-plugin/.gradle" 2>/dev/null || true
rm -rf "$PROJECT_ROOT/node_modules/expo-modules-autolinking/android/expo-gradle-plugin/.gradle" 2>/dev/null || true

# Збірки в node_modules (тут виникав "No space" — expo/android/build, Kotlin cache)
echo "  Очищення build у node_modules..."
find "$PROJECT_ROOT/node_modules" -maxdepth 4 -type d \( -name "build" -o -name ".cxx" \) -path "*/android/*" 2>/dev/null | while read -r d; do rm -rf "$d" 2>/dev/null; done
rm -rf "$PROJECT_ROOT/node_modules/expo/android/build" 2>/dev/null || true

if [ "$AGGRESSIVE" = "--aggressive" ]; then
  rm -rf "$HOME/.gradle/caches"
  echo "  Видалено повністю ~/.gradle/caches"
else
  rm -rf "$HOME/.gradle/caches/build-cache-1" 2>/dev/null || true
  rm -rf "$HOME/.gradle/caches/9.0.0/executionHistory" 2>/dev/null || true
  rm -rf "$HOME/.gradle/caches/9.0.0/transforms" 2>/dev/null || true
  echo "  Очищено частину ~/.gradle/caches (повне: --aggressive)"
fi

# ——— Xcode / iOS ———
echo ""
echo "Xcode / iOS..."
rm -rf "$PROJECT_ROOT/ios/build" 2>/dev/null || true
rm -rf "$HOME/Library/Developer/Xcode/DerivedData/WeatherApp-"* 2>/dev/null || true
if [ "$AGGRESSIVE" = "--aggressive" ]; then
  rm -rf "$HOME/Library/Developer/Xcode/DerivedData"
  echo "  Видалено весь DerivedData"
else
  echo "  Очищено DerivedData цього проєкту (все: --aggressive)"
fi

# ——— CocoaPods ———
echo ""
echo "CocoaPods..."
rm -rf "$HOME/Library/Caches/CocoaPods" 2>/dev/null || true
rm -rf "$PROJECT_ROOT/ios/Pods" 2>/dev/null || true
# Зберігаємо Podfile.lock; pods перевстановляться через pod install
echo "  Кеш CocoaPods та ios/Pods видалено (потрібен буде pod install)"

# ——— npm ———
if [ "$AGGRESSIVE" = "--aggressive" ]; then
  echo ""
  echo "npm cache..."
  npm cache clean --force 2>/dev/null || true
  echo "  npm cache очищено"
fi

echo ""
echo "=== Місце після очищення ==="
df -h . | tail -1
echo ""
echo "Готово. Для ще більшого звільнення: ./scripts/free-disk-space.sh --aggressive"
