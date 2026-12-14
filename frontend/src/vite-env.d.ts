/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL base da API (ex.: https://api.meusite.com). Padrão: http://localhost:3000 */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
