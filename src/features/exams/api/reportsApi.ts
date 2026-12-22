import { httpClient } from '@/shared/lib/http';
import type { Schema } from '@/shared/types/schemas';
import type { Exam } from './examsApi';
import type { ApproveInput } from '../utils/submission';
import type { Report, ReportGroup, SubmitReportInput } from '../utils/report';

export type ReportGroupPage = Schema<'PageExamReportGroupDTO'>;
export type RemoveInput = Schema<'RemoveExamDTO'>;

export const REPORTS_PAGE_SIZE = 20;

export const reportsApi = {
  // ---------- Estudante ----------

  submit: (input: SubmitReportInput): Promise<Report> => httpClient.post('private/user/exam-reports', input),
  mine: (): Promise<Report[]> => httpClient.get('private/user/exam-reports/mine'),
  withdraw: (id: string): Promise<null> => httpClient.delete(`private/user/exam-reports/${id}`),

  // ---------- Admin ----------

  /** Uma entrada por prova, com as denúncias abertas dela. */
  pending: (page: number, size = REPORTS_PAGE_SIZE): Promise<ReportGroupPage> =>
    httpClient.get(`admin/exam-reports?${new URLSearchParams({ page: String(page), size: String(size) })}`),
  applyCorrection: (examId: string, classification: ApproveInput, response: string | undefined): Promise<Exam> =>
    httpClient.post(`admin/exam-reports/exams/${examId}/apply-correction`, { classification, response }),
  remove: (examId: string, input: RemoveInput): Promise<null> =>
    httpClient.post(`admin/exam-reports/exams/${examId}/remove`, input),
  dismiss: (reportId: string, response: string): Promise<Report> =>
    httpClient.post(`admin/exam-reports/${reportId}/dismiss`, { response }),
};

export type { ReportGroup };
