import { z } from 'zod';
import type { LocationInput } from '../api/locationsApi';

const isWebUrl = (value: string) => value === '' || /^https?:\/\/\S+$/i.test(value);

export const locationSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome').max(255, 'No máximo 255 caracteres'),
  address: z.string().trim().max(500, 'No máximo 500 caracteres'),
  locationUrl: z
    .string()
    .trim()
    .max(1000, 'No máximo 1000 caracteres')
    .refine(isWebUrl, 'Use um link que comece com https://'),
});

export type LocationFormValues = z.infer<typeof locationSchema>;

export const emptyLocationForm: LocationFormValues = { name: '', address: '', locationUrl: '' };

export const locationDraftSchema = z.object({ name: z.string(), address: z.string(), locationUrl: z.string() });

export const toLocationInput = (values: LocationFormValues): LocationInput => ({
  name: values.name,
  address: values.address || null,
  locationUrl: values.locationUrl || null,
});
