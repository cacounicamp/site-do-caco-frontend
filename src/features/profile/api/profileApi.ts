import type { User } from '@/shared/lib/auth';
import { httpClient } from '@/shared/lib/http';
import { uploadClient } from '@/shared/lib/upload';
import type { Schema } from '@/shared/types/schemas';

export type ProfileFormInput = Schema<'UserProfileFormRequest'>;

export const profileApi = {
  me: (): Promise<User> => httpClient.get('user/me'),
  /** `onProgress` vai de 0 a 100. */
  update: (data: FormData, onProgress: (value: number) => void): Promise<User> =>
    uploadClient.putFormDataWithProgress('user/me', data, onProgress) as Promise<User>,
  /** Só pode ser enviado uma vez. */
  submitForm: (input: ProfileFormInput): Promise<null> => httpClient.post('user/profile-form', input),
};
