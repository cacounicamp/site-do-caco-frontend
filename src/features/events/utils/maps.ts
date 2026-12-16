/** O Google só deixa abrir num iframe o link de "Incorporar um mapa". */
export const isMapEmbedUrl = (url: string) => /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed[?/]/i.test(url);
