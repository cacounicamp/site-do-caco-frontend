import { useSearchParams } from 'react-router-dom';
import { useCloseIfMissing } from '@/shared/hooks/useCloseIfMissing';
import { useRecord } from '@/shared/hooks/useRecord';
import { useEditRoute } from '@/shared/hooks/useEditRoute';
import { useState } from 'react';
import { FileQuestion, Plus } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import type { Exam, Subject } from '../api/examsApi';
import { ExamAdminTabs } from '../components/admin/ExamAdminTabs';
import { ExamFormDialog } from '../components/admin/ExamFormDialog';
import { ExamItem } from '../components/admin/ExamItem';
import { SubjectFormDialog } from '../components/admin/SubjectFormDialog';
import { SubjectTabs } from '../components/admin/SubjectTabs';
import { useDeleteExam, useDeleteSubject, useManagedExams, useManagedSubjects } from '../hooks/useExams';
import { byYearDesc } from '../utils/exams';
import { LoadError } from '@/shared/components/LoadError';

const byYearThenType = (a: Exam, b: Exam) => byYearDesc(a, b) || a.type.displayOrder - b.type.displayOrder;

interface ExamListProps {
  subject: Subject;
  onCreate: () => void;
  onEdit: (exam: Exam) => void;
  onDelete: (exam: Exam) => void;
}

function ExamList({ subject, onCreate, onEdit, onDelete }: ExamListProps) {
  const exams = useManagedExams();

  if (exams.error && !exams.data)
    return <LoadError message={`Erro ao carregar provas: ${exams.error?.message}`} onRetry={exams.refetch} />;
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
  const [params] = useSearchParams();
  const exam = useEditRoute('/admin/provas', { overlay: true });
  const newSubject = useEditRoute('/admin/provas/materias', { list: '/admin/provas', overlay: true });
  const exams = useManagedExams();
  const edited = useRecord(exam.editing, exams.data, (item) => item.id);
  useCloseIfMissing(edited.missing, exam.close, 'Prova não encontrada');
  const [deletingExam, setDeletingExam] = useState<Exam | null>(null);
  const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

  // Quem chega pelo link de uma prova vê a disciplina dela
  if (edited.record && selectedCode === null) setSelectedCode(edited.record.subject.subjectCode);

  if (subjects.error && !subjects.data)
    return (
      <LoadError message={`Erro ao carregar disciplinas: ${subjects.error?.message}`} onRetry={subjects.refetch} />
    );
  if (!subjects.data) return <Spinner className="py-20" />;

  // Sem escolha (ou com a escolhida já excluída), vale a primeira
  const subjectOf = (code: string | null) => subjects.data.find((s) => s.subjectCode === code);
  const selected = subjectOf(selectedCode) ?? subjectOf(params.get('materia')) ?? subjects.data[0];
  // O diálogo vale para a disciplina da prova ou, numa nova, para a que está no endereço
  const dialogSubject = edited.record?.subject ?? subjectOf(params.get('materia')) ?? selected;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Banco de Provas</h1>
        <p className="text-muted-foreground">Gerencie as disciplinas e adicione provas por matéria.</p>
      </div>
      <ExamAdminTabs />

      <SubjectTabs
        subjects={subjects.data}
        selected={selected}
        onSelect={setSelectedCode}
        onAdd={() => newSubject.create()}
        onDelete={setDeletingSubject}
      />

      {selected ? (
        <ExamList
          subject={selected}
          onCreate={() => exam.create(`?materia=${encodeURIComponent(selected.subjectCode)}`)}
          onEdit={(item) => exam.edit(item.id)}
          onDelete={setDeletingExam}
        />
      ) : (
        <p className="text-center py-12 text-muted-foreground">Cadastre uma disciplina para começar.</p>
      )}

      {newSubject.editing === null && <SubjectFormDialog onClose={newSubject.close} onCreated={setSelectedCode} />}

      {(exam.editing === null || edited.record) && dialogSubject && (
        <ExamFormDialog key={exam.editing ?? 'new'} exam={edited.record} subject={dialogSubject} onClose={exam.close} />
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
