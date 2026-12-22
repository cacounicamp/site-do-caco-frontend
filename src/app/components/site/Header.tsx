import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/shared/ui/button';
import { RainbowStrip } from '@/shared/components/RainbowStrip';
import { useAuth } from '@/shared/hooks/useAuth';
import { ProfilePopover } from './ProfilePopover';
import { NavigationMenu } from './NavigationMenu';
import { ThemeToggle } from './ThemeToggle';
import { useScrollDirection } from '@/shared/hooks/useScrollDirection';
import logo from '@/assets/logo.svg';

export function Header() {
  const { isAuthenticated } = useAuth();
  const isVisible = useScrollDirection();
  const onLoginPage = useLocation().pathname === '/login';

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 border-b bg-card/90 transition-transform duration-300 motion-reduce:transition-none ${isVisible ? '' : '-translate-y-full'}`}
    >
      <RainbowStrip flag="pride" />
      <div className="container">
        <div className="flex h-14 items-center gap-2 sm:gap-3">
          {/* Navigation Menu Button */}
          <NavigationMenu />

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src={logo} alt="" className="h-8 w-auto" />
            <span className="font-display text-lg font-bold">Site do CACo</span>
          </Link>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Auth Section */}
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <ThemeToggle />
            {isAuthenticated ? (
              <ProfilePopover />
            ) : (
              <Button size="sm" asChild>
                {/* Já no login, o clique não tem para onde levar: a página aponta o botão de entrar */}
                <Link to="/login" replace={onLoginPage} state={onLoginPage ? { nudge: true } : undefined}>
                  Entrar
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
