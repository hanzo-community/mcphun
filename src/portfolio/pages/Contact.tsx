// /contact: inquiry form for K–8 tutoring, adult education, or project inquiries, plus direct email & links.
import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, Mail } from 'lucide-react'
import { Button } from '../../components/Button'
import { StatusMark } from '../../components/Display'
import { Select, TextArea, TextField } from '../../components/Fields'
import { Form, type Submit } from '../../components/Form'
import { Icon } from '../../components/Icon'
import type { ScrollMark } from '../../components/PageScroll'
import { Reveal, RiseText } from '../../components/portfolio/Text'
import { useTo } from '../../landing/links'
import { LocalTime } from '../chrome'
import { PERSON, projectOf } from '../data'
import { BAND, BIG, CopyEmail, RULE, WRAP } from '../parts'

export const CONTACT_MARKS: ScrollMark[] = [{ id: 'top', label: 'Contact', index: '' }]

const TOPICS = ['K–8 Private Tutoring', 'GED Preparation', 'Adult ESL', 'Career Readiness', 'Speak2Hear / General']
const FORMATS = [
  { value: 'in-person', label: 'In-person (Martinez / East Bay)' },
  { value: 'online', label: 'Online' },
  { value: 'either', label: 'Either / Not sure' },
]
const EMAIL = /^\S+@\S+\.\S+$/
const PILL =
  'inline-flex h-[var(--h-sm)] items-center gap-[var(--s1)] border-[length:var(--bw)] border-solid border-[var(--line-strong)] px-[var(--s1)] t-label outline-none transition-[background-color,border-color,color] duration-[var(--dur)] s-hover:border-[var(--ink)] s-focus:ring-focus aria-pressed:border-[var(--ink)] aria-pressed:bg-[var(--ink)] aria-pressed:text-[color:var(--inverse)] aria-checked:border-[var(--ink)] aria-checked:bg-[var(--ink)] aria-checked:text-[color:var(--inverse)]'

function Inquiry({ about }: { about?: string }) {
  const to = useTo()
  const p = about ? projectOf(about) : undefined
  const [topics, setTopics] = useState<string[]>(p ? [p.title === 'Speak2Hear' ? 'Speak2Hear / General' : 'K–8 Private Tutoring'] : ['K–8 Private Tutoring'])
  const [format, setFormat] = useState('either')
  const [timeline, setTimeline] = useState('This month')
  const [v, setV] = useState({ name: '', email: '', note: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [ready, setReady] = useState<{ name: string; email: string; mailto: string } | null>(null)

  const submit = (e: Submit) => {
    const message = (e.currentTarget.querySelector('textarea')?.value ?? v.note).trim()
    const next: Record<string, string> = {}
    if (!v.name.trim()) next.name = 'Please share your name.'
    if (!EMAIL.test(v.email.trim())) next.email = 'Please enter a valid email address.'
    if (message.length < 12) next.message = 'Share a sentence or two about grade level, goals, or how I can help.'
    setErrors(next)
    if (!Object.keys(next).length) {
      const subject = `Inquiry from ${v.name.trim()} (${topics.join(', ') || 'General'})`
      const body = [
        `Name: ${v.name.trim()}`,
        `Email: ${v.email.trim()}`,
        `Topic: ${topics.join(', ') || 'General'}`,
        `Format: ${FORMATS.find(f => f.value === format)?.label ?? format}`,
        `Timeline: ${timeline}`,
        '',
        message,
      ].join('\n')
      const mailto = `mailto:${PERSON.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      setReady({ name: v.name.trim(), email: v.email.trim(), mailto })
    }
  }

  if (ready) {
    return (
      <div role="status" className="kit-print-in flex flex-col gap-[var(--s4)] border-[length:var(--bw)] border-solid border-[var(--ink)] bg-[var(--surface)] p-[var(--s4)]">
        <span className="grid size-[var(--s5)] place-items-center border-[length:var(--bw)] border-solid border-[var(--ink)]">
          <Icon as={Check} />
        </span>
        <div className="flex flex-col gap-[var(--s1)]">
          <h2 className="t-title">Ready to send, {ready.name.split(' ')[0]}.</h2>
          <p className="t-body text-[color:var(--ink-2)]">
            Open your email app below to send your prefilled message directly to {PERSON.email}, or copy the address and send from any inbox.
          </p>
        </div>
        <div className="flex flex-wrap gap-[var(--s1)]">
          <Button variant="primary" icon={Mail} href={ready.mailto}>
            Open email to {PERSON.email}
          </Button>
          <Button variant="secondary" onClick={() => setReady(null)}>
            Edit message
          </Button>
          <Button variant="ghost" {...to('/blog')}>
            Read the blog
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Form onSubmit={submit} className={`flex flex-col gap-[var(--s4)] border-[length:var(--bw)] ${RULE} bg-[var(--surface)] p-[var(--s3)] @[720px]:p-[var(--s4)]`}>
      {p && (
        <p className="flex items-center gap-[var(--s1)] t-caption text-[color:var(--ink-2)]">
          Regarding <span className="t-label text-[color:var(--ink)]">{p.title}</span>
        </p>
      )}
      <div className="grid gap-[var(--s3)] @[640px]:grid-cols-2">
        <TextField label="Your name" required error={errors.name} onChange={x => setV(s => ({ ...s, name: x }))} />
        <TextField label="Email" type="email" required error={errors.email} onChange={x => setV(s => ({ ...s, email: x }))} />
      </div>
      <fieldset className="flex flex-col gap-[var(--s1)]">
        <legend className="pb-[var(--s1)] t-caption text-[color:var(--ink-2)]">How can I help? Select any</legend>
        <div className="flex flex-wrap gap-[var(--s1)]">
          {TOPICS.map(k => (
            <button
              key={k}
              type="button"
              aria-pressed={topics.includes(k)}
              onClick={() => setTopics(s => (s.includes(k) ? s.filter(x => x !== k) : [...s, k]))}
              className={PILL}
            >
              {k}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-[var(--s1)]">
        <legend className="pb-[var(--s1)] t-caption text-[color:var(--ink-2)]">Preferred format</legend>
        <div role="radiogroup" aria-label="Preferred format" className="flex flex-wrap gap-[var(--s1)]">
          {FORMATS.map(b => (
            <button key={b.value} type="button" role="radio" aria-checked={format === b.value} onClick={() => setFormat(b.value)} className={PILL}>
              {b.label}
            </button>
          ))}
        </div>
      </fieldset>
      <Select
        label="Timeline"
        options={['As soon as possible', 'This month', 'Next semester / term', 'Flexible']}
        defaultValue={timeline}
        onChange={setTimeline}
      />
      <TextArea
        label="A few details"
        rows={5}
        maxLength={1200}
        error={errors.message}
        placeholder="Grade level or subject area, what has been challenging, and your general weekly availability…"
      />
      <div className="flex flex-wrap items-center justify-between gap-[var(--s2)]">
        <p className="t-caption text-[color:var(--ink-2)]">Prepares a direct message to {PERSON.email}.</p>
        <Button type="submit" variant="primary" iconEnd={ArrowRight}>
          Continue to email
        </Button>
      </div>
    </Form>
  )
}

export function ContactPage({ query }: { query: URLSearchParams }) {
  const about = query.get('ref') ?? undefined
  return (
    <section id="top" aria-labelledby="top-title" className={`${BAND} bg-[var(--canvas)]`}>
      <div className={`${WRAP} grid gap-[var(--s6)] pt-[var(--s6)] pb-[var(--s10)] @[720px]:pt-[var(--s10)] @[960px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @[960px]:gap-[var(--s8)]`}>
        <div className="flex min-w-0 flex-col gap-[var(--s5)]">
          <RiseText as="h1" id="top-title" text="Start a conversation" className={`${BIG} max-w-[14ch]`} />
          <Reveal delay={150}>
            <div className="flex flex-col gap-[var(--s3)]">
              <p className="max-w-[44ch] t-lead text-[color:var(--ink-2)]">
                Whether you are looking for K–8 tutoring in Martinez and the East Bay, have a question about adult education, or want to connect about Speak2Hear, feel free to reach out directly.
              </p>
              <p className="inline-flex items-center gap-[var(--s1)] t-label">
                <StatusMark tone="positive" />
                {PERSON.availability}
              </p>
              <dl className={`flex flex-col border-t-[length:var(--bw)] ${RULE}`}>
                {([
                  ['Email', <CopyEmail key="e" />],
                  ['Location', `${PERSON.city} · ${PERSON.region}`],
                  ['Local time', <LocalTime key="t" />],
                  [
                    'GitHub',
                    <a
                      key="gh"
                      href={PERSON.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="kit-draw inline-flex items-center gap-[4px] outline-none s-focus:ring-focus"
                    >
                      {PERSON.githubHandle}
                      <Icon as={ArrowUpRight} size={12} />
                    </a>,
                  ],
                  [
                    'Project',
                    <a
                      key="s2h"
                      href={PERSON.speak2hearUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="kit-draw inline-flex items-center gap-[4px] outline-none s-focus:ring-focus"
                    >
                      speak2hear.hanzo.app
                      <Icon as={ArrowUpRight} size={12} />
                    </a>,
                  ],
                ] as const).map(([k, v]) => (
                  <div key={k} className={`flex items-baseline justify-between gap-[var(--s2)] border-b-[length:var(--bw)] ${RULE} py-[var(--s2)]`}>
                    <dt className="t-caption text-[color:var(--ink-2)]">{k}</dt>
                    <dd className="text-end t-body">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
        <Inquiry about={about} />
      </div>
    </section>
  )
}
