import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { UnsavedChangesProvider } from '@/shared/components/UnsavedChangesProvider';
import { useEditRoute } from './useEditRoute';
import { useDiscardChanges, useUnsavedChanges } from './useUnsavedChanges';

afterEach(cleanup);

/** Como os formulários reais: salvar avisa antes de fechar, cancelar pede confirmação. */
function Form({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState('');
  const { confirmClose, release } = useUnsavedChanges(text !== '');
  const discard = useDiscardChanges();

  return (
    <>
      <input aria-label="nome" value={text} onChange={(e) => setText(e.target.value)} />
      <button
        type="button"
        onClick={async () => {
          await Promise.resolve();
          // Uma renderização entre salvar e fechar não pode marcar o formulário de novo
          release();
          setText((current) => `${current}!`);
          onClose();
        }}
      >
        salvar
      </button>
      <button type="button" onClick={() => confirmClose(onClose)}>
        cancelar
      </button>
      <button
        type="button"
        onClick={() => {
          discard();
          onClose();
        }}
      >
        excluir
      </button>
    </>
  );
}

function Page() {
  const { editing, create, edit, close } = useEditRoute('/itens');
  if (editing !== undefined) {
    return (
      <>
        <p>editando: {editing ?? 'novo'}</p>
        <button type="button" onClick={() => edit('b')}>
          outro
        </button>
        <Form key={editing ?? 'new'} onClose={close} />
      </>
    );
  }
  return (
    <>
      <p>lista</p>
      <button type="button" onClick={() => create()}>
        novo
      </button>
      <button type="button" onClick={() => edit('a')}>
        editar
      </button>
    </>
  );
}

function open(...history: string[]) {
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <UnsavedChangesProvider>
            <Page />
          </UnsavedChangesProvider>
        ),
      },
    ],
    { initialEntries: history },
  );
  render(<RouterProvider router={router} />);
  return router;
}

const click = async (name: string) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};
const type = (value: string) => fireEvent.change(screen.getByLabelText('nome'), { target: { value } });
const back = async (router: ReturnType<typeof open>) => {
  await act(async () => {
    await router.navigate(-1);
  });
};

describe('useEditRoute', () => {
  it('dá um endereço ao formulário, e o voltar do navegador o fecha', async () => {
    const router = open('/inicio', '/itens');
    await click('editar');
    expect(router.state.location.pathname).toBe('/itens/a/editar');
    await back(router);
    expect(screen.getByText('lista')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/itens');
  });

  it('salvar fecha sem perguntar e não deixa o formulário no histórico', async () => {
    const router = open('/inicio', '/itens');
    await click('novo');
    type('x');
    await click('salvar');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(router.state.location.pathname).toBe('/itens');
    await back(router);
    expect(router.state.location.pathname).toBe('/inicio');
  });

  it('pergunta antes de voltar com mudanças', async () => {
    const router = open('/itens');
    await click('editar');
    type('x');
    await back(router);
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/itens/a/editar');
    await click('Sair sem salvar');
    expect(router.state.location.pathname).toBe('/itens');
  });

  it('cancelar com mudanças pergunta uma vez só', async () => {
    const router = open('/itens');
    await click('editar');
    type('x');
    await click('cancelar');
    await click('Sair sem salvar');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(router.state.location.pathname).toBe('/itens');
  });

  it('excluir fecha sem perguntar', async () => {
    const router = open('/itens');
    await click('editar');
    type('x');
    await click('excluir');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(router.state.location.pathname).toBe('/itens');
  });

  it('link aberto direto fecha para a lista, sem sair do site', async () => {
    const router = open('/itens/a/editar');
    expect(screen.getByText('editando: a')).toBeTruthy();
    await click('cancelar');
    expect(router.state.location.pathname).toBe('/itens');
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('trocar de item não empilha formulários no histórico', async () => {
    const router = open('/inicio', '/itens');
    await click('editar');
    await click('outro');
    expect(screen.getByText('editando: b')).toBeTruthy();
    await back(router);
    expect(router.state.location.pathname).toBe('/itens');
  });
});
