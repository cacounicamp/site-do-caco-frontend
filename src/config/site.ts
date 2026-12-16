/**
 * Constantes do produto. São públicas e iguais em todos os ambientes,
 * por isso ficam no código e não no .env.
 */
export const site = {
  github: {
    frontend: 'https://github.com/cacounicamp/site-do-caco-frontend',
    backend: 'https://github.com/cacounicamp/site-do-caco-backend',
  },
  email: 'contato@caco.ic.unicamp.br',
  instagramUrl: 'https://instagram.com/cacounicamp',
  // TODO: trocar os links de exemplo abaixo pelos reais antes do deploy
  whatsappCommunityUrl: 'https://chat.whatsapp.com/GdJNBwS5SB17AA3j2BdY2k',
  termsOfServiceUrl: 'https://caco.ic.unicamp.br/termos-de-servico',
  privacyPolicyUrl: 'https://caco.ic.unicamp.br/politica-de-privacidade',
  adicionarProvaUrl: 'https://caco.ic.unicamp.br/adicionar-prova',
} as const;
