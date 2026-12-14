import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, Shield, ShoppingCart, FileText, Sticker } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { useAuth } from '@/shared/hooks/useAuth';
import { isAdmin } from '@/shared/lib/roles';

export function ProfilePopover() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/');
  };

  const handleNavigate = () => {
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="h-10 w-10 rounded-full p-0" aria-label="Sua conta">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-10 w-10 rounded-full object-cover border-2 border-primary"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-5 w-5" />
            </div>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56" align="end">
        <div className="space-y-3">
          {/* User Info */}
          <div className="flex items-center gap-3 pb-3 border-b">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-10 w-10 rounded-full object-cover border-2 border-primary"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-1">
            <Button variant="ghost" className="w-full justify-start" size="sm" asChild>
              <Link to="/perfil" onClick={handleNavigate}>
                <User className="h-4 w-4 mr-2" />
                Meu Perfil
              </Link>
            </Button>

            <Button variant="ghost" className="w-full justify-start" size="sm" asChild>
              <Link to="/album" onClick={handleNavigate}>
                <Sticker className="h-4 w-4 mr-2" />
                Álbum de figurinhas
              </Link>
            </Button>

            <Button variant="ghost" className="w-full justify-start" size="sm" asChild>
              <Link to="/carrinho" onClick={handleNavigate}>
                <ShoppingCart className="h-4 w-4 mr-2" />
                Minhas comprinhas
              </Link>
            </Button>

            {user?.role === 'EDITOR' && (
              <Button variant="ghost" className="w-full justify-start" size="sm" asChild>
                <Link to="/editor" onClick={handleNavigate}>
                  <FileText className="h-4 w-4 mr-2" />
                  Painel de Editor
                </Link>
              </Button>
            )}

            {isAdmin(user?.role) && (
              <Button variant="ghost" className="w-full justify-start" size="sm" asChild>
                <Link to="/admin" onClick={handleNavigate}>
                  <Shield className="h-4 w-4 mr-2" />
                  Admin
                </Link>
              </Button>
            )}

            <Button
              variant="ghost"
              className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
              size="sm"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
