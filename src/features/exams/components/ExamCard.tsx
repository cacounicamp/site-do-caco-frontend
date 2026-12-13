import { Calendar, ExternalLink, FileText } from 'lucide-react';
import type { Exam } from '../api/examsApi';
import { examTypeStyle } from '../labels';
import { toExternalUrl } from '../utils/exams';

export function ExamCard({ exam }: { exam: Exam }) {
  const style = examTypeStyle(exam.type);

  return (
    <a
      href={toExternalUrl(exam.fileUrl)}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative block border rounded-lg overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all bg-white dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className={`h-2 ${style.stripe}`} />

      <div className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="shrink-0 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl group-hover:scale-110 transition-transform">
            <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${style.badge}`}>{exam.type.name}</span>
        </div>

        <h3 className="font-bold text-lg mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {exam.subject.subjectCode}
        </h3>
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{exam.subject.name}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600 dark:text-gray-400 mb-4">
          <span className="flex items-center gap-1.5 font-medium">
            <Calendar size={15} />
            {exam.year}
          </span>
          {exam.professor && (
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400 truncate max-w-[140px]">
              {exam.professor.name}
            </span>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t dark:border-gray-700 text-sm text-blue-600 dark:text-blue-400 font-semibold">
          Abrir
          <ExternalLink
            size={16}
            className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
          />
        </div>
      </div>

      <div className="absolute inset-0 rounded-lg border-2 border-blue-500 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </a>
  );
}
