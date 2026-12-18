import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import type { Exam } from '../../api/examsApi';
import { toExternalUrl } from '../../utils/exams';

interface ExamItemProps {
  exam: Exam;
  onEdit: (exam: Exam) => void;
  onDelete: (exam: Exam) => void;
}

export function ExamItem({ exam, onEdit, onDelete }: ExamItemProps) {
  const title = exam.year === null ? exam.type.name : `${exam.type.name} - ${exam.year}`;

  return (
    <li className="flex items-center gap-2 rounded-lg border bg-card p-2 pl-3">
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="truncate text-xs text-muted-foreground">{exam.professor?.name ?? 'Sem professorie'}</p>
      </div>
      <IconButton label={`Abrir PDF de ${title}`} asChild>
        <a href={toExternalUrl(exam.fileUrl)} target="_blank" rel="noopener noreferrer">
          <ExternalLink />
        </a>
      </IconButton>
      <IconButton label={`Editar ${title}`} onClick={() => onEdit(exam)}>
        <Pencil />
      </IconButton>
      <IconButton
        label={`Excluir ${title}`}
        className="text-destructive hover:text-destructive"
        onClick={() => onDelete(exam)}
      >
        <Trash2 />
      </IconButton>
    </li>
  );
}
