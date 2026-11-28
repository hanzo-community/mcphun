// Form: a <form> whose submit works everywhere — including a sandboxed frame without allow-forms (the Forge preview),
// where the browser blocks native submission and never fires `submit`. A click on a submit button, or Enter in a text
// field, calls onSubmit directly and cancels the native submission, so the handler runs exactly once in every context.
import { useRef, type FormHTMLAttributes, type KeyboardEvent, type MouseEvent } from 'react'

/** What onSubmit receives: enough of a submit event for validation code (preventDefault is a no-op). */
export type Submit = { preventDefault: () => void; currentTarget: HTMLFormElement }

const NOT_TEXT = ['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'file', 'color']

export function Form({ onSubmit, children, ...rest }: Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> & { onSubmit: (e: Submit) => void }) {
  const ref = useRef<HTMLFormElement>(null)
  const fire = () => { if (ref.current) onSubmit({ preventDefault: () => {}, currentTarget: ref.current }) }
  const click = (e: MouseEvent<HTMLFormElement>) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement | HTMLInputElement>('button, input[type=submit]')
    if (!b || !ref.current?.contains(b) || b.type !== 'submit' || b.disabled) return
    e.preventDefault()
    fire()
  }
  const key = (e: KeyboardEvent<HTMLFormElement>) => {
    const t = e.target
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || !(t instanceof HTMLInputElement) || NOT_TEXT.includes(t.type)) return
    e.preventDefault()
    fire()
  }
  return (
    <form ref={ref} noValidate {...rest} onClickCapture={click} onKeyDown={key} onSubmit={e => { e.preventDefault(); fire() }}>
      {children}
    </form>
  )
}
