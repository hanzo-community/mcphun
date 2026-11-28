// Melissa McPhun's personal educator site: verified profile, teaching practice, featured projects, blog posts, and background.
import type { SceneId } from '../illustration/scenes'
import type { Art } from '../illustration/types'

export const PERSON = {
  name: 'Melissa McPhun',
  first: 'Melissa',
  role: 'Educator · K–8 Private Tutor & Adult Education Instructor',
  shortRole: 'Educator & Private Tutor',
  city: 'Martinez, CA',
  cityShort: 'Martinez',
  region: 'East Bay · Contra Costa County',
  tz: 'America/Los_Angeles',
  email: 'mcphun@gmail.com',
  availability: 'Accepting K–8 tutoring inquiries',
  githubUrl: 'https://github.com/mcphun-spec',
  githubHandle: '@mcphun-spec',
  speak2hearUrl: 'https://speak2hear.hanzo.app',
  elsewhere: [
    { label: 'GitHub', text: '@mcphun-spec', href: 'https://github.com/mcphun-spec' },
    { label: 'Speak2Hear', text: 'speak2hear.hanzo.app', href: 'https://speak2hear.hanzo.app' },
  ],
}

/* ---- Practice & Projects ---------------------------------------------------------------------------------------- */
export type Discipline = 'tutoring' | 'adult-ed' | 'career' | 'tools'
export const DISCIPLINES: { id: Discipline; label: string }[] = [
  { id: 'tutoring', label: 'K–8 Tutoring' },
  { id: 'adult-ed', label: 'Adult Education' },
  { id: 'career', label: 'Career Readiness' },
  { id: 'tools', label: 'Projects' },
]

export type Highlight = { label: string; value: string }
export type Project = {
  slug: string
  title: string
  audience: string
  /** One line: what it is. */
  line: string
  tag: string
  role: string
  format: string
  location: string
  disciplines: Discipline[]
  scene: SceneId
  art: Partial<Art>
  summary: string
  highlights: Highlight[]
  externalUrl?: string
  externalLabel?: string
}

export const PROJECTS: Project[] = [
  {
    slug: 'k8-tutoring',
    title: 'K–8 Private Tutoring',
    audience: 'Elementary & Middle School Learners',
    line: 'Personalized foundational literacy, math, study skills, and confidence building for K–8 students.',
    tag: 'Independent Practice',
    role: 'Private Tutor',
    format: '1-on-1 individualized sessions',
    location: 'Martinez & East Bay, CA',
    disciplines: ['tutoring'],
    scene: 'bloom',
    art: { invert: false, screen: 'stipple', shape: 'round', detail: 0.52, density: 0.48, level: -0.06 },
    summary:
      'When an elementary or middle school student starts avoiding homework, the issue is rarely effort—it is usually an earlier skill that moved past before it felt solid. My independent K–8 practice slows down to locate those foundational gaps in reading, writing, and math, builds practical study habits, and helps students trust their own thinking again.',
    highlights: [
      { value: 'Grades K–8', label: 'Elementary and middle school learners' },
      { value: 'Literacy & Math', label: 'Foundational fluency, comprehension, and problem solving' },
      { value: 'Study Skills', label: 'Organization, pacing, and independent work routines' },
      { value: 'Confidence First', label: 'Clear milestones that turn avoidance into momentum' },
    ],
  },
  {
    slug: 'adult-education',
    title: 'Adult Education: GED & ESL',
    audience: 'Adult Learners',
    line: 'Structured GED preparation and English as a Second Language coursework built for real adult schedules.',
    tag: 'Adult Education',
    role: 'Adult Education Instructor',
    format: 'Classroom & small-group instruction',
    location: 'East Bay · Contra Costa County',
    disciplines: ['adult-ed'],
    scene: 'current',
    art: { detail: 0.42, density: 0.44 },
    summary:
      'Adult learners bring resilience, work experience, and family responsibilities into every class. In GED preparation and ESL instruction, clarity and respect for time matter most: breaking exams into manageable weekly milestones, connecting reading and writing directly to everyday life, and building steady fluency without condescension.',
    highlights: [
      { value: 'GED Prep', label: 'Reasoning through Language Arts, Math, Science & Social Studies' },
      { value: 'Adult ESL', label: 'Conversational fluency, workplace English, and reading clarity' },
      { value: 'Practical Pacing', label: 'Repeatable weekly systems built around work and family' },
      { value: 'Credentialed', label: 'Advanced studies and credentials in Adult Education & ESL' },
    ],
  },
  {
    slug: 'career-readiness',
    title: 'Career Readiness',
    audience: 'Job Seekers & Career Changers',
    line: 'Workplace communication, resume clarity, and interview preparation informed by enterprise technology.',
    tag: 'Adult Education',
    role: 'Career-Readiness Instructor',
    format: 'Coursework, workshops & advising',
    location: 'Martinez & East Bay, CA',
    disciplines: ['career', 'adult-ed'],
    scene: 'lattice',
    art: { detail: 0.36, level: -0.1 },
    summary:
      'Before returning full-time to education, I spent years in software, high-tech sales, enterprise channel sales, and technology partnerships—including telecommunications and data storage (such as NICE inContact). I bring that firsthand view of hiring, teamwork, and clear communication directly into career-readiness classes.',
    highlights: [
      { value: 'Plain Language', label: 'Translating prior experience into clear resumes and narratives' },
      { value: 'Interviews', label: 'Structured practice for real workplace conversations' },
      { value: 'Tech Perspective', label: 'Grounded in enterprise software, sales, and partnerships' },
      { value: 'Actionable Steps', label: 'Concrete weekly job-search habits rather than generic advice' },
    ],
  },
  {
    slug: 'speak2hear',
    title: 'Speak2Hear',
    audience: 'Featured Project',
    line: 'Agent-assisted mediation for hard conversations—helping people slow down, clarify intent, and truly hear each other.',
    tag: 'Live Web App',
    role: 'Creator & Builder',
    format: 'Interactive web application',
    location: 'speak2hear.hanzo.app',
    disciplines: ['tools'],
    scene: 'ridge',
    art: { detail: 0.48 },
    summary:
      'Hard conversations—between family members, colleagues, or neighbors—often break down before anyone finishes explaining what actually matters to them. Speak2Hear explores how calm, structured, agent-assisted mediation can help people step back from defensiveness, reflect accurately, and reach clearer understanding.',
    highlights: [
      { value: 'Live App', label: 'Try it directly at speak2hear.hanzo.app' },
      { value: 'Guided Dialogue', label: 'Structured prompts that slow heated exchanges down' },
      { value: 'Mutual Clarity', label: 'Focuses on underlying needs and accurate reflection' },
      { value: 'Built in Hanzo', label: 'Active project alongside teaching and writing' },
    ],
    externalUrl: 'https://speak2hear.hanzo.app',
    externalLabel: 'Open Speak2Hear',
  },
]

export const projectOf = (slug: string) => PROJECTS.find(p => p.slug === slug)
export const nextOf = (slug: string) => PROJECTS[(PROJECTS.findIndex(p => p.slug === slug) + 1) % PROJECTS.length]
export const disciplineLabel = (d: Discipline) => DISCIPLINES.find(x => x.id === d)?.label ?? d

export const FOCUS_TAGS = [
  'K–8 Private Tutoring',
  'Foundational Literacy',
  'Elementary & Middle Math',
  'Study Skills',
  'GED Preparation',
  'Adult ESL',
  'Career Readiness',
  'Martinez, California',
  'Speak2Hear',
]

export const SERVICES: { title: string; body: string; work: string[] }[] = [
  {
    title: 'K–8 Private Tutoring',
    body: 'One-on-one support in reading comprehension, writing, foundational math, and study organization—tailored to how your child actually learns.',
    work: ['k8-tutoring'],
  },
  {
    title: 'GED Preparation',
    body: 'Clear, structured preparation across all GED subject areas with diagnostic check-ins, realistic pacing, and practical test-day strategy.',
    work: ['adult-education'],
  },
  {
    title: 'English as a Second Language',
    body: 'Supportive adult ESL instruction centered on real-world speaking, listening, reading, and workplace communication.',
    work: ['adult-education'],
  },
  {
    title: 'Career Readiness',
    body: 'Resume building, interview practice, and workplace communication informed by years in enterprise technology and channel partnerships.',
    work: ['career-readiness'],
  },
]

/* ---- Blog ------------------------------------------------------------------------------------------------------- */
export type Block = { h: string } | { p: string } | { q: string } | { list: string[] }
export type BlogPost = {
  slug: string
  title: string
  date: string
  minutes: number
  topic: string
  dek: string
  body: Block[]
  related?: string
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'helping-k8-students-rebuild-confidence',
    title: 'Helping K–8 Students Rebuild Confidence After Falling Behind',
    date: '2026-10-14',
    minutes: 5,
    topic: 'K–8 Tutoring',
    related: 'k8-tutoring',
    dek: 'When an elementary or middle school student shuts down over homework, the fastest way forward is almost always backing up two steps.',
    body: [
      {
        p: 'By the time a parent reaches out for tutoring, homework has usually become the hardest hour of the evening. A fourth-grader insists they hate reading; a seventh-grader stares at a math worksheet and says they are simply bad at numbers. In almost every case, what looks like stubbornness or low motivation is actually self-protection.',
      },
      {
        p: 'Classroom schedules have to keep moving. If a student misses a week during fractions, or never felt secure decoding multi-syllable words in second grade, every unit that follows asks them to build on a loose plank. Eventually it feels safer not to try than to keep guessing wrong in front of peers.',
      },
      { h: 'Start with a calm diagnosis, not a grade-level drill' },
      {
        p: 'Pushing harder on tonight’s worksheet rarely fixes a foundational gap. In our first few sessions, I look for the last place the work felt automatic and calm. Sometimes backing up one grade level for twenty minutes unlocks three months of current classwork—because suddenly the student can see the mechanics rather than memorizing steps blindly.',
      },
      { q: 'Confidence does not come from telling a child they are smart. It comes from showing them a problem they could not solve last week and watching them solve it on their own.' },
      { h: 'Make progress visible in small increments' },
      {
        p: 'Kids remember evidence far better than pep talks. Keeping sessions predictable—a short warm-up they can win, one focused concept taught plainly, guided practice, and a two-minute check where they explain the idea back in their own words—turns anxiety into routine.',
      },
      { h: 'Three shifts that help at home' },
      {
        list: [
          'Separate practice time from grading. When a child knows mistakes during practice are data rather than a verdict, they ask better questions.',
          'Keep study blocks short and bounded. Twenty-five focused minutes with a clear finish line beats two tearful hours at the kitchen table.',
          'Ask "show me where it stopped making sense" instead of "why didn’t you finish?" That single question turns a power struggle into problem solving.',
        ],
      },
      {
        p: 'Once a student realizes that confusion is temporary and solvable, the whole posture changes. The homework gets lighter, and more importantly, they stop deciding in fifth grade what kind of learner they are allowed to be.',
      },
    ],
  },
  {
    slug: 'what-enterprise-tech-taught-me-about-adult-education',
    title: 'What Enterprise Tech Taught Me About Adult Education & Career Readiness',
    date: '2026-09-22',
    minutes: 6,
    topic: 'Adult Education',
    related: 'career-readiness',
    dek: 'Years in software, enterprise channel sales, and tech partnerships gave me an unfiltered view of what actually opens doors at work.',
    body: [
      {
        p: 'People are sometimes surprised by my career path: years working in software, high-tech sales, enterprise channel sales, and technology partnerships—including telecommunications and data storage at companies like NICE inContact—before returning full-time to education. In practice, those two worlds overlap far more than most people expect.',
      },
      {
        p: 'In enterprise technology, I spent every week listening to teams explain complex systems, negotiate priorities across partners, and evaluate whether someone could be trusted to follow through. When I teach adult education and career-readiness courses today, those exact observations shape how we prepare students for the job market.',
      },
      { h: 'Clarity beats buzzwords every time' },
      {
        p: 'Adult learners often assume employers want stiff, corporate phrasing on a resume or in an interview. In reality, hiring managers are scanning for plain answers to three questions: What have you actually handled reliably? How do you communicate when something goes wrong? And are you steady to learn what comes next?',
      },
      { q: 'A non-linear career is not a liability when you can narrate the skills you carried from one chapter to the next.' },
      { h: 'Translating real life into workplace language' },
      {
        p: 'Many GED and ESL students undervalue the experience they already have—running a busy shift, coordinating schedules across languages, training new coworkers, or managing family logistics under tight constraints. Those are genuine operational skills. Half of career readiness is helping learners name what they already do well without underselling it.',
      },
      { h: 'Habits I bring from tech into the classroom' },
      {
        list: [
          'Prepare for interviews out loud, not just on paper. Real fluency shows up when you can answer a follow-up question calmly.',
          'Treat every email, application, and calendar invite as a small demonstration of reliability.',
          'Break a daunting career transition into weekly deliverables—two tailored applications, one informational conversation, one practiced story—so momentum stays concrete.',
        ],
      },
      {
        p: 'Good adult education respects the person sitting in the room. It connects classroom literacy and credentials directly to dignity, autonomy, and better options at work.',
      },
    ],
  },
  {
    slug: 'practical-study-systems-for-ged-and-esl',
    title: 'Practical Study Systems for GED & Adult ESL Learners',
    date: '2026-08-18',
    minutes: 5,
    topic: 'Study Systems',
    related: 'adult-education',
    dek: 'Most adult learners do not lack determination—they lack a study routine that survives a forty-hour workweek and family life.',
    body: [
      {
        p: 'The most common trap I see in adult GED and ESL classes is the "Sunday marathon." A motivated student plans to study for four hours on Sunday afternoon, life interrupts, they miss the block, and by Tuesday they feel behind enough to skip class. Study plans built for teenagers with open afternoons rarely survive an adult week.',
      },
      { h: 'Design for twenty repeatable minutes' },
      {
        p: 'Consistency outperforms intensity, especially for language acquisition and math reasoning. A twenty-minute routine anchored to something that already happens—morning coffee, a lunch break, or right after the kids go to bed—compounds far faster than occasional heroic sessions.',
      },
      { h: 'Keep an error log instead of rereading' },
      {
        p: 'Rereading a highlighted GED workbook feels productive while hiding what has not stuck yet. Instead, I encourage students to keep a simple two-column notebook: on the left, the exact question or grammar pattern they missed; on the right, a one-sentence explanation in their own words of why the right answer works. Reviewing ten past mistakes takes five minutes and targets the exact points that move scores.',
      },
      { q: 'For ESL learners, speaking imperfectly in real sentences builds fluency faster than waiting to feel completely ready.' },
      { h: 'A four-part weekly rhythm' },
      {
        list: [
          'Two short active-recall sessions (practice questions or vocabulary used in original sentences, not passive reading).',
          'One timed mini-section each week so exam pacing feels familiar long before test day.',
          'One real-world reading or listening habit—a local East Bay news article, workplace memo, or short podcast with notes.',
          'One honest check-in to celebrate what got easier, not just what remains to be learned.',
        ],
      },
      {
        p: 'Whether a student is preparing for their first GED subject test or building confidence speaking English in a new community, a humane system beats willpower every single week.',
      },
    ],
  },
  {
    slug: 'building-speak2hear-hard-conversations',
    title: 'Building Speak2Hear: Thoughtful Tools for Hard Conversations',
    date: '2026-07-30',
    minutes: 4,
    topic: 'Projects',
    related: 'speak2hear',
    dek: 'Why I started exploring agent-assisted mediation—and what teaching taught me about helping people actually hear one another.',
    body: [
      {
        p: 'If you spend enough time in classrooms, parent conferences, and enterprise teams, you see the same pattern everywhere: most painful conflicts are not caused by people having nothing in common. They happen because once a conversation feels threatening, both sides start rehearsing their defense instead of listening.',
      },
      {
        p: 'That observation led me to build Speak2Hear—an experimental web application for agent-assisted mediation during hard conversations. The goal is never to replace human empathy or automate relationships; it is to offer a calm third structure when emotions make it hard to stay clear.',
      },
      { h: 'Slowing the pace changes the outcome' },
      {
        p: 'Good mediation does a few remarkably simple things well. It slows the tempo down. It separates observation from accusation. And it checks whether each person actually feels understood before anyone jumps to solutions.',
      },
      { q: 'People rarely move toward compromise until they believe the other person accurately understands what is at stake for them.' },
      { h: 'What Speak2Hear focuses on' },
      {
        list: [
          'Helping each side articulate what happened and what they need without escalating the wording.',
          'Reflecting back the core concern clearly so misunderstandings surface early.',
          'Guiding the conversation toward concrete, realistic next steps both people can live with.',
        ],
      },
      {
        p: 'Speak2Hear is live at speak2hear.hanzo.app as an ongoing project alongside my tutoring and adult education work. I am continuing to refine it from real-world lessons in communication, patience, and clarity.',
      },
    ],
  },
]

export const blogOf = (slug: string) => BLOG_POSTS.find(n => n.slug === slug)
export const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

/* ---- Background & Credentials (Strictly verified facts) --------------------------------------------------------- */
export const EXPERIENCE: [period: string, where: string, what: string][] = [
  [
    'Current',
    'Independent K–8 Private Tutoring',
    'Personalized foundational literacy, math, study skills, and confidence building for elementary and middle school learners in Martinez and the East Bay.',
  ],
  [
    'Current',
    'Adult Education Instructor',
    'Teaching GED preparation, English as a Second Language (ESL), and career-readiness coursework for adult learners.',
  ],
  [
    'Active Project',
    'Speak2Hear (speak2hear.hanzo.app)',
    'Building an agent-assisted mediation tool designed to bring structure and clarity to difficult conversations.',
  ],
  [
    'Prior Career',
    'Software, High-Tech Sales & Enterprise Partnerships',
    'Years in software, high-tech sales, enterprise channel sales, and technology partnerships—including telecommunications and data storage (such as NICE inContact)—before returning full-time to education.',
  ],
]

export const EDUCATION: [credential: string, institution: string, focus: string][] = [
  ['Adult Education & ESL', 'Advanced Studies & Credentials', 'Specialized preparation in adult literacy, GED instruction, and English as a Second Language.'],
  ['Education Credential', 'University of Phoenix', 'Foundations of classroom instruction, curriculum planning, and learner assessment.'],
  ['B.A. in Humanities', 'San Francisco State University', 'Broad grounding in reading, writing, critical analysis, and human communication.'],
]

export const PRINCIPLES: [string, string][] = [
  ['Meet the learner where they are', 'Real progress starts with an honest, calm picture of what already feels solid—never shame about what is missing.'],
  ['Foundations before speed', 'Rushing through grade-level work on shaky fundamentals creates frustration; securing the base unlocks everything after it.'],
  ['Confidence through evidence', 'Learners trust themselves when they can look back and see problems they solved independently.'],
  ['Systems beat willpower', 'Short, predictable routines survive busy family evenings and forty-hour adult workweeks.'],
  ['Respect every learner’s time', 'Whether a student is eight years old or returning for a GED, instruction should be clear, practical, and purposeful.'],
]

export const METHODS: [string, string][] = [
  ['K–8 Tutoring', 'Diagnostic check-ins, explicit literacy & math modeling, guided practice, and parent summaries'],
  ['GED Prep', 'Four-subject pacing plans, targeted error logs, and realistic timed practice'],
  ['Adult ESL', 'Everyday conversation, workplace communication, reading comprehension, and clear grammar'],
  ['Career Readiness', 'Plain-language resumes, interview rehearsal, and translating prior work into clear strengths'],
  ['Communication Tools', 'Exploring thoughtful technology through Speak2Hear (speak2hear.hanzo.app)'],
]
