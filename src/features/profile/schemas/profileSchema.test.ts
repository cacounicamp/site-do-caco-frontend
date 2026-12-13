import { describe, expect, it } from 'vitest';
import { profileFormSchema, toProfileFormInput, yearOptions, type ProfileFormValues } from './profileFormSchema';
import { toProfileFormData } from './profileSchema';

describe('toProfileFormData', () => {
  it('não envia avatar quando a foto não mudou', () => {
    expect([...toProfileFormData('Ana', null).keys()]).toEqual(['name']);
  });
});

describe('profileForm', () => {
  const values: ProfileFormValues = { course: 'OUTRO', otherCourseName: '', entryYear: '2024' };

  it('exige o nome do curso só em "Outro"', () => {
    expect(profileFormSchema.safeParse(values).success).toBe(false);
    expect(profileFormSchema.safeParse({ ...values, course: 'CIENCIAS_DA_COMPUTACAO' }).success).toBe(true);
  });

  it('envia o nome só em "Outro"', () => {
    const input = toProfileFormInput({ ...values, course: 'CIENCIAS_DA_COMPUTACAO', otherCourseName: 'x' });
    expect(input).toEqual({ course: 'CIENCIAS_DA_COMPUTACAO', entryYear: 2024 });
  });

  it('lista os anos até 2018 e o "antes"', () => {
    expect(yearOptions(2020).map((o) => o.value)).toEqual(['2020', '2019', '2018', '2017']);
  });
});
