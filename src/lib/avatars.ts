// Minimal avatar resolver: returns undefined by default so initials render cleanly unless an explicit image is provided.
export function avatarFor(_name: string): string {
  return ''
}
