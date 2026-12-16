# Identidade do CACo

## A ideia: arco-íris no brejo

O CACo já tem personalidade: o sapo do logo, o azul-noite, as ilustrações pintadas à mão, a
"palavra CACal" e o arco-íris pastel. A identidade junta isso em um site calmo e legível, no qual a
cor aparece para orientar.

Quatro princípios, nesta ordem:

1. **Direto ao ponto.** Quem chega quer saber o que está acontecendo, achar uma prova ou ler um
   aviso. Isso aparece sem rolar.
2. **Cor com função.** Cada seção tem uma cor do arco-íris. Fora disso, neutros e o verde do sapo.
3. **Menos na tela.** Cada texto, etiqueta ou botão precisa ajudar a decidir alguma coisa. Se o
   ícone ou a cor já dizem, a palavra sai da tela (mas continua para leitores de tela).
4. **O sapo dá o humor.** A personalidade vem das ilustrações e do texto, e não de efeitos.

## Partes fixas

- O nome inteiro, **"Site do CACo"**, no cabeçalho, e o botão de tema.
- O cabeçalho sem links, com o meio reservado para a futura barra de pesquisa.
- O menu lateral e os atalhos coloridos das seções na home.
- O rodapé completo: CACo, links rápidos, contato, arte e direitos.

## Cores

Os valores estão nas variáveis do começo de [`src/index.css`](src/index.css). O tema escuro usa
cinzas neutros, sem puxar para o azul.

| Papel  | Nomes                                            | Uso                                    |
| ------ | ------------------------------------------------ | -------------------------------------- |
| Base   | `background`, `card`, `muted`, `border`, `input` | Quase tudo. No escuro, só cinzas.      |
| Marca  | `primary`, `ring`                                | Ação principal, links, foco.           |
| Seções | `rainbow-{cor}-pastel`, `-fill`, `-ink`          | Faixa, etiquetas, seção atual do menu. |
| Erro   | `destructive`                                    | Erro, exclusão e aviso crítico.        |

`pastel` é decorativo; texto colorido é `ink` sobre `fill`.

| Cor      | Seção                |
| -------- | -------------------- |
| `rose`   | Informes             |
| `orange` | Gaveta do CACo       |
| `yellow` | Álbum de figurinhas  |
| `green`  | Calendário e eventos |
| `blue`   | Banco de Provas      |
| `purple` | Loja                 |
| `pink`   | Espaço de Fala       |

As cores das seções ficam em `src/shared/lib/sections.ts`.

Texto passa de 4,5:1 de contraste nos dois temas; borda de campo passa de 3:1. O tema segue o do
sistema até a pessoa escolher, e é aplicado antes de a página aparecer.

## Tipografia

| Classe         | Fonte                      | Uso                                              |
| -------------- | -------------------------- | ------------------------------------------------ |
| `font-display` | Bricolage Grotesque        | Títulos (`h1` a `h3` já usam)                    |
| `font-sans`    | Atkinson Hyperlegible Next | Texto. Feita para leitura, inclusive baixa visão |
| `font-mono`    | JetBrains Mono             | MC102, códigos de figurinha, blocos de data      |

As três são servidas pelo próprio site.

## Forma e espaço

- Conteúdo com no máximo 1152px (a classe `container`).
- Espaços da escala: 4, 8, 12, 16, 24, 32, 48. Dentro de um grupo, menos que entre grupos.
- Cards têm borda e não têm sombra. Sombra só no que flutua.
- Sem caixa dentro de caixa: separe com espaço.
- Listas em linhas (eventos, provas, painel); card só quando a imagem é o conteúdo.

## Imagens

| Onde           | Proporção |
| -------------- | --------- |
| Banner         | 16:9      |
| Capa de evento | 4:3       |

O banner aparece **inteiro**, nunca cortado. Passa sozinho, com esmaecimento, e para com o mouse ou
o foco em cima. Também troca pelas setas, pelos pontos ou arrastando.

**Informe não tem imagem de capa:** é título, subtítulo e texto.

## Telas

O site é usado mais no celular: cada tela é desenhada primeiro para ele, e o computador só
aproveita a largura que sobra.

- **Provas:** a entrada é a grade de disciplinas, separadas pelas letras do código. Clicar em uma
  filtra as provas dela.
- **Informes:** (`bulletins` no código e na API) na lista, cada um é a folha de cima de uma pilha, com "Campinas,
  data" no fim, sem logo nem faixa. São separados por mês, e o mais recente é maior, com um traço
  entre o título e o texto. Aberto, o texto fica solto na página. Nada de cara de jornal, e bloco de
  data é só de evento.
- **Evento:** no computador, a arte ocupa a coluna maior, com as informações ao lado; embaixo, o
  texto e o mapa seguem as mesmas colunas. O mapa só aparece em "Sobre".
- **Galeria:** mosaico com cada foto na sua proporção; o item abre numa janela sobre a página, com o
  nome do evento, setas, teclado, arrasto e miniaturas. Nunca em tela cheia.
- **Menus e diálogos:** ao abrir, nenhum botão aparece contornado. O contorno de foco é de quem usa
  o teclado.

## Ilustração, logo e ícones

- O logo SVG é usado como está.
- Onde ainda falta uma arte, fica o `ArtPlaceholder` no tamanho final, sem usar o logo como
  enchimento. Lista vazia, erro e página não encontrada usam o `EmptyState`, que já o inclui.
- O estilo de referência é o das ilustrações pintadas à mão que já existem.
- Ícones: Lucide. Ação conhecida (compartilhar, editar, excluir, ver no site) é só o ícone, com o
  `IconButton`. O menu do painel usa ícone e texto.
- Sem emojis na interface.

## Comportamento

### Hover e movimento

- Toda mudança no hover é **instantânea**: nada de `transition`.
- Nada **muda de tamanho nem de posição** no hover. Sem `scale`, sem subir o card, sem zoom.
- Hover muda só cor de fundo, cor de borda ou sublinhado.
- O switch desliza ao trocar de estado (parado para quem pede menos movimento).
- Menus e diálogos abrem na hora. O menu lateral e as folhas que sobem de baixo (no celular) deslizam
  para entrar e sair; para quem pede menos movimento, aparecem na hora.
- O cabeçalho é meio transparente, com o fundo desfocado, e desliza para sair e voltar conforme a
  rolagem.
- Só se move sozinho: o banner, o indicador de envio e o ponto de "Acontecendo agora"
  (`LiveDot`). Todos ficam parados para quem pede menos movimento, menos o indicador de envio.

### Clique

- Uma área clicável faz **uma coisa**, e é a esperada.
- Site público: a linha ou o card inteiro abre o detalhe.
- Painel: o título e o lápis editam. Ir para o site é o ícone "Ver no site". Imagem não é clicável.
- O que é clicável parece clicável parado. Nada depende de hover para existir.
- Link interno abre na mesma aba. Link externo abre em outra, com o ícone de saída.

### Navegação

- Voltar preserva o contexto: o mês do calendário e os filtros de provas ficam na URL.
- Toda página de detalhe tem caminho de volta, e toda tela tem um link que leva a ela.

### Retorno

| Situação         | O que acontece                               |
| ---------------- | -------------------------------------------- |
| Salvou           | Aviso temporário                             |
| Erro de campo    | Mensagem junto ao campo                      |
| Erro ao carregar | Frase em português e "Tentar novamente"      |
| Excluir          | Confirmação que diz o que vai ser excluído   |
| Lista vazia      | Arte, uma frase e, se houver, a próxima ação |

### Formulários do painel

- O endereço (slug) fica recolhido em "Endereço da página", já preenchido.
- O campo é "Descrição" ou "Conteúdo", sem citar Markdown, e o editor é em português.
- Evento e informe têm pré-visualização como o público vê.

## Voz e linguagem

Próxima, curta e bem-humorada, sem esconder a informação atrás da piada. **Sempre neutra.**

| Use                                    | Evite                             |
| -------------------------------------- | --------------------------------- |
| Bem-vinde, todes                       | Bem-vindo, todos                  |
| professorie, professories              | professor, professores            |
| estudante, caloure, veterane, usuárie  | aluno, calouro, veterano, usuário |
| Que bom ter você aqui                  | Seja bem-vindo(a)                 |
| Acontecendo agora, Encerrado, Destaque | Programado, Agendado, Ordinário   |

- Quando der, reescreva para não precisar flexionar: "Quem vai participar" em vez de
  "Participantes confirmades".
- Datas curtas: "sáb, 14 mar · 14h até 18h".
- Botão com texto diz o que faz: "Excluir evento".

## Acessibilidade mínima

Foco visível; alvos de 44px no toque; tudo funciona por teclado; um H1 por página; todo botão só com
ícone tem `aria-label`; informação nunca só por cor.
