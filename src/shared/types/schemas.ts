/**
 * Atalho para os tipos gerados a partir do backend (`npm run api:types`).
 *
 * @example type News = Schema<'NewsDetailDTO'>;
 */
import type { components } from './api';

export type Schema<Name extends keyof components['schemas']> = components['schemas'][Name];
