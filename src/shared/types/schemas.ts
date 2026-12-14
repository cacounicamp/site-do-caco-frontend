/**
 * Atalho para os tipos gerados a partir do backend (`npm run api:types`).
 *
 * @example type Bulletin = Schema<'BulletinDetailDTO'>;
 */
import type { components } from './api';

export type Schema<Name extends keyof components['schemas']> = components['schemas'][Name];
