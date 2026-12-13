import { Controller } from 'react-hook-form';
import { DatePicker } from '@/shared/components/DatePicker';
import { TimeInput } from '@/shared/components/TimeInput';

/** `DatePicker` ligado ao react-hook-form. */
export function DateField({ control, name, label }) {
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
export function TimeField({ control, name, label, placeholder }) {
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
