// The typography style guide as data: the type page and the CSS variables behind the t-* utilities both read
// this table, so the documented scale and the rendered scale cannot disagree.

export type TypeRole = {
  role: string
  cls: string
  size: number
  lh: number
  tracking: string
  caps: boolean
  use: string
  sample: string
}

export const TYPE: TypeRole[] = [
  { role: 'Display', cls: 't-display', size: 48, lh: 56, tracking: '−0.03em', caps: false, use: 'Page titles and hero numerals. One per view.', sample: '561TB' },
  { role: 'Title', cls: 't-title', size: 32, lh: 40, tracking: '−0.02em', caps: false, use: 'Screen and dialog titles.', sample: 'Transfer overview' },
  { role: 'Readout', cls: 't-readout', size: 24, lh: 32, tracking: '−0.01em', caps: false, use: 'Live values, timers, rates.', sample: '0h:12m:43s' },
  { role: 'Heading', cls: 't-heading', size: 18, lh: 24, tracking: '+0.02em', caps: true, use: 'Section heads, secondary values.', sample: 'Less than 15 min.' },
  { role: 'Lead', cls: 't-lead', size: 16, lh: 24, tracking: '0', caps: false, use: 'Introductions and documentation paragraphs.', sample: 'Copies are verified block by block before they count.' },
  { role: 'Label', cls: 't-label', size: 14, lh: 16, tracking: '+0.04em', caps: true, use: 'Cell labels, buttons, tabs, navigation.', sample: 'Data volume' },
  { role: 'Body', cls: 't-body', size: 14, lh: 24, tracking: '0', caps: false, use: 'Running text, inputs, table cells.', sample: 'Every block is verified with a checksum before it is marked as copied.' },
  { role: 'Caption', cls: 't-caption', size: 12, lh: 16, tracking: '+0.04em', caps: true, use: 'Meta, helper text, table heads.', sample: '12,756,809,126,304 files' },
  { role: 'Code', cls: 't-code', size: 12, lh: 16, tracking: '0', caps: false, use: 'Token, class and prop names.', sample: '--line-strong' },
  { role: 'Micro', cls: 't-micro', size: 10, lh: 16, tracking: '+0.08em', caps: true, use: 'Axis ticks and keyboard keys only.', sample: '14:50' },
]

export const TYPE_RULES: [string, string][] = [
  ['One family, one weight', 'Hierarchy comes from size, case and ink. Nothing is ever bold.'],
  ['Labels in capitals, sentences not', 'Label, Heading and Caption are set in capitals with tracking. Lead and Body never are.'],
  ['Numbers are tabular', 'Every digit has the same width and zero is slashed, so columns of values line up.'],
  ['Line height is the grid', 'Every line height is a multiple of 8, so text and boxes share one rhythm.'],
  ['Readable is 12 px and Ink 2', 'Anything a person has to read is Caption or larger, in Ink or Ink 2. Micro and Ink 3 are for ticks, keys and disabled things.'],
]

/** Density: comfortable is the scale above, for pages people read. Compact sets the same roles tighter for product
 *  screens people work in all day (dashboards, consoles), so a page of numbers is not a page of headlines. Caption
 *  stays at 12 px: nothing anyone reads goes below it. Line heights sit on a 4 px half-step. */
export type Density = 'comfortable' | 'compact'
export const COMPACT: Record<string, [size: number, lh: number]> = {
  display: [32, 40], title: [22, 28], readout: [20, 24], heading: [14, 20], lead: [14, 20],
  label: [12, 16], body: [13, 20], caption: [12, 16], code: [12, 16], micro: [10, 12],
}

/** Size + line height for every role at a text scale. Comfortable line heights round up to the 8 px grid. */
export function typeVars(scale: number, density: Density = 'comfortable') {
  const out: Record<string, string> = {}
  for (const t of TYPE) {
    const key = t.cls.slice(2)
    if (density === 'compact') {
      const [size, lh] = COMPACT[key] ?? [t.size, t.lh]
      out[`--t-${key}-fs`] = `${+(size * scale).toFixed(2)}px`
      out[`--t-${key}-lh`] = `${Math.max(12, Math.ceil((lh * scale) / 4 - 0.001) * 4)}px`
      continue
    }
    out[`--t-${key}-fs`] = `${+(t.size * scale).toFixed(2)}px`
    out[`--t-${key}-lh`] = `${Math.max(16, Math.ceil((t.lh * scale) / 8 - 0.001) * 8)}px`
  }
  return out
}
