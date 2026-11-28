// Web fonts ship as woff2 assets (the preview CSP blocks external stylesheets) and are registered with the
// FontFace API. All three are SIL Open Font License.
import geistUrl from '../../assets/fonts/GeistMono-var.woff2'
import jetbrainsUrl from '../../assets/fonts/JetBrainsMono-var.woff2'
import plex400Url from '../../assets/fonts/IBMPlexMono-400.woff2'
import plex500Url from '../../assets/fonts/IBMPlexMono-500.woff2'

const FACES: [string, string, FontFaceDescriptors][] = [
  ['Geist Mono', geistUrl, { weight: '100 900' }],
  ['JetBrains Mono', jetbrainsUrl, { weight: '100 800' }],
  ['IBM Plex Mono', plex400Url, { weight: '400' }],
  ['IBM Plex Mono', plex500Url, { weight: '500' }],
]

const w = typeof window !== 'undefined' ? (window as unknown as { __kitFonts?: boolean }) : null
if (w && !w.__kitFonts && typeof FontFace !== 'undefined') {
  w.__kitFonts = true
  for (const [family, url, desc] of FACES) {
    const face = new FontFace(family, `url(${new URL(url, document.baseURI).href}) format("woff2")`, { display: 'swap', ...desc })
    document.fonts.add(face)
    face.load().catch(() => {})
  }
}

const FALLBACK = 'ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace'

export const FONT_STACKS: Record<string, string> = {
  geist: `"Geist Mono", ${FALLBACK}`,
  jetbrains: `"JetBrains Mono", ${FALLBACK}`,
  plex: `"IBM Plex Mono", ${FALLBACK}`,
  system: FALLBACK,
}

export const FONT_NAMES: Record<string, string> = {
  geist: 'Geist Mono',
  jetbrains: 'JetBrains Mono',
  plex: 'IBM Plex Mono',
  system: 'System mono',
}
