# Site do CACo — Frontend

Frontend do site do CACo (Centro Acadêmico da Computação — Unicamp).

React 19, TypeScript, Vite, React Router, TanStack Query, react-hook-form + zod, Tailwind CSS e shadcn/ui.
O backend (Java/Spring) fica em um repositório separado.

## Rodando

Precisa de Node 24 (o mesmo do CI) e do backend no ar.

```bash
npm install
npm run dev
```

Não é preciso configurar nada: em desenvolvimento o site procura o backend em
`http://localhost:8080`, e em produção usa `/api` no mesmo domínio do site. Para apontar para outro
endereço, crie um arquivo `.env` na raiz:

```
VITE_API_URL=https://outro-endereco.exemplo
```

Sem o `/api` no final.

## Scripts

| Comando                | O que faz                                          |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento                        |
| `npm run build`        | Build de produção em `dist/`                       |
| `npm run preview`      | Serve o build localmente                           |
| `npm run lint`         | ESLint, incluindo as fronteiras entre pastas       |
| `npm run format`       | Formata o código com Prettier                      |
| `npm run format:check` | Só confere a formatação                            |
| `npm run typecheck`    | Checagem de tipos                                  |
| `npm test`             | Testes (Vitest)                                    |
| `npm run api:types`    | Gera os tipos da API (backend precisa estar no ar) |

O CI roda lint, formatação, tipos, testes e build em todo pull request.

## O que o site tem

- **Público:** home (banners, avisos, eventos e notícias), notícias, calendário, páginas de evento
  com galeria, banco de provas.
- **Com login (Google):** perfil, álbum e resgate de figurinhas, participação em eventos.
- **Editor** (`/editor`): as próprias notícias.
- **Admin** (`/admin`): notícias, eventos, locais, provas, grupos de WhatsApp e figurinhas.
- **Super admin:** níveis de acesso e suspensão de contas.

Loja, gaveta, espaço de fala e carrinho ainda mostram "em construção".

## Organização

```
src/
├── app/        # Montagem: providers, rotas, layouts, guardas, cabeçalho e rodapé
├── config/     # env.ts (ambiente) e site.ts (links e contatos públicos)
├── features/   # Um diretório por assunto, com suas telas de admin
└── shared/     # O que mais de uma feature usa
```

As regras e o padrão de uma feature estão em [CONTRIBUTING.md](CONTRIBUTING.md).

## Antes de publicar

- Trocar os links de exemplo em `src/config/site.ts`.
- Conferir que o servidor encaminha `/api` para o backend e devolve o `index.html` nas demais rotas.
