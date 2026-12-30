import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'

/** Abre Chrome o Chromium. `CHROME_PATH` permite indicar otro ejecutable. */
export function launch() {
  const found = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p))
  // Sin tarjeta gráfica, la mesa en 3D se dibuja por programa.
  return chromium.launch({ args: ['--enable-unsafe-swiftshader'], ...(found ? { executablePath: found } : { channel: 'chrome' }) })
}
