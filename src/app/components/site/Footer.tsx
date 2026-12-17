import { Link } from 'react-router-dom';
import { Mail, Instagram, Github } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Tooltip } from '@/shared/ui/tooltip';
import { site } from '@/config/site';
import frog from '@/assets/sapo-footer.webp';
import { RainbowStrip } from '@/shared/components/RainbowStrip';
import { SITE_SECTIONS } from '@/shared/lib/sections';

const quickLinks = [...SITE_SECTIONS, { to: '/album', label: 'Álbum de figurinhas' }];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const email = site.email;
  const instagramUrl = site.instagramUrl;
  const whatsappUrl = site.whatsappCommunityUrl;

  return (
    <footer className="mt-auto bg-card">
      <RainbowStrip />
      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold mb-3">CACo</h3>
            <p className="text-sm text-muted-foreground">Centro Acadêmico da Computação - Unicamp</p>
          </div>

          <div>
            <h3 className="font-bold mb-3">Links Rápidos</h3>
            {/* No celular a coluna ocupa a largura toda: duas colunas deixam a lista curta */}
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-1">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-muted-foreground hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-3">Contato</h3>
            <div className="space-y-3">
              {/* Email com texto explícito */}
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" asChild>
                  <a href={`mailto:${email}`} target="_blank" rel="noopener noreferrer" aria-label="Enviar e-mail">
                    <Mail className="h-4 w-4" />
                  </a>
                </Button>
                <a href={`mailto:${email}`} className="text-sm text-muted-foreground hover:text-primary">
                  {email}
                </a>
              </div>

              {/* Botões de redes sociais */}
              <div className="flex gap-2">
                <Tooltip content="Instagram">
                  <Button variant="outline" size="icon" className="h-9 w-9" asChild>
                    <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                      <Instagram className="h-4 w-4" />
                    </a>
                  </Button>
                </Tooltip>

                <Tooltip content="Comunidade WhatsApp">
                  <Button variant="outline" size="icon" className="h-9 w-9" asChild>
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Comunidade WhatsApp">
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                      </svg>
                    </a>
                  </Button>
                </Tooltip>
              </div>
            </div>
          </div>

          <div className="hidden items-center justify-end md:flex">
            <img src={frog} alt="" loading="lazy" className="h-auto w-56" />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 rounded-xl border bg-background p-4 sm:flex-row sm:items-center">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
            <Github className="h-6 w-6" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold">Este site é feito por estudantes</h3>
            <p className="text-sm text-muted-foreground">
              O código é aberto. Achou um bug, tem uma ideia ou quer aprender fazendo? Chega junto.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button variant="outline" asChild>
              <a href={site.github.frontend} target="_blank" rel="noopener noreferrer">
                Frontend
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href={site.github.backend} target="_blank" rel="noopener noreferrer">
                Backend
              </a>
            </Button>
          </div>
        </div>

        {/* No celular não há coluna para o sapo: ele senta na linha do rodapé */}
        <img src={frog} alt="" loading="lazy" className="-mb-8 ml-auto mt-6 block h-auto w-44 md:hidden" />

        <div className="mt-8 pt-6 border-t text-center text-sm text-muted-foreground">
          © {currentYear} CACo - Todos os direitos reservados
        </div>
      </div>
    </footer>
  );
}
