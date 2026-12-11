// Loads this app's server-side settings from one central file outside the code: <user home>/frontend-config/shared.env
// (/home/ubuntu/frontend-config/shared.env on the server). The same file feeds every SylphCorps frontend, so a secret such
// as NEWS_API_KEY lives in exactly one place and never in the repository, a build, or a .env file.
//
// Format: one KEY=value per line; blank lines and lines starting with # are ignored. Values already present in the
// process environment win over the file, so a service manager or shell can still override a setting.
// Set SCM_FRONTEND_ENV_FILE to use a different path.
//
// Imported first by next.config.mjs, which Next evaluates before it starts the server or the build.
import { existsSync, readFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

export function parseEnvFile(text) {
  const values = {}
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith("#")) continue
    const separator = line.indexOf("=")
    if (separator < 1) continue
    const key = line.slice(0, separator).trim().replace(/^export\s+/, "")
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue
    let value = line.slice(separator + 1).trim()
    if (value.length >= 2 && (value[0] === '"' || value[0] === "'") && value.endsWith(value[0])) {
      value = value.slice(1, -1)
    }
    values[key] = value
  }
  return values
}

export function loadSharedEnv({
  file = process.env.SCM_FRONTEND_ENV_FILE || join(homedir(), "frontend-config", "shared.env"),
  env = process.env,
} = {}) {
  if (!existsSync(file)) return { file, found: false, applied: [] }
  const applied = []
  for (const [key, value] of Object.entries(parseEnvFile(readFileSync(file, "utf8")))) {
    if (env[key] === undefined) {
      env[key] = value
      applied.push(key)
    }
  }
  return { file, found: true, applied }
}

const result = loadSharedEnv()
if (!result.found && !process.env.NEWS_API_KEY) {
  // Names the file only; never prints a value.
  console.warn(`[config] ${result.file} was not found and NEWS_API_KEY is not set; calls to the backend API will fail.`)
}
