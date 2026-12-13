import { httpClient } from '@/shared/lib/http';
import type { Schema } from '@/shared/types/schemas';

export type Exam = Schema<'Exam'>;
export type ExamPage = Schema<'PageExam'>;
export type ExamType = Exam['type'];
export type Subject = Schema<'Subject'>;
export type Professor = Schema<'Professor'>;
export type ProfessorPage = Schema<'PageProfessor'>;
export type CreateExamInput = Schema<'CreateExamDTO'>;
export type UpdateExamInput = Schema<'UpdateExamDTO'>;

export interface ExamFilterValues {
  subjectCode: string | null;
  year: number | null;
  type: ExamType | null;
  professor: Professor | null;
}

export const EXAMS_PAGE_SIZE = 20;
const PROFESSORS_PAGE_SIZE = 20;
// O backend não filtra por tipo: nesse caso vêm todas de uma vez
const ALL_AT_ONCE = 2000;

export const examsApi = {
  async search({ subjectCode, year, type, professor }: ExamFilterValues, page: number): Promise<ExamPage> {
    const params = new URLSearchParams({
      page: String(type ? 0 : page),
      size: String(type ? ALL_AT_ONCE : EXAMS_PAGE_SIZE),
    });
    // O id desempata, para a paginação não repetir nem pular provas
    params.append('sort', 'year,desc');
    params.append('sort', 'id');
    if (subjectCode) params.set('subjectCode', subjectCode);
    if (year) params.set('year', String(year));
    if (professor) params.set('professorId', professor.id);

    const result = (await httpClient.get(`public/exams?${params}`)) as unknown as ExamPage;
    if (!type) return result;

    const content = result.content.filter((exam) => exam.type === type);
    return { ...result, content, number: 0, totalPages: 1, last: true };
  },

  listSubjects: (): Promise<Subject[]> => httpClient.get('public/exams/subjects/all'),
  listYears: (): Promise<number[]> => httpClient.get('public/exams/years'),
  searchProfessors(name: string, page: number): Promise<ProfessorPage> {
    const params = new URLSearchParams({ page: String(page), size: String(PROFESSORS_PAGE_SIZE), sort: 'name' });
    if (name) params.set('name', name);
    return httpClient.get(`public/exams/professors?${params}`);
  },

  // ---------- Gerenciamento ----------

  listManagedSubjects: (): Promise<Subject[]> => httpClient.get('admin/exams/subjects'),
  createSubject: (subject: Subject): Promise<Subject> => httpClient.post('admin/exams/subjects', subject),
  removeSubject: (code: string): Promise<null> => httpClient.delete(`admin/exams/subjects/${code}`),

  /** Todas as provas: a rota por disciplina não traz o professor. */
  listManaged: (): Promise<Exam[]> => httpClient.get('admin/exams'),
  create: (input: CreateExamInput): Promise<Exam> => httpClient.post('admin/exams', input),
  update: (id: string, input: UpdateExamInput): Promise<Exam> => httpClient.put(`admin/exams/${id}`, input),
  remove: (id: string): Promise<null> => httpClient.delete(`admin/exams/${id}`),

  listProfessors: (): Promise<Professor[]> => httpClient.get('admin/professors'),
  createProfessor: (name: string): Promise<Professor> => httpClient.post('admin/professors', { name }),
  updateProfessor: (id: string, name: string): Promise<Professor> => httpClient.put(`admin/professors/${id}`, { name }),
  removeProfessor: (id: string): Promise<null> => httpClient.delete(`admin/professors/${id}`),
};
