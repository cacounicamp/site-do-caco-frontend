import { Edit, ExternalLink, FileText, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import type { Exam } from '../../api/examsApi';
import { toExternalUrl } from '../../utils/exams';

interface ExamItemProps {
  exam: Exam;
  onEdit: (exam: Exam) => void;
  onDelete: (exam: Exam) => void;
}

export function ExamItem({ exam, onEdit, onDelete }: ExamItemProps) {
  const title = `${exam.type.name} - ${exam.year}`;

  return (
    <li className="border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3 mb-3">
        <div className="shrink-0 p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
          <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold text-sm">{title}</h3>
          <p className="text-xs text-muted-foreground truncate">{exam.professor?.name ?? 'Sem professorie'}</p>
        </div>
      </div>

      <div className="flex gap-1 justify-between items-center border-t pt-2">
        <div className="flex gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={() => onEdit(exam)}>
            <Edit size={14} /> Editar
          </Button>
          <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => onDelete(exam)}>
            <Trash2 size={14} /> Excluir
          </Button>
        </div>
        <Button asChild variant="ghost" size="sm">
          <a
            href={toExternalUrl(exam.fileUrl)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Abrir PDF de ${title}`}
          >
            <ExternalLink size={16} />
          </a>
        </Button>
      </div>
    </li>
  );
}
