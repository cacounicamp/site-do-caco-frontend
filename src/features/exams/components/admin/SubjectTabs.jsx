import { Plus, X } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/lib/utils';

export function SubjectTabs({ subjects, selected, onSelect, onAdd, onDelete }) {
  return (
    <div className="flex flex-wrap gap-2">
      {subjects.map((subject) => {
        const active = selected?.subjectCode === subject.subjectCode;
        return (
          <span key={subject.subjectCode} className={cn('inline-flex items-center rounded-full', active ? 'bg-blue-600 text-white' : 'bg-muted hover:bg-muted/70')}>
            <button type="button" aria-pressed={active} title={subject.name} onClick={() => onSelect(subject.subjectCode)} className="py-1.5 pl-3 pr-1.5 text-sm font-semibold font-mono">
              {subject.subjectCode}
            </button>
            <button type="button" aria-label={`Excluir disciplina ${subject.subjectCode}`} onClick={() => onDelete(subject)} className="py-1.5 pl-1 pr-2.5 opacity-70 hover:opacity-100">
              <X size={14} />
            </button>
          </span>
        );
      })}

      <Button type="button" variant="outline" size="sm" onClick={onAdd} className="rounded-full border-2 border-dashed">
        <Plus size={16} /> Adicionar Matéria
      </Button>
    </div>
  );
}
