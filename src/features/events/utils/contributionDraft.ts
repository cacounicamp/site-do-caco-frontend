/**
 * O que a pessoa preparou para mandar a uma galeria e ainda não mandou. Fica em memória, para
 * sobreviver a fechar a janela, e no IndexedDB, para sobreviver a recarregar ou sair da página.
 */
export interface DraftFile {
  id: string;
  file: File;
  caption: string;
  /** `null` fora do envio. Não é guardado. */
  progress: number | null;
  /** O erro da última tentativa. Não é guardado. */
  error: string | null;
}

export interface Contribution {
  files: DraftFile[];
  link: string;
  linkCaption: string;
  /** Não é guardado: depois de recarregar, nada está sendo enviado. */
  sending: boolean;
}

interface StoredDraft {
  files: { id: string; caption: string }[];
  link: string;
  linkCaption: string;
  savedAt: number;
}

const DB_NAME = 'caco-galeria';
const DRAFTS = 'drafts';
/** Os arquivos ficam à parte, para digitar uma legenda não regravar um vídeo inteiro. */
const FILES = 'files';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const SAVE_DELAY_MS = 300;

const result = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

let database: Promise<IDBDatabase> | null = null;

function open() {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(DRAFTS);
      request.result.createObjectStore(FILES);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}

async function table(name: string, mode: IDBTransactionMode) {
  return (await open()).transaction(name, mode).objectStore(name);
}

const EMPTY: Contribution = { files: [], link: '', linkCaption: '', sending: false };

function createStore(key: string) {
  let state = EMPTY;
  const listeners = new Set<() => void>();
  /** Os arquivos que já estão no IndexedDB. */
  const saved = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let queue = Promise.resolve();

  const emit = () => listeners.forEach((listener) => listener());

  const persist = async () => {
    const { files, link, linkCaption } = state;
    for (const { id, file } of files) {
      if (saved.has(id)) continue;
      await result((await table(FILES, 'readwrite')).put(file, id));
      saved.add(id);
    }
    for (const id of [...saved]) {
      if (files.some((item) => item.id === id)) continue;
      await result((await table(FILES, 'readwrite')).delete(id));
      saved.delete(id);
    }
    if (files.length || link || linkCaption) {
      const draft: StoredDraft = {
        files: files.map(({ id, caption }) => ({ id, caption })),
        link,
        linkCaption,
        savedAt: Date.now(),
      };
      await result((await table(DRAFTS, 'readwrite')).put(draft, key));
    } else {
      await result((await table(DRAFTS, 'readwrite')).delete(key));
    }
  };

  const load = async () => {
    const draft = await result<StoredDraft | undefined>((await table(DRAFTS, 'readonly')).get(key));
    if (!draft) return;
    const files: DraftFile[] = [];
    for (const { id, caption } of draft.files) {
      const file = await result<File | undefined>((await table(FILES, 'readonly')).get(id));
      saved.add(id);
      if (file) files.push({ id, caption, file, progress: null, error: null });
    }
    if (Date.now() - draft.savedAt > MAX_AGE_MS) return persist();
    state = {
      ...state,
      files: [...files, ...state.files],
      link: state.link || draft.link,
      linkCaption: state.linkCaption || draft.linkCaption,
    };
    emit();
  };

  // Sem IndexedDB (ou sem espaço), o rascunho vale só enquanto a página estiver aberta
  const run = (task: () => Promise<void>) => {
    queue = queue.then(task).catch(() => {});
  };
  run(load);

  return {
    get: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    set: (update: (current: Contribution) => Contribution) => {
      state = update(state);
      emit();
      clearTimeout(timer);
      timer = setTimeout(() => run(persist), SAVE_DELAY_MS);
    },
  };
}

export type ContributionStore = ReturnType<typeof createStore>;

const stores = new Map<string, ContributionStore>();

/** O rascunho de uma pessoa para a galeria de um evento. */
export function contributionStore(userId: string, eventId: string) {
  const key = `${userId}:${eventId}`;
  let store = stores.get(key);
  if (!store) stores.set(key, (store = createStore(key)));
  return store;
}
