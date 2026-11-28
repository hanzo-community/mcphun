// Chapters for each practice area and featured project.
import type { CaseChapter } from '../parts'
import { adultEducationChapters, careerReadinessChapters, k8TutoringChapters, speak2hearChapters } from './practice'

export const CHAPTERS: Record<string, () => CaseChapter[]> = {
  'k8-tutoring': k8TutoringChapters,
  'adult-education': adultEducationChapters,
  'career-readiness': careerReadinessChapters,
  speak2hear: speak2hearChapters,
}
