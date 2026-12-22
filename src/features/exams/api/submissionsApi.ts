import { httpClient } from '@/shared/lib/http';
import { uploadClient } from '@/shared/lib/upload';
import type { Schema } from '@/shared/types/schemas';
import type { ApproveInput, Submission } from '../utils/submission';

export type SubmissionPage = Schema<'PageExamSubmissionDTO'>;

export const SUBMISSIONS_PAGE_SIZE = 20;

export const submissionsApi = {
  /** Responde 201 sem corpo: o envio é anônimo e não há como acompanhá-lo. */
  submit: (data: FormData, onProgress: (percent: number) => void) =>
    uploadClient.postFormDataWithProgress('private/user/exam-submissions', data, onProgress),

  /** Os mais antigos primeiro. */
  list: (page: number, size = SUBMISSIONS_PAGE_SIZE): Promise<SubmissionPage> =>
    httpClient.get(`admin/exam-submissions?page=${page}&size=${size}`),
  get: (id: string): Promise<Submission> => httpClient.get(`admin/exam-submissions/${id}`),
  replaceFile: (id: string, data: FormData, onProgress: (percent: number) => void) =>
    uploadClient.putFormDataWithProgress(`admin/exam-submissions/${id}/file`, data, onProgress) as Promise<Submission>,
  approve: (id: string, input: ApproveInput) => httpClient.post(`admin/exam-submissions/${id}/approve`, input),
  reject: (id: string): Promise<null> => httpClient.delete(`admin/exam-submissions/${id}`),
};
