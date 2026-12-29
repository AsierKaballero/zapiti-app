import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'

/** Abre Chrome o Chromium. `CHROME_PATH` permite indicar otro ejecutable. */
export function launch() {
  const found = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p))
  return chromium.launch(found ? { executablePath: found } : { channel: 'chrome' })
}
