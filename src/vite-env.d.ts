/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_API_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module 'pretext' {
  export const MeasureText: React.FC<{ children: (measuredRef: any) => React.ReactNode }>;
}
