# Como contribuir

Antes de abrir um PR:

```bash
npm run typecheck && npm test && npm run build
```

O `npm run lint` ainda acusa erros no código antigo. Nos arquivos que você criar ou migrar, ele deve ficar limpo.

## Onde cada coisa mora

| Pasta | O que vai nela |
|-------|----------------|
| `src/app` | Rotas, layouts, providers e guardas de rota |
| `src/config` | Ambiente (`env.ts`) e constantes do site (`site.ts`) |
| `src/features/<domínio>` | Tudo de um assunto, incluindo as telas de admin e editor |
| `src/shared` | Só o que é usado por mais de uma feature |

`app` importa de `features`, e `features` importa de `shared` e `config`. Uma feature só usa outra pelo
`index.js` dela. O lint avisa quando essa regra é quebrada.

## Estrutura de uma feature

Use `src/features/news` como modelo.

```
features/news/
├── api/newsApi.ts        # chamadas HTTP, sem React
├── hooks/useNews.ts      # TanStack Query: chaves, consultas e mutações
├── schemas/newsSchema.ts # validação (zod) e conversão para o formato do backend
├── utils/                # funções puras
├── components/           # componentes da feature
├── pages/                # uma por rota
└── index.js              # o que outras features podem importar
```

Crie só as pastas de que a feature precisar.

## Regras

- **Tipos da API:** use `Schema<'NomeDoDTO'>`. Não escreva à mão o que o backend já descreve.
  Quando o backend mudar, rode `npm run api:types`.
- **Dados do servidor:** sempre por TanStack Query. Nada de `useState` com `loading` e `try/catch`
  para buscar dados. Toda mutação invalida as consultas que ela altera; quando a consulta é de outra
  feature, a chave fica em `shared/lib/queryKeys.ts`.
- **Componentes não chamam `httpClient`.** Eles usam os hooks da feature.
- **Formulários:** react-hook-form com um schema zod. Em formulários de criação, use `useDraft` e
  `DraftBanner` para o rascunho.
- **Linguagem:** arquivos sem JSX em TypeScript. Componentes ainda em `.jsx`, porque `shared/ui`
  não foi convertido.
- **Botões dentro de formulário:** declare `type="button"` em todo botão que não envia o formulário.
- **Testes:** ao lado do arquivo (`x.test.ts`), pelo menos para validação e lógica.
