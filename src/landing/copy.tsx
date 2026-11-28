// The landing kit's content: the words every block reads, from one context so a param edit reaches every block.
// The defaults describe the kit's own product (moving and verifying data); swap them to brief any other product.
import { createContext, useContext } from 'react'
import { ArrowLeftRight, Boxes, CalendarClock, FileCheck2, Gauge, ShieldCheck } from 'lucide-react'
import type { IconType } from '../components/Icon'

export type Feature = { icon: IconType; title: string; body: string }
export type Tier = { name: string; monthly: number | null; blurb: string; cta: string; features: string[]; featured?: boolean }
export type Quote = { quote: string; name: string; role: string; company: string; metric?: [string, string] }

export const LANDING_DEFAULTS = {
  brand: 'Minimal',
  announce: 'v2.4 · Block-level verification is now on by default',
  eyebrow: 'Data transfer for teams',
  headline: 'Move petabytes. Lose nothing.',
  lead: 'Minimal copies any volume to any cloud, verifies every block on arrival, and tells you exactly where things stand.',
  primaryCta: 'Start a transfer',
  secondaryCta: 'Read the docs',
  proof: 'Trusted by 1,200 teams moving 40 PB a month',
  ctaHeadline: 'Your next copy, verified.',
  ctaLead: 'Start free with 1 TB. No card, no contract, every block checked.',
}
export type LandingCopy = typeof LANDING_DEFAULTS & {
  nav: string[]; customers: string[]; features: Feature[]; stats: [string, string, number][]; steps: [string, string][]
  quotes: Quote[]; tiers: Tier[]; faqs: { q: string; a: string }[]; footer: [string, string[]][]
}

export function buildCopy(p: Partial<typeof LANDING_DEFAULTS>): LandingCopy {
  const c = { ...LANDING_DEFAULTS, ...p }
  return {
    ...c,
    nav: ['Product', 'Pricing', 'Docs', 'Changelog', 'Company'],
    customers: ['Northwind', 'Halcyon', 'Parallel', 'Kestrel', 'Meridian', 'Atlas Labs', 'Fieldnote', 'Quarry'],
    features: [
      { icon: ShieldCheck, title: 'Every block verified', body: 'A checksum per block on arrival. Nothing counts as copied until it matches.' },
      { icon: Gauge, title: 'Line-rate throughput', body: 'Parallel lanes saturate the link and back off on their own when it is shared.' },
      { icon: ArrowLeftRight, title: 'Any source, any cloud', body: 'Drives, NAS, S3, GCS and Azure, in either direction, with one command.' },
      { icon: CalendarClock, title: 'Schedules that hold', body: 'Nightly, weekly or on a trigger. Missed windows catch up instead of piling up.' },
      { icon: Boxes, title: 'Resume, never restart', body: 'A dropped link costs the block in flight, not the transfer. Copies pick up where they stopped.' },
      { icon: FileCheck2, title: 'Reports you can file', body: 'Every job ends with a manifest: what moved, what was checked, what was retried.' },
    ],
    stats: [['40 PB', 'Moved every month', 72], ['99.999%', 'Blocks verified first time', 96], ['36 GB/s', 'Peak single-job rate', 58], ['0', 'Blocks lost since 2021', 100]],
    steps: [
      ['Point it at a source', 'A drive, a NAS share or a bucket. Minimal reads the tree and sizes the job before anything moves.'],
      ['Choose where it lands', 'Pick a destination and a policy: verify every block, keep versions, encrypt at rest.'],
      ['Watch it arrive', 'Lanes fill the link, blocks are checked as they land, and you get a manifest at the end.'],
    ],
    quotes: [
      { quote: 'We moved 2.1 PB of camera originals over a weekend and had a signed manifest on Monday. Not one block retried twice.', name: 'Ada Moreau', role: 'Head of Storage', company: 'Northwind', metric: ['2.1 PB', 'in 54 hours'] },
      { quote: 'The progress is honest. When it says twelve minutes, it is twelve minutes.', name: 'Jonas Reil', role: 'Post-production lead', company: 'Halcyon' },
      { quote: 'It replaced three scripts and a spreadsheet. The audit team asks for the manifests by name now.', name: 'Priya Natarajan', role: 'IT director', company: 'Meridian' },
      { quote: 'Resuming after a dropped link used to mean starting over. Now it costs us one block.', name: 'Tomás Ibarra', role: 'Systems engineer', company: 'Kestrel' },
    ],
    tiers: [
      { name: 'Starter', monthly: 0, blurb: 'For trying it on real data.', cta: 'Start free', features: ['1 TB a month', '2 parallel lanes', 'Block verification', 'Community support'] },
      { name: 'Team', monthly: 49, blurb: 'For teams moving data every week.', cta: 'Start a trial', featured: true, features: ['50 TB a month', '8 parallel lanes', 'Schedules and triggers', 'Manifests and audit log', 'Email support'] },
      { name: 'Enterprise', monthly: null, blurb: 'For archives measured in petabytes.', cta: 'Talk to us', features: ['Unlimited volume', 'Unlimited lanes', 'SSO and roles', 'Dedicated region', '24/7 support with SLA'] },
    ],
    faqs: [
      { q: 'How is a block verified?', a: 'Each block is hashed at the source and again on arrival. A block counts as copied only when the two checksums match; otherwise it is retried.' },
      { q: 'What happens if the link drops?', a: 'The transfer pauses and resumes from the last verified block. You lose at most the block that was in flight.' },
      { q: 'Which storage can I copy between?', a: 'Local drives, SMB and NFS shares, S3-compatible buckets, Google Cloud Storage and Azure Blob, in any direction.' },
      { q: 'Is my data encrypted?', a: 'In transit with TLS 1.3, and at rest when the destination supports it. Keys never leave your account.' },
      { q: 'Can I try it without a card?', a: 'Yes. Starter is free up to 1 TB a month and needs only an email address.' },
    ],
    footer: [
      ['Product', ['Transfers', 'Schedules', 'Manifests', 'Integrations', 'Pricing']],
      ['Developers', ['Docs', 'CLI', 'API reference', 'Status', 'Changelog']],
      ['Company', ['About', 'Customers', 'Careers', 'Press']],
      ['Legal', ['Privacy', 'Terms', 'Security', 'DPA']],
    ],
  }
}

export const LandingCtx = createContext<LandingCopy>(buildCopy({}))
export const useCopy = () => useContext(LandingCtx)
