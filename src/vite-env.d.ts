/// <reference types="vite/client" />

declare module '*server/seed.mjs' {
  import type { DatabaseState } from './types';
  export function createSeedDatabase(): DatabaseState;
}
