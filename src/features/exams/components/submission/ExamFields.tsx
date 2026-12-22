import { useState, type ReactNode } from 'react';
import { FieldError } from '@/shared/components/form/FieldError';
import { matchesSearch } from '@/shared/utils/searchText';
import { Button } from '@/shared/ui/button';
import { ChoiceChips } from '@/shared/ui/choice-chips';
import { Combobox } from '@/shared/ui/combobox';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { useExamSubjects, useExamTypes } from '../../hooks/useExams';
import { MIN_YEAR, type ExamDescription } from '../../utils/submission';
import { ProfessorFilter } from '../ProfessorFilter';
import { NotListedButton } from './NotListedButton';

interface FieldProps<T> {
  value: T;
  onChange: (value: T) => void;
  error?: string;
  /** Dentro de um diálogo, para a lista rolar. */
  modal?: boolean;
  /** Atalhos sob o campo (ex.: registros parecidos com uma sugestão). */
  children?: ReactNode;
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      {children}
      <FieldError error={error ? { message: error } : undefined} />
    </fieldset>
  );
}

function BackToList({ onClick }: { onClick: () => void }) {
  return (
    <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={onClick}>
      Escolher da lista
    </Button>
  );
}

export function SubjectField({ value, onChange, error, modal, children }: FieldProps<ExamDescription['subject']>) {
  const subjects = useExamSubjects();
  const [search, setSearch] = useState('');
  const options = (subjects.data ?? []).map((item) => ({
    id: item.subjectCode,
    name: `${item.subjectCode} - ${item.name}`,
    title: item.name,
  }));
  const found = options.filter((option) => matchesSearch(option.name, search));

  return (
    <Field label="Disciplina *" error={error}>
      {value?.kind === 'new' ? (
        <div className="space-y-2 rounded-lg border border-dashed p-3">
          <p className="text-xs font-semibold text-muted-foreground">Disciplina nova</p>
          <Input
            aria-label="Código da disciplina nova"
            placeholder="Código (ex.: MC102)"
            maxLength={20}
            className="font-mono uppercase"
            value={value.code}
            onChange={(e) => onChange({ ...value, code: e.target.value })}
          />
          <Input
            aria-label="Nome da disciplina nova"
            placeholder="Nome da disciplina"
            maxLength={120}
            value={value.name}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
          />
          <BackToList onClick={() => onChange(null)} />
        </div>
      ) : (
        <Combobox
          modal={modal}
          selected={value && { id: value.subjectCode, name: `${value.subjectCode} - ${value.name}`, title: value.name }}
          options={found}
          placeholder="Buscar disciplina"
          search={search}
          onSearchChange={setSearch}
          searchLabel="Código ou nome"
          onSelect={(option) => {
            onChange({ kind: 'existing', subjectCode: option.id, name: option.title });
            setSearch('');
          }}
          status={found.length > 0 ? null : subjects.isPending ? 'Carregando...' : 'Nenhuma disciplina encontrada'}
          footer={(close) => (
            <NotListedButton
              onClick={() => {
                close();
                setSearch('');
                onChange({ kind: 'new', code: '', name: '' });
              }}
            />
          )}
        />
      )}
      {children}
    </Field>
  );
}

const NEW_TYPE = 'new';

export function TypeField({ value, onChange, error, children }: FieldProps<ExamDescription['type']>) {
  const types = useExamTypes();
  const options: [string, string][] = [
    ...(types.data ?? []).map((type): [string, string] => [type.id, type.name]),
    [NEW_TYPE, 'Não está na lista'],
  ];

  return (
    <Field label="Tipo de prova *" error={error}>
      <ChoiceChips
        options={options}
        value={value?.kind === 'existing' ? value.id : value ? NEW_TYPE : undefined}
        onChange={(id) => onChange(id === NEW_TYPE ? { kind: 'new', name: '' } : { kind: 'existing', id })}
      />
      {value?.kind === 'new' && (
        <Input
          aria-label="Nome do tipo novo"
          placeholder="Nome do tipo (ex.: Anotações)"
          maxLength={60}
          value={value.name}
          onChange={(e) => onChange({ kind: 'new', name: e.target.value })}
        />
      )}
      {children}
    </Field>
  );
}

export function ProfessorField({
  value,
  onChange,
  error,
  modal,
  emptyLabel = 'Não sei',
  children,
}: FieldProps<ExamDescription['professor']> & { emptyLabel?: string }) {
  return (
    <Field label="Professorie (opcional)" error={error}>
      {value?.kind === 'new' ? (
        <div className="space-y-2 rounded-lg border border-dashed p-3">
          <p className="text-xs font-semibold text-muted-foreground">Professorie que não está na lista</p>
          <Input
            aria-label="Nome de professorie"
            placeholder="Nome completo"
            maxLength={120}
            value={value.name}
            onChange={(e) => onChange({ kind: 'new', name: e.target.value })}
          />
          <BackToList onClick={() => onChange(null)} />
        </div>
      ) : (
        <ProfessorFilter
          modal={modal}
          placeholder={emptyLabel}
          value={value?.professor ?? null}
          onChange={(professor) => onChange(professor && { kind: 'existing', professor })}
          onNotListed={(name) => onChange({ kind: 'new', name })}
        />
      )}
      {children}
    </Field>
  );
}

export function YearField({
  value,
  onChange,
  error,
  placeholder = 'Deixe em branco se não souber',
}: FieldProps<string> & { placeholder?: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor="exam-year">Ano (opcional)</Label>
      <Input
        id="exam-year"
        type="number"
        inputMode="numeric"
        min={MIN_YEAR}
        max={new Date().getFullYear()}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <FieldError error={error ? { message: error } : undefined} />
    </div>
  );
}
