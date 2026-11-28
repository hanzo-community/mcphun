import { createContext, useContext, type ReactNode } from 'react'
import type { KitParams } from '../lib/defaults'

export type Sec = { id: string; title: string; desc?: ReactNode; body: ReactNode }
export type Group = 'Start' | 'Foundations' | 'Components' | 'Widgets' | 'Commerce' | 'Analytics' | 'Portfolio' | 'Screens' | 'Structure' | 'Sections' | 'Pages' | 'Illustrations' | 'Applications'
export type PageDef = {
  id: string
  title: string
  group: Group
  lead: string
  /** Component names this page documents, shown as Code chips under the lead. */
  exports?: string[]
  /** Optional block under the lead (the overview uses it for the stat cells). */
  header?: (p: KitParams) => ReactNode
  sections: (p: KitParams) => Sec[]
  /** Small live specimen for the overview's page cards. */
  thumb?: () => ReactNode
  blurb: string
}

type Docs = { splitStages: boolean; go: (id: string) => void; pages: PageDef[] }
export const DocsCtx = createContext<Docs>({ splitStages: false, go: () => {}, pages: [] })
export const useDocs = () => useContext(DocsCtx)
