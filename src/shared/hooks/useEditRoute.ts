/**
 * Formulários com endereço próprio: `<base>/novo` e `<base>/<id>/editar`. O "voltar" do navegador
 * fecha o formulário, e o link pode ser guardado. As rotas precisam terminar em `/*`.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useMatch, useNavigate } from 'react-router-dom';

interface FormState {
  /** Aberto de dentro do site: fechar é voltar no histórico. */
  opened?: boolean;
  /** Abre por cima da página (diálogo): a rolagem fica onde está. */
  overlay?: boolean;
}

interface Options {
  /** É um diálogo, e não uma tela. */
  overlay?: boolean;
}

/** Abrir e fechar um formulário que tem endereço. `list` é a tela para onde ele volta. */
export function useFormNavigation(list: string, { overlay = false }: Options = {}) {
  const navigate = useNavigate();
  const location = useLocation();

  // Um `close` guardado por uma gravação demorada não pode voltar uma página a mais
  const current = useRef(location.key);
  const mounted = useRef(true);
  useLayoutEffect(() => {
    current.current = location.key;
  });
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const open = (path: string) => {
    // De um formulário direto para outro: troca o endereço, para o "voltar" ir para a lista
    if (location.pathname === list) navigate(path, { state: { opened: true, overlay } satisfies FormState });
    else navigate(path, { replace: true, state: location.state });
  };

  const close = () => {
    if (!mounted.current || current.current !== location.key) return;
    if ((location.state as FormState | null)?.opened) navigate(-1);
    else navigate(list, { replace: true, state: { overlay } satisfies FormState });
  };

  return { open, close };
}

/**
 * O formulário que o endereço pede. `editing`: `undefined` nenhum, `null` criando, texto o id.
 * `list` é necessário quando a tela da lista não é o próprio `base`.
 */
export function useEditRoute(base: string, { list = base, overlay }: Options & { list?: string } = {}) {
  const creating = useMatch(`${base}/novo`);
  const updating = useMatch(`${base}/:id/editar`);
  const { open, close } = useFormNavigation(list, { overlay });

  return {
    editing: creating ? null : updating?.params.id,
    /** `query` leva o que o formulário novo precisa saber, ex.: `?materia=MC102`. */
    create: (query = '') => open(`${base}/novo${query}`),
    edit: (id: string) => open(`${base}/${encodeURIComponent(id)}/editar`),
    close,
  };
}
