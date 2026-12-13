import { describe, expect, it } from 'vitest';
import { emptyWhatsAppGroupForm, toWhatsAppGroupInput, whatsappGroupSchema } from './whatsappGroupSchema';

const values = { course: 'OUTRO', entryYear: '2026', whatsappLink: ' https://chat.whatsapp.com/abc ' };

describe('whatsappGroupSchema', () => {
  it('converte o ano e limpa o link', () => {
    expect(toWhatsAppGroupInput(whatsappGroupSchema.parse(values))).toEqual({
      course: 'OUTRO',
      entryYear: 2026,
      whatsappLink: 'https://chat.whatsapp.com/abc',
    });
  });

  it('recusa formulário em branco, ano fora do intervalo e link sem http', () => {
    expect(whatsappGroupSchema.safeParse(emptyWhatsAppGroupForm()).success).toBe(false);
    expect(whatsappGroupSchema.safeParse({ ...values, entryYear: '1999' }).success).toBe(false);
    expect(whatsappGroupSchema.safeParse({ ...values, whatsappLink: 'javascript:alert(1)' }).success).toBe(false);
  });
});
