// Assets imported as modules resolve to their URL (Vite).
declare module '*.jpg' {
  const src: string
  export default src
}
declare module '*.woff2' {
  const src: string
  export default src
}
