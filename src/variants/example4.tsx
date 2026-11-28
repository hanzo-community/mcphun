// Entry root for Melissa McPhun's personal educator site and blog.
import { useEffect, useState } from 'react'
import { ToastProvider } from '../components/Feedback'
import { Expressive } from '../components/Micro'
import { KIT_DEFAULTS, TICK_DEFAULTS, TOKEN_DEFAULTS, type KitParams } from '../lib/defaults'
import { KitRoot, type ThemeName } from '../lib/tokens'
import { Portfolio } from '../portfolio/Portfolio'

const DEFAULTS = {
  ...TOKEN_DEFAULTS,
  ...TICK_DEFAULTS,
  ...KIT_DEFAULTS,
  route: '/',
  intro: false,
}
type P = typeof DEFAULTS

export default function App(raw: Partial<P>) {
  const p = { ...DEFAULTS, ...raw } as P
  const [theme, setTheme] = useState<ThemeName>(p.theme as ThemeName)
  useEffect(() => setTheme(p.theme as ThemeName), [p.theme])
  return (
    <KitRoot p={p as unknown as KitParams} theme={theme}>
      <ToastProvider duration={p.toastDuration}>
        <Expressive>
          <Portfolio route={p.route} theme={theme} onTheme={setTheme} intro={p.intro} />
        </Expressive>
      </ToastProvider>
    </KitRoot>
  )
}
