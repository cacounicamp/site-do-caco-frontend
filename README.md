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
| `npm run lint`         | ESLint: fronteiras entre pastas e uso do kit       |
| `npm run format`       | Formata o código com Prettier                      |
| `npm run format:check` | Só confere a formatação                            |
| `npm run typecheck`    | Checagem de tipos                                  |
| `npm test`             | Testes (Vitest)                                    |
| `npm run api:types`    | Gera os tipos da API (backend precisa estar no ar) |

O CI roda lint, formatação, tipos, testes e build em todo pull request.

## O que o site tem

- **Público:** home (banners, avisos, eventos e informes), informes, calendário, páginas de evento
  com galeria, banco de provas.
- **Com login (Google):** perfil, álbum e resgate de figurinhas, participação em eventos.
- **Editor** (`/editor`): os próprios informes.
- **Admin** (`/admin`): informes, eventos, locais, provas, grupos de WhatsApp e figurinhas.
- **Super admin:** níveis de acesso e suspensão de contas.

Loja, gaveta, espaço de fala e carrinho ainda mostram "em construção".

## Organização

```
src/
├── app/        # Montagem: providers, rotas, layouts, guardas, cabeçalho e rodapé
├── config/     # env.ts (ambiente) e site.ts (links e contatos públicos)
├── features/   # Um diretório por assunto, com suas telas de admin
└── shared/     # O que mais de uma feature usa; shared/ui é o kit de interface
```

As regras e o padrão de uma feature estão em [CONTRIBUTING.md](CONTRIBUTING.md).

## Kit de interface

**Não use controles com a aparência do navegador.** Para cada um existe um componente do site, que já
segue o tema claro e escuro e funciona no teclado. O lint falha quando um deles aparece fora de
`src/shared/ui`.

| Em vez de                        | Use                                  | De                                         |
| -------------------------------- | ------------------------------------ | ------------------------------------------ |
| `<select>`                       | `Select`                             | `shared/ui/select`                         |
| `<select>` com busca, `datalist` | `Combobox`                           | `shared/ui/combobox`                       |
| `<input type="radio">`           | `ChoiceChips`                        | `shared/ui/choice-chips`                   |
| `<input type="checkbox">`        | `Switch`                             | `shared/ui/switch`                         |
| `<input type="range">`           | `Slider` (zoom: `ZoomSlider`)        | `shared/ui/slider`                         |
| `<input type="date">` e `time`   | `DatePicker`, `TimeInput`            | `shared/components/form`                   |
| `<input type="file">`            | `FileDropzone`, `FileButton`         | `shared/ui/file-picker`                    |
| `<input type="search">`          | `SearchInput`                        | `shared/ui/search-input`                   |
| atributo `title`                 | `Tooltip`                            | `shared/ui/tooltip`                        |
| `alert`, `confirm`               | `useToast`, `ConfirmDeleteDialog`    | `shared/ui/use-toast`, `shared/components` |
| mensagens de validação nativas   | `<form noValidate>` com `FieldError` | `shared/components/form/FieldError`        |

Para o resto (botões, campos, diálogos, abas, cartões, menus...) também há componentes em
`src/shared/ui`. Antes de escrever um `<button>` estilizado ou uma lista suspensa, veja o que já existe
ali. Se faltar um componente, crie-o em `shared/ui`, de preferência sobre um primitivo do
[Radix](https://www.radix-ui.com/primitives).

Para padrões que se repetem entre telas:

| Para                                   | Use                                   | De                  |
| -------------------------------------- | ------------------------------------- | ------------------- |
| ação conhecida, só com ícone           | `IconButton`                          | `shared/ui`         |
| lista do painel                        | `AdminList`, `AdminRow`, `AdminThumb` | `shared/components` |
| lista vazia, erro, não encontrado      | `EmptyState`, `LoadError`             | `shared/components` |
| lugar de uma arte que ainda vai chegar | `ArtPlaceholder`                      | `shared/components` |

Cores, fontes, comportamento e linguagem estão em [DESIGN.md](DESIGN.md).

Ficam com a aparência do navegador só o que não dá para trocar: a janela de escolher arquivos, o
aviso de saída ao fechar a aba, os controles de `<video>` e o conteúdo de `iframe` (mapas, YouTube).

`Tooltip` só aparece com mouse ou teclado, não no toque: não coloque nele informação indispensável, e
em botão só com ícone mantenha o `aria-label`.

### Mudando o tema

| O que mudar                                        | Onde                                         |
| -------------------------------------------------- | -------------------------------------------- |
| Cores e arredondamento, claro e escuro             | variáveis no começo de `src/index.css`       |
| Rolagem, foco, seleção, autopreenchimento, números | fim de `src/index.css`                       |
| Cor nova com classe do Tailwind                    | `src/index.css` e `tailwind.config.ts`       |
| Aparência de um componente em todo o site          | o arquivo dele em `src/shared/ui`            |
| Cores do editor de texto                           | `src/shared/components/editor/MDXEditor.css` |

Use os nomes com significado, não a cor: `primary` (marca e ação principal), `success` (deu certo,
acontecendo agora), `warning` (atenção), `info` (informação e links do banco de provas),
`destructive` (erro e exclusão), `muted` (secundário). Exemplo: `bg-success text-success-foreground`,
e não `bg-green-600 text-white`.

Cores que distinguem categorias (seções do site, tipos de prova, níveis de acesso e de aviso) ficam
juntas no arquivo que define a categoria, como `features/exams/labels.ts`.

## Antes de publicar

- Trocar os links de exemplo em `src/config/site.ts`.
- Conferir que o servidor encaminha `/api` para o backend e devolve o `index.html` nas demais rotas.
