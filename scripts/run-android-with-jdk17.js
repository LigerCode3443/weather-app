#!/usr/bin/env node
/**
 * Runs Expo Android build with JAVA_HOME set to JDK 17+ (required by Gradle 9).
 * Tries: java_home -v 17, then Homebrew openjdk@17 paths.
 */
const { execSync, spawn } = require('child_process');
const path = require('path');

const POSSIBLE_JDK17_PATHS = [
  // Homebrew Apple Silicon
  '/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home',
  '/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home',
  // Homebrew Intel
  '/usr/local/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home',
  '/usr/local/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home',
  // macOS system
  '/Library/Java/JavaVirtualMachines/openjdk-17.jdk/Contents/Home',
  '/Library/Java/JavaVirtualMachines/openjdk-21.jdk/Contents/Home',
];

function findJava17() {
  try {
    const out = execSync('/usr/libexec/java_home -v 17 2>/dev/null', { encoding: 'utf8', shell: true });
    const home = out.trim();
    if (home) return home;
  } catch (_) {}
  try {
    const out = execSync('/usr/libexec/java_home -v 21 2>/dev/null', { encoding: 'utf8', shell: true });
    const home = out.trim();
    if (home) return home;
  } catch (_) {}
  const fs = require('fs');
  for (const p of POSSIBLE_JDK17_PATHS) {
    if (fs.existsSync(path.join(p, 'bin', 'java'))) return p;
  }
  return null;
}

const javaHome = findJava17();
if (javaHome) {
  const env = { ...process.env, JAVA_HOME: javaHome };
  const result = spawn('npx', ['expo', 'run:android'], {
    stdio: 'inherit',
    shell: true,
    env,
    cwd: path.resolve(__dirname, '..'),
  });
  result.on('close', (code) => process.exit(code ?? 0));
} else {
  console.error('JDK 17+ not found. Install with: brew install openjdk@17');
  console.error('Then set JAVA_HOME or run this script again.');
  process.exit(1);
}
