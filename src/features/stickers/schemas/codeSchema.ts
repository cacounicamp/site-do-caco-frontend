import { z } from 'zod';

export const codeSchema = z.object({
  quantity: z
    .number({ error: 'Informe a quantidade' })
    .int('Use um número inteiro')
    .min(1, 'Quantidade deve ser maior que 0')
    .max(500, 'Quantidade máxima é 500'),
  oneTimeUse: z.boolean(),
  expiresAt: z
    .date()
    .nullable()
    .refine((date) => date === null || date >= new Date(new Date().setHours(0, 0, 0, 0)), 'A data já passou'),
});

export type CodeFormValues = z.input<typeof codeSchema>;
