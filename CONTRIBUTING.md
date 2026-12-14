# Como contribuir

Antes de abrir um PR:

```bash
npm run format && npm run lint && npm run typecheck && npm test && npm run build
```

O CI roda as mesmas checagens e o PR precisa passar em todas.

## Onde cada coisa mora

| Pasta                    | O que vai nela                                                 |
| ------------------------ | -------------------------------------------------------------- |
| `src/app`                | Rotas, layouts, providers, guardas de rota e a moldura do site |
| `src/config`             | Ambiente (`env.ts`) e constantes do site (`site.ts`)           |
| `src/features/<domínio>` | Tudo de um assunto, incluindo as telas de admin e editor       |
| `src/shared`             | Só o que é usado por mais de uma parte do site                 |

Em `shared/ui` fica o kit de interface: peças genéricas, sem regra de negócio. Dentro de `shared/components`, `form/` reúne os campos e avisos de formulário e `editor/`, o editor de
markdown e a exibição do texto. Cabeçalho, rodapé e menus ficam em `app/components/site`.

`app` importa de `features`, e `features` importa de `shared` e `config`. Uma feature só usa outra pelo
`index.ts` dela. O lint falha quando essa regra é quebrada.

## Estrutura de uma feature

Use `src/features/bulletins` como modelo.

```
features/bulletins/
├── api/bulletinsApi.ts        # chamadas HTTP, sem React
├── hooks/useBulletins.ts      # TanStack Query: chaves, consultas e mutações
├── schemas/bulletinSchema.ts # validação (zod) e conversão para o formato do backend
├── utils/                # funções puras
├── components/           # componentes da feature
├── pages/                # uma por rota
├── labels.ts             # nomes e ícones dos valores da API (se precisar)
└── index.ts              # o que outras features podem importar
```

Crie só as pastas de que a feature precisar. Quando `components/` mistura muitas telas públicas com as
de gerenciamento, as de gerenciamento vão para `components/admin/` (veja `events`).

## Regras

- **Tipos da API:** use `Schema<'NomeDoDTO'>`. Não escreva à mão o que o backend já descreve.
  Quando o backend mudar, rode `npm run api:types`.
- **Dados do servidor:** sempre por TanStack Query. Nada de `useState` com `loading` e `try/catch`
  para buscar dados. Toda mutação invalida as consultas que ela altera; quando a consulta é de outra
  feature, a chave fica em `shared/lib/queryKeys.ts`.
- **Mutações com aviso:** use `useToastMutation`, que mostra o resultado e invalida o que mudou.
- **Falha ao buscar:** `LoadError` (tela) ou `LoadErrorCard` (seção), sempre com como tentar de novo.
- **Níveis de acesso:** `isSuperAdmin`, `isAdmin` e `canEdit`, de `shared/lib/roles.ts`. Não compare
  o papel na mão.
- **Filtro e busca são do backend.** Se o endpoint não filtra, peça o filtro a quem cuida do backend;
  não baixe tudo para filtrar no navegador, nem filtre só a página atual.
- **Componentes não chamam `httpClient`.** Eles usam os hooks da feature.
- **Formulários:** react-hook-form com um schema zod, e `FieldError` para as mensagens. Em formulários
  de criação, use `useDraft` (restaurando em `onRestore`) e `DraftBanner` para o rascunho.
- **Saída sem salvar:** todo formulário chama `useUnsavedChanges(formState.isDirty)`; botões que
  fecham o formulário passam por `confirmClose`. Depois de salvar, chame `release()` antes de fechar.
- **Endereço de cada formulário:** o que se cria ou edita tem URL própria (`/novo`, `/<id>/editar`), com
  `useEditRoute`, e a rota termina em `/*`. Não guarde "qual item está aberto" em `useState`: o
  "voltar" do celular não o fecharia.
- **Contextos:** o contexto fica em um arquivo `.ts`, o hook em `shared/hooks` e o provider em um `.tsx` de nome diferente
  (`themeContext.ts` e `ThemeProvider.tsx`): nomes que só mudam na maiúscula quebram no macOS e no Windows.
- **Linguagem:** TypeScript em tudo: `.tsx` para o que tem JSX, `.ts` para o resto. Sem `any` e sem
  `@ts-ignore`; `as` só quando inevitável, com um comentário do motivo. As props de um componente vão em
  uma `interface XProps` no próprio arquivo.
- **Ponto e vírgula:** sempre ao final dos comandos. O `npm run format` cuida disso.
- **Interface:** nada com a aparência do navegador (`select`, `title`, `input` de arquivo, data,
  intervalo...) nem cor fixa onde há um nome no tema. Veja o [Kit de interface](README.md#kit-de-interface).
- **Botões dentro de formulário:** declare `type="button"` em todo botão que não envia o formulário.
- **Testes:** ao lado do arquivo (`x.test.ts`), pelo menos para validação e lógica.
