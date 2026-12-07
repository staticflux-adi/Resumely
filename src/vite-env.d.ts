/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional base URL of your own AI proxy (see services/aiWriter.ts). */
  readonly VITE_AI_ENDPOINT?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
