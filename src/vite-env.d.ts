/// <reference types="vite/client" />
/// <reference types="react" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_API_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module 'pretext' {
  export const MeasureText: React.FC<{ children: (measuredRef: React.RefObject<HTMLElement | null>) => React.ReactNode }>
}
