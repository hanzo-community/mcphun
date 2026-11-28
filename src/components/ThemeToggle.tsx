// ThemeToggle: one icon button between the page's light paper and Dark. It remembers which light theme it came from
// (Light or Ivory), so switching back returns there. The moon and sun turn through each other as they swap. A
// toggle, so its name stays "Dark theme" and aria-pressed carries the state.
import { useEffect, useRef } from 'react'
import { Moon, Sun } from 'lucide-react'
import type { ThemeName } from '../lib/tokens'
import { buttonClass } from './Button'
import { Icon } from './Icon'

export function ThemeToggle({ theme, onChange, size = 'sm' }: { theme: ThemeName; onChange: (t: ThemeName) => void; size?: 'sm' | 'md' }) {
  const lightRef = useRef<ThemeName>(theme === 'dark' ? 'light' : theme)
  useEffect(() => { if (theme !== 'dark') lightRef.current = theme }, [theme])
  const dark = theme === 'dark'
  return (
    <button type="button" aria-label="Dark theme" aria-pressed={dark} title={dark ? 'Switch to light' : 'Switch to dark'}
      onClick={() => onChange(dark ? lightRef.current : 'dark')} className={buttonClass({ variant: 'ghost', size, iconOnly: true })}>
      <span aria-hidden className="kit-swap">
        <span data-on={!dark}><Icon as={Moon} /></span>
        <span data-on={dark}><Icon as={Sun} /></span>
      </span>
    </button>
  )
}
