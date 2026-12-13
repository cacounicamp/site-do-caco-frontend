# Plano de refactor do frontend

Cada linha numerada é **um commit**. Cada bloco é **um PR**.

## Regras

- Todo commit deixa `npm run build` passando.
- Não misturar mover arquivo com mudar conteúdo no mesmo commit (preserva o histórico).
- Mensagens no padrão Conventional Commits (`feat`, `fix`, `refactor`, `chore`, `ci`, `test`, `docs`).
- Um PR só começa depois que o anterior entrou na `main`.

## Antes de começar

- [ ] Commitar e mesclar o trabalho em andamento na `grabas-corrections` (seletor de local de eventos).
- [ ] Ver se o deploy aponta para a pasta `site-do-caco/`. Se sim, mudar a pasta raiz junto com o PR 1.
- [ ] Perguntar ao backend se ele expõe o OpenAPI (`/v3/api-docs`) e se pode enviar o token em cookie HttpOnly.

---

## PR 1: Organizar o repositório

1. `chore: remove package.json e lock da raiz`
2. `chore: move a aplicação para a raiz do repositório`
   - `git mv` de tudo que está em `site-do-caco/`, sem editar conteúdo.
   - Unir os dois `.gitignore` em um (o da aplicação já ignora `.idea` e `.env`).
   - Cada dev move o próprio `.env` e roda `npm install` de novo.
3. `chore(deps): move clsx e tailwind-merge para dependencies`
4. `chore(deps): remove dependências e componentes sem uso`
   - `recharts`; componentes `date-input`, `scroll-area`, `slider`, `table` e os pacotes Radix deles.
   - `react-hook-form` também não é importado hoje, mas fica: será usado nos formulários.

## PR 2: Remover o que vai sair

5. `refactor!: remove a loja`
   - `features/store`, `features/admin/store`, `storeService`, rotas, itens de menu e tipos.
   - Vem antes do manual porque o admin da loja importa um modal do manual.
6. `refactor!: remove o manual do ingressante`
   - `features/manual`, `features/admin/manual`, `manualService`, rotas e tipos.
   - Limpar referências em `AdminLayout`, `NavigationMenu`, `Footer`, `NavButtons`, `BannerCarousel`, `StickerClaimPage`.
7. `chore(deps): remove pacotes que ficaram órfãos`

## PR 3: Segurança (pequeno e urgente)

8. `fix(security): sanitiza o markdown com rehype-sanitize`
   - Testar notícias e eventos já publicados: a sanitização pode remover iframes e estilos.
9. `fix(security): usa MarkdownContent no preview de avisos` (elimina `dangerouslySetInnerHTML`)

## PR 4: Padrão de código e CI

10. `chore(eslint): configura ambiente Node para os arquivos de configuração`
11. `fix: remove variáveis e imports não usados`
12. `fix: move componentes declarados dentro de componentes` (regra `static-components`)
13. `chore(eslint): rebaixa para warning as regras de hooks restantes`
    - `exhaustive-deps` e `set-state-in-effect`: esse código será reescrito na migração.
14. `chore: adiciona Prettier`
15. `style: formata todo o código` (só formatação)
16. `chore: ignora o commit de formatação no git blame` (`.git-blame-ignore-revs`)
17. `ci: roda lint, typecheck e build em todo PR` (`.github/workflows/ci.yml`)
    - Depois, no GitHub: proteger a `main` exigindo o CI verde e uma revisão.

## PR 5: Configuração e estrutura

18. `refactor(config): move as constantes do .env para src/config/site.ts`
19. `refactor(config): centraliza a VITE_API_URL em src/config/env.ts`
    - Usada por `http`, `upload` e `authService`; sem fallback para localhost em produção.
20. `refactor: cria src/app com App, rotas, providers e layouts`
21. `refactor: unifica components/ui e lib dentro de shared`
22. `perf: carrega todas as páginas com lazy`
23. `chore(eslint): restringe imports entre features` (começa como warning)

## PR 6: Fundação de dados

24. `test: configura Vitest e Testing Library` (e inclui `npm test` no CI)
25. `fix(http): desloga ao receber 401` (com teste)
26. `refactor(auth): remove efeitos colaterais de getToken e getUser` (com teste)
27. `feat: adiciona TanStack Query`
28. `feat(storage): cria wrapper tipado de localStorage` (com teste)
29. `feat(draft): cria useDraft e DraftBanner` (com teste)

## PR 7: Tipos gerados (depende do OpenAPI no backend)

30. `chore(api): gera tipos com openapi-typescript`
    - Gera só tipos. O `httpClient` continua sendo o nosso.
    - `dtos.js` é apagado aos poucos, conforme cada feature migra.

Se o backend não expuser o OpenAPI, seguir sem este PR e escrever os tipos por feature.

## PR 8: Migrar `news` (vira o molde)

31. `refactor(news): junta news, admin/news e editor/news em features/news` (só mover)
32. `refactor(news): converte a API para TypeScript e unifica os métodos admin/editor`
33. `refactor(news): troca os ViewModels por hooks com TanStack Query`
34. `refactor(news): formulário com react-hook-form, zod e useDraft`
35. `docs: documenta o padrão de feature em CONTRIBUTING.md`

Revisar este PR com o time todo antes de seguir.

## PRs 9 em diante: uma feature por PR

Mesma sequência: **mover, API em TS, hooks, formulários**. Cada PR apaga as classes (models),
services e ViewModels antigos da feature.

| PR | Feature | Atenção |
|----|---------|---------|
| 9  | banners e avisos, home | tirar `httpClient` de dentro dos ViewModels |
| 10 | eventos e calendário | maior formulário; trocar os dois rascunhos por `useDraft` |
| 11 | figurinhas | rascunho duplicado; quebrar `CodesGenerator` e `StickerForm` |
| 12 | banco de provas | remover import de `admin` pela página pública |
| 13 | auth, perfil e formulário de perfil | simplificar `redirectManager` |
| 14 | grupos de WhatsApp e super-admin | |

## PR final: fechar

- `chore(eslint): volta as regras de hooks e de imports para error`
- `chore: remove shared/services e shared/types vazios`
- `docs: reescreve o README`

## Depois

- Token em cookie HttpOnly (junto com o backend). Se o backend puder antes, antecipar.
- Loja nova, já no padrão de `features/news`.
