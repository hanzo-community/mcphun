// /about: Melissa McPhun's verified biography, teaching principles, career path, education & credentials, and methods.
import { ArrowUpRight } from 'lucide-react'
import type { ScrollMark } from '../../components/PageScroll'
import { Slide } from '../../components/Micro'
import { Reveal, RiseText } from '../../components/portfolio/Text'
import { Illustration } from '../../illustration/Illustration'
import { CropMarks } from '../../illustration/parts'
import { ArrowLink, LocalTime } from '../chrome'
import { EDUCATION, EXPERIENCE, FOCUS_TAGS, METHODS, PERSON, PRINCIPLES } from '../data'
import { BAND, Facts, Head, HERO, RULE, WRAP } from '../parts'
import { ContactBand } from './Home'

export const ABOUT_MARKS: ScrollMark[] = [
  { id: 'top', label: 'About', index: '' },
  { id: 'principles', label: 'Principles', index: '01' },
  { id: 'experience', label: 'Background', index: '02' },
  { id: 'education', label: 'Education', index: '03' },
  { id: 'contact', label: 'Contact', index: '04' },
]

const LIST = `grid border-t-[length:var(--bw)] ${RULE}`
const ITEM = `grid gap-x-[var(--s3)] gap-y-[var(--s-h)] border-b-[length:var(--bw)] ${RULE} py-[var(--s2)] @[720px]:grid-cols-[calc(var(--u)*16)_minmax(0,1fr)_minmax(0,1fr)] @[720px]:items-baseline`

export function AboutPage() {
  return (
    <>
      <section id="top" aria-labelledby="top-title" className={`${BAND} bg-[var(--surface)]`}>
        <div className={`${WRAP} grid gap-[var(--s6)] pt-[var(--s6)] pb-[var(--s8)] @[720px]:pt-[var(--s10)] @[960px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @[960px]:gap-[var(--s8)]`}>
          <figure className="m-0 flex flex-col gap-[var(--s1)] @[960px]:sticky @[960px]:top-[calc(var(--sticky-top)+var(--s4))] @[960px]:self-start">
            <div className="relative aspect-[4/5] overflow-hidden border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--canvas)]">
              <Illustration scene="bloom" detail={0.48} density={0.45} className="absolute inset-0" label="Stippled botanical illustration for Melissa McPhun" />
              <CropMarks />
            </div>
            <figcaption className="flex justify-between t-caption text-[color:var(--ink-2)]">
              <span>
                {PERSON.city} · {PERSON.region}
              </span>
              <LocalTime />
            </figcaption>
          </figure>
          <div className="flex min-w-0 flex-col gap-[var(--s5)]">
            <RiseText as="h1" id="top-title" text="Calm foundations for K–8 and adult learners." className={`${HERO} max-w-[16ch]`} />
            <Reveal delay={150}>
              <div className="flex max-w-[60ch] flex-col gap-[var(--s2)] t-lead text-[color:var(--ink-2)]">
                <p>
                  I’m {PERSON.name}, an educator based in {PERSON.city} in the East Bay (Contra Costa County). I run an independent K–8 private tutoring practice and teach adult education—covering GED preparation, English as a Second Language (ESL), and career-readiness coursework.
                </p>
                <p>
                  Before returning full-time to education, I spent years in software, high-tech sales, enterprise channel sales, and technology partnerships—including telecommunications and data storage (such as NICE inContact). That career shapes how I teach: practical communication, clear structure, and genuine respect for every learner’s goals.
                </p>
                <p>
                  Alongside teaching, I build{' '}
                  <a
                    href={PERSON.speak2hearUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="kit-draw text-[color:var(--ink)] outline-none s-focus:ring-focus"
                  >
                    Speak2Hear
                  </a>
                  , a web tool exploring agent-assisted mediation for hard conversations.
                </p>
              </div>
            </Reveal>
            <Facts
              cols={2}
              rows={[
                ['Based in', `${PERSON.city} (${PERSON.region})`],
                ['K–8 Tutoring', 'Foundational literacy, math, study skills & confidence'],
                ['Adult Education', 'GED preparation, ESL & career-readiness coursework'],
                [
                  'Elsewhere',
                  <span key="links" className="inline-flex flex-wrap gap-x-[var(--s2)] gap-y-[2px]">
                    <a href={PERSON.speak2hearUrl} target="_blank" rel="noopener noreferrer" className="kit-hover inline-flex items-center gap-[3px] outline-none s-focus:ring-focus">
                      <span className="kit-draw">Speak2Hear</span>
                      <Slide as={ArrowUpRight} size={12} dir="ne" />
                    </a>
                    <a href={PERSON.githubUrl} target="_blank" rel="noopener noreferrer" className="kit-hover inline-flex items-center gap-[3px] outline-none s-focus:ring-focus">
                      <span className="kit-draw">GitHub</span>
                      <Slide as={ArrowUpRight} size={12} dir="ne" />
                    </a>
                  </span>,
                ],
              ]}
            />
            <ArrowLink to="/cv" className="self-start">
              Curriculum vitae
            </ArrowLink>
          </div>
        </div>
      </section>

      <section id="principles" aria-labelledby="principles-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--canvas)]`}>
        <div className={`${WRAP} flex flex-col gap-[var(--s6)] py-[var(--s8)] @[720px]:py-[var(--s12)]`}>
          <Head id="principles-title" title="Five teaching principles" lead="The ideas that anchor every tutoring session and adult education class." />
          <ol className={LIST}>
            {PRINCIPLES.map(([t, b], i) => (
              <Reveal
                as="li"
                key={t}
                delay={i * 60}
                className={`grid gap-[var(--s2)] border-b-[length:var(--bw)] ${RULE} py-[var(--s4)] @[960px]:grid-cols-[calc(var(--u)*12)_minmax(0,5fr)_minmax(0,6fr)] @[960px]:items-baseline`}
              >
                <span className="t-caption text-[color:var(--ink-2)]">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[clamp(24px,3cqi,38px)] leading-[1.12] tracking-[-0.03em]">{t}</span>
                <span className="max-w-[48ch] t-lead text-[color:var(--ink-2)]">{b}</span>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section id="experience" aria-labelledby="experience-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--surface)]`}>
        <div className={`${WRAP} grid gap-[var(--s6)] py-[var(--s8)] @[720px]:py-[var(--s12)] @[960px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @[960px]:gap-[var(--s8)]`}>
          <div className="flex flex-col gap-[var(--s4)]">
            <Head id="experience-title" title="Career path" />
            <ol className={LIST}>
              {EXPERIENCE.map(([period, where, what]) => (
                <li key={where} className={ITEM}>
                  <span className="t-caption text-[color:var(--ink-2)]">{period}</span>
                  <span className="t-heading">{where}</span>
                  <span className="t-body text-[color:var(--ink-2)]">{what}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col gap-[var(--s4)]">
            <p className="t-caption text-[color:var(--ink-2)]">Focus areas</p>
            <ul className="grid grid-cols-2 border-s-[length:var(--bw)] border-t-[length:var(--bw)] border-solid border-[var(--line)]">
              {FOCUS_TAGS.map(c => (
                <li
                  key={c}
                  className={`flex min-h-[calc(var(--u)*8)] items-center border-e-[length:var(--bw)] border-b-[length:var(--bw)] ${RULE} px-[var(--s2)] py-[var(--s1)] t-body`}
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="education" aria-labelledby="education-title" className={`${BAND} border-t-[length:var(--bw)] ${RULE} bg-[var(--canvas)]`}>
        <div className={`${WRAP} grid gap-[var(--s8)] py-[var(--s8)] @[720px]:py-[var(--s12)] @[960px]:grid-cols-2`}>
          <div className="flex flex-col gap-[var(--s4)]">
            <Head id="education-title" title="Education & credentials" />
            <ul className={LIST}>
              {EDUCATION.map(([cred, inst, focus]) => (
                <li key={cred} className={`flex flex-col gap-[var(--s-h)] border-b-[length:var(--bw)] ${RULE} py-[var(--s3)]`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-[var(--s2)]">
                    <span className="t-heading">{cred}</span>
                    <span className="t-caption text-[color:var(--ink-2)]">{inst}</span>
                  </div>
                  <p className="t-body text-[color:var(--ink-2)]">{focus}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-[var(--s4)]">
            <Head title="How sessions & classes run" />
            <dl className={LIST}>
              {METHODS.map(([k, v]) => (
                <div key={k} className={`grid grid-cols-[calc(var(--u)*18)_minmax(0,1fr)] gap-x-[var(--s2)] border-b-[length:var(--bw)] ${RULE} py-[var(--s2)]`}>
                  <dt className="t-caption text-[color:var(--ink-2)]">{k}</dt>
                  <dd className="t-body">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <ContactBand />
    </>
  )
}
