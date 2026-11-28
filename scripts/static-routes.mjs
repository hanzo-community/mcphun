import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const DIST = join(process.cwd(), 'dist')
const ENTRY = join(DIST, 'index.html')

const ROUTES = [
  'blog',
  'blog/helping-k8-students-rebuild-confidence',
  'blog/what-enterprise-tech-taught-me-about-adult-education',
  'blog/practical-study-systems-for-ged-and-esl',
  'blog/building-speak2hear-hard-conversations',
  'notes',
  'work',
  'work/k8-tutoring',
  'work/adult-education',
  'work/career-readiness',
  'work/speak2hear',
  'practice',
  'about',
  'contact',
  'cv',
  'colophon',
]

for (const route of ROUTES) {
  const dir = join(DIST, route)
  mkdirSync(dir, { recursive: true })
  copyFileSync(ENTRY, join(dir, 'index.html'))
}

copyFileSync(ENTRY, join(DIST, '404.html'))
console.log(`Generated ${ROUTES.length} static route entry points + 404.html`)
