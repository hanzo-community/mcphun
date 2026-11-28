// Authentic chapters for Melissa McPhun's teaching practice & featured projects.
import { ArrowUpRight } from 'lucide-react'
import { Button } from '../../components/Button'
import { useTo } from '../../landing/links'
import { PERSON } from '../data'
import { Facts, Findings, makeChapters, Prose, RULE } from '../parts'

function Speak2HearCard() {
  return (
    <div className={`flex flex-col gap-[var(--s4)] border-[length:var(--bw)] border-solid border-[var(--line-strong)] bg-[var(--surface)] p-[var(--s4)]`}>
      <div className="flex flex-wrap items-baseline justify-between gap-[var(--s2)]">
        <span className="t-caption text-[color:var(--ink-2)]">Live web application</span>
        <span className="t-caption text-[color:var(--ink-2)]">speak2hear.hanzo.app</span>
      </div>
      <div className="flex flex-col gap-[var(--s2)]">
        <h3 className="t-title">Try Speak2Hear</h3>
        <p className="max-w-[58ch] t-body text-[color:var(--ink-2)]">
          Speak2Hear is live and ready to explore. Walk through a structured, agent-assisted mediation session designed to help people slow down, express what matters clearly, and genuinely hear the other side.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-[var(--s2)]">
        <Button variant="primary" iconEnd={ArrowUpRight} href={PERSON.speak2hearUrl} target="_blank" rel="noopener noreferrer">
          Open speak2hear.hanzo.app
        </Button>
        <a
          href={PERSON.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="kit-draw t-label text-[color:var(--ink-2)] outline-none s-hover:text-[color:var(--ink)] s-focus:ring-focus"
        >
          GitHub ({PERSON.githubHandle})
        </a>
      </div>
    </div>
  )
}

function InquiryPrompt({ label }: { label: string }) {
  const to = useTo()
  return (
    <div className={`flex flex-wrap items-center justify-between gap-[var(--s3)] border-t-[length:var(--bw)] ${RULE} pt-[var(--s4)]`}>
      <p className="max-w-[52ch] t-body text-[color:var(--ink-2)]">{label}</p>
      <Button variant="primary" {...to('/contact')}>Get in touch</Button>
    </div>
  )
}

export function k8TutoringChapters() {
  return makeChapters([
    {
      id: 'how-it-works',
      title: 'Calm structure, clear foundations',
      lead: 'Every student gets a plan shaped around what they actually need—not a one-size-fits-all packet.',
      body: (
        <div className="flex flex-col gap-[var(--s6)]">
          <Prose>
            <p>
              In elementary and middle school, a single missed concept in phonics, reading comprehension, or math operations can quietly make every following unit feel overwhelming. Students often conclude they are simply “not good at math” or “hate reading” when what they really need is a calm reset.
            </p>
            <p>
              Sessions begin by locating what already feels steady and identifying the specific skills that will create the biggest lift in day-to-day schoolwork. From there, we build a predictable weekly rhythm that replaces homework battles with real competence.
            </p>
          </Prose>
          <Findings
            items={[
              ['Foundational Literacy', 'Reading fluency, comprehension strategies, vocabulary, and clear structured writing from early elementary through eighth grade.'],
              ['Math Fluency & Reasoning', 'Number sense, fractions, word problems, and pre-algebra—focusing on why methods work so students do not freeze on unfamiliar problems.'],
              ['Study Skills & Confidence', 'Breaking assignments into steps, organizing materials, checking work independently, and building trust in their own thinking.'],
            ]}
          />
          <InquiryPrompt label="Looking for K–8 tutoring in Martinez or the East Bay? Reach out with your student’s grade level and goals." />
        </div>
      ),
    },
  ])
}

export function adultEducationChapters() {
  return makeChapters([
    {
      id: 'instruction',
      title: 'Built for adult learners’ real lives',
      lead: 'Structured GED preparation and English as a Second Language coursework that respects your time and experience.',
      body: (
        <div className="flex flex-col gap-[var(--s6)]">
          <Prose>
            <p>
              Returning to school as an adult takes courage—especially while balancing work shifts, family responsibilities, and daily life. My adult education instruction focuses on clarity, steady pacing, and practical habits you can sustain across a real week.
            </p>
            <p>
              Whether a learner is preparing for the four GED subject exams or strengthening English speaking, listening, and reading skills, every class connects directly to concrete personal and professional goals.
            </p>
          </Prose>
          <Findings
            cols={2}
            items={[
              ['GED Preparation', 'Focused instruction across Reasoning through Language Arts, Mathematical Reasoning, Science, and Social Studies—paired with targeted error logs and calm test-day pacing.'],
              ['English as a Second Language (ESL)', 'Practical speaking, listening, reading, and writing for everyday life, community participation, and workplace confidence.'],
            ]}
          />
          <Facts
            cols={2}
            rows={[
              ['Credentials', 'Advanced studies and credentials in Adult Education & ESL'],
              ['Academic Foundation', 'B.A. in Humanities (SFSU) · Education Credential (University of Phoenix)'],
            ]}
          />
        </div>
      ),
    },
  ])
}

export function careerReadinessChapters() {
  return makeChapters([
    {
      id: 'bridge',
      title: 'From enterprise tech to the classroom',
      lead: 'Career readiness works best when it reflects how real hiring teams and workplaces actually operate.',
      body: (
        <div className="flex flex-col gap-[var(--s6)]">
          <Prose>
            <p>
              Before returning full-time to education, I spent years working in software, high-tech sales, enterprise channel sales, and technology partnerships—including telecommunications and data storage (such as NICE inContact). That background gave me a clear, practical sense of what employers value when hiring and promoting people.
            </p>
            <p>
              In career-readiness coursework, we strip away intimidating jargon and focus on clear communication: telling your work story honestly, preparing calmly for interviews, and building repeatable job-search habits.
            </p>
          </Prose>
          <Findings
            items={[
              ['Plain-Language Resumes', 'Translating prior jobs, caregiving, or transferable responsibilities into clear, credible accomplishments.'],
              ['Interview Practice', 'Rehearsing real questions out loud so learners walk in steady, prepared, and able to answer follow-ups naturally.'],
              ['Workplace Communication', 'Professional email, scheduling, collaboration, and navigating workplace expectations with confidence.'],
            ]}
          />
        </div>
      ),
    },
  ])
}

export function speak2hearChapters() {
  return makeChapters([
    {
      id: 'mediation',
      title: 'Why hard conversations need structure',
      lead: 'Exploring how calm, agent-assisted mediation helps people move from defensiveness to clarity.',
      body: (
        <div className="flex flex-col gap-[var(--s6)]">
          <Prose>
            <p>
              Difficult conversations fail quickly when people feel unheard or cornered. Speak2Hear is an active web application I am building to explore how guided, agent-assisted mediation can slow a conversation down, clarify what each person actually means, and surface workable next steps.
            </p>
            <p>
              Drawing on lessons from teaching, family communication, and enterprise partnerships, Speak2Hear focuses on practical dialogue rather than winning an argument.
            </p>
          </Prose>
          <Findings
            items={[
              ['Slow the Tempo', 'Structured turn-taking keeps high-stakes conversations from spiraling into reactive back-and-forth.'],
              ['Surface Underlying Needs', 'Helps translate frustration into clear statements about what matters most to each participant.'],
              ['Reflect Before Solving', 'Checks mutual understanding first so agreements rest on real alignment rather than assumptions.'],
            ]}
          />
          <Speak2HearCard />
        </div>
      ),
    },
  ])
}
