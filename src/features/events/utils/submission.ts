/** As mesmas regras do backend, para avisar antes de gastar o envio. */
export const PHOTO_TYPES = ['image/jpeg', 'image/png'];
export const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];
export const ACCEPT = [...PHOTO_TYPES, ...VIDEO_TYPES].join(',');

const MB = 1024 * 1024;
const MAX_PHOTO_MB = 30;
const MAX_VIDEO_GB = 1;

/** Por que o arquivo não pode ser enviado, ou `null` se pode. */
export function fileProblem(file: { type: string; size: number }) {
  if (PHOTO_TYPES.includes(file.type)) {
    return file.size > MAX_PHOTO_MB * MB ? `A foto passa de ${MAX_PHOTO_MB} MB.` : null;
  }
  if (VIDEO_TYPES.includes(file.type)) {
    return file.size > MAX_VIDEO_GB * 1024 * MB ? `O vídeo passa de ${MAX_VIDEO_GB} GB.` : null;
  }
  return 'Formato não aceito. Envie JPEG, PNG, MP4, MOV ou WebM.';
}

const VIDEO_LINK =
  /^https:\/\/((www\.|m\.)?youtube\.com\/watch\?(\S*&)?v=[\w-]{6,}|youtu\.be\/[\w-]{6,}|(www\.)?vimeo\.com\/\d+)\S*$/i;

export const isVideoLink = (url: string) => VIDEO_LINK.test(url.trim());
