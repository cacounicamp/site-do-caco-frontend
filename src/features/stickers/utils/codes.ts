import type { RedemptionCode } from '../api/stickersApi';

export const CODE_MIN_LENGTH = 8;
export const CODE_MAX_LENGTH = 12;

export const isValidCode = (code: string) => code.length >= CODE_MIN_LENGTH && code.length <= CODE_MAX_LENGTH;

/** O QR Code traz o endereço de resgate (ou só o código): o código é o último trecho. */
export function extractCode(scanned: string): string | null {
  const path = scanned.trim().split(/[?#]/)[0];
  const code = path.split('/').filter(Boolean).pop() ?? '';
  return isValidCode(code) ? code : null;
}

export type CodeStatus = 'available' | 'used' | 'expired';

export function codeStatus(code: Pick<RedemptionCode, 'used' | 'expiresAt'>, now = new Date()): CodeStatus {
  if (code.used) return 'used';
  if (code.expiresAt && new Date(code.expiresAt) <= now) return 'expired';
  return 'available';
}

/** O código vale até o fim do dia escolhido. */
export function toExpiration(date: Date): string {
  const end = new Date(date);
  end.setHours(23, 59, 59, 0);
  return end.toISOString();
}
