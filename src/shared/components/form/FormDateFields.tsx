import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { DatePicker } from '@/shared/components/form/DatePicker';
import { TimeInput } from '@/shared/components/form/TimeInput';

interface FieldProps<TValues extends FieldValues, TOutput> {
  control: Control<TValues, unknown, TOutput>;
  name: FieldPath<TValues>;
  label?: string;
}

/** `DatePicker` ligado ao react-hook-form. */
export function DateField<TValues extends FieldValues, TOutput>({
  control,
  name,
  label,
}: FieldProps<TValues, TOutput>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <DatePicker
          label={label}
          value={field.value}
          onChange={(date) => field.onChange(date ?? null)}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

/** `TimeInput` ligado ao react-hook-form. */
export function TimeField<TValues extends FieldValues, TOutput>({
  control,
  name,
  label,
  placeholder,
}: FieldProps<TValues, TOutput> & { placeholder?: string }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <TimeInput
          label={label}
          placeholder={placeholder}
          value={field.value}
          onChange={field.onChange}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
