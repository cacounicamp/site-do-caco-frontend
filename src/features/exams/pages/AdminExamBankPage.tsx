import { useState } from 'react';
import { FileQuestion, Plus } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import type { Exam, Subject } from '../api/examsApi';
import { ExamFormDialog } from '../components/admin/ExamFormDialog';
import { ExamItem } from '../components/admin/ExamItem';
import { SubjectFormDialog } from '../components/admin/SubjectFormDialog';
import { SubjectTabs } from '../components/admin/SubjectTabs';
import { useDeleteExam, useDeleteSubject, useManagedExams, useManagedSubjects } from '../hooks/useExams';

const byYearThenType = (a: Exam, b: Exam) => b.year - a.year || a.type.displayOrder - b.type.displayOrder;

interface LoadErrorProps {
  query: { error: Error | null; refetch: () => unknown };
  what: string;
}

function LoadError({ query, what }: LoadErrorProps) {
  return (
    <div className="space-y-3 py-12 text-center">
      <p role="alert" className="text-destructive">
        Erro ao carregar {what}: {query.error?.message}
      </p>
      <Button variant="outline" onClick={() => query.refetch()}>
        Tentar novamente
      </Button>
    </div>
  );
}

interface ExamListProps {
  subject: Subject;
  onCreate: () => void;
  onEdit: (exam: Exam) => void;
  onDelete: (exam: Exam) => void;
}

function ExamList({ subject, onCreate, onEdit, onDelete }: ExamListProps) {
  const exams = useManagedExams();

  if (exams.error && !exams.data) return <LoadError query={exams} what="provas" />;
  if (!exams.data) return <Spinner className="py-12" />;

  const visible = exams.data.filter((exam) => exam.subject.subjectCode === subject.subjectCode).sort(byYearThenType);

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Provas - {subject.subjectCode}</h2>
          <p className="text-sm text-muted-foreground">{subject.name}</p>
        </div>
        <Button onClick={onCreate}>
          <Plus size={16} /> Adicionar Prova
        </Button>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
          <FileQuestion size={48} className="mb-4" />
          <p>Nenhuma prova cadastrada para esta disciplina</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((exam) => (
            <ExamItem key={exam.id} exam={exam} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function AdminExamBankPage() {
  usePageTitle('Gerenciar Banco de Provas');
  const subjects = useManagedSubjects();
  const deleteExam = useDeleteExam();
  const deleteSubject = useDeleteSubject();

  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [creatingSubject, setCreatingSubject] = useState(false);
  // undefined: fechado; null: criando; prova: editando
  const [editingExam, setEditingExam] = useState<Exam | null | undefined>(undefined);
  const [deletingExam, setDeletingExam] = useState<Exam | null>(null);
  const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

  if (subjects.error && !subjects.data) return <LoadError query={subjects} what="disciplinas" />;
  if (!subjects.data) return <Spinner className="py-20" />;

  // Sem escolha (ou com a escolhida já excluída), vale a primeira
  const selected = subjects.data.find((s) => s.subjectCode === selectedCode) ?? subjects.data[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Banco de Provas</h1>
        <p className="text-muted-foreground">Gerencie as disciplinas e adicione provas por matéria.</p>
      </div>

      <SubjectTabs
        subjects={subjects.data}
        selected={selected}
        onSelect={setSelectedCode}
        onAdd={() => setCreatingSubject(true)}
        onDelete={setDeletingSubject}
      />

      {selected ? (
        <ExamList
          subject={selected}
          onCreate={() => setEditingExam(null)}
          onEdit={setEditingExam}
          onDelete={setDeletingExam}
        />
      ) : (
        <p className="text-center py-12 text-muted-foreground">Cadastre uma disciplina para começar.</p>
      )}

      {creatingSubject && <SubjectFormDialog onClose={() => setCreatingSubject(false)} onCreated={setSelectedCode} />}

      {editingExam !== undefined && selected && (
        <ExamFormDialog exam={editingExam ?? undefined} subject={selected} onClose={() => setEditingExam(undefined)} />
      )}

      <ConfirmDeleteDialog
        open={deletingExam !== null}
        onOpenChange={(open) => !open && setDeletingExam(null)}
        onConfirm={() => deletingExam && deleteExam.mutate(deletingExam.id)}
        title="Excluir prova?"
        description="Essa ação não pode ser desfeita."
      />
      <ConfirmDeleteDialog
        open={deletingSubject !== null}
        onOpenChange={(open) => !open && setDeletingSubject(null)}
        onConfirm={() => deletingSubject && deleteSubject.mutate(deletingSubject.subjectCode)}
        title="Excluir disciplina?"
        description={`Todas as provas de ${deletingSubject?.subjectCode} - ${deletingSubject?.name} também serão excluídas. Essa ação não pode ser desfeita.`}
      />
    </div>
  );
}
