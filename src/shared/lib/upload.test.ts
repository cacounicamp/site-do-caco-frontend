import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authService, SESSION_EXPIRED_EVENT } from '@/shared/lib/auth';
import { uploadClient } from './upload';

/** Um XMLHttpRequest que responde na hora com o que o teste mandar. */
function respond(status: number, body: string) {
  class FakeXhr extends EventTarget {
    upload = new EventTarget();
    status = status;
    statusText = 'Recusado';
    responseText = body;
    open() {}
    setRequestHeader() {}
    send() {
      this.dispatchEvent(new Event('load'));
    }
  }
  vi.stubGlobal('XMLHttpRequest', FakeXhr);
}

const send = () => uploadClient.postFormDataWithProgress('x', new FormData());

describe('upload', () => {
  const onExpired = vi.fn();
  const onFormRequired = vi.fn();

  beforeEach(() => {
    authService.logout();
    authService.setToken('t', Date.now() + 60_000);
    onExpired.mockClear();
    onFormRequired.mockClear();
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    window.addEventListener('caco:form-required', onFormRequired);
  });
  afterEach(() => {
    window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
    window.removeEventListener('caco:form-required', onFormRequired);
    vi.unstubAllGlobals();
  });

  it('devolve o JSON da resposta, ou null quando ela vem vazia', async () => {
    respond(200, '{"url":"a"}');
    await expect(send()).resolves.toEqual({ url: 'a' });
    respond(201, '');
    await expect(send()).resolves.toBeNull();
  });

  it('mostra a mensagem de cada campo recusado', async () => {
    respond(
      400,
      JSON.stringify({ errors: [{ field: 'title', defaultMessage: 'Título longo' }, { message: 'Sem capa' }] }),
    );
    await expect(send()).rejects.toMatchObject({ status: 400, message: 'Título longo | Sem capa' });
  });

  it('usa o status quando o corpo não é JSON', async () => {
    respond(500, '<html>');
    await expect(send()).rejects.toMatchObject({ message: 'O servidor teve um problema. Tente de novo em instantes.' });
  });

  it('encerra a sessão no 401', async () => {
    respond(401, '{}');
    await expect(send()).rejects.toMatchObject({ status: 401 });
    expect(onExpired).toHaveBeenCalledOnce();
  });

  it('avisa que falta o formulário de perfil', async () => {
    respond(403, JSON.stringify({ error: 'form_required' }));
    await expect(send()).rejects.toMatchObject({ code: 'form_required' });
    expect(onFormRequired).toHaveBeenCalledOnce();
    expect(onExpired).not.toHaveBeenCalled();
  });
});
