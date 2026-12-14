import { Link, useMatch } from 'react-router-dom';
import { User } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Spinner } from '@/shared/components/Spinner';
import { useFormNavigation } from '@/shared/hooks/useEditRoute';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { MyStickers } from '@/features/stickers';
import type { User as SessionUser } from '@/shared/lib/auth';
import { Avatar } from '../components/Avatar';
import { ProfileEditForm } from '../components/ProfileEditForm';
import { WhatsAppGroupCard } from '../components/WhatsAppGroupCard';
import { useMe } from '../hooks/useProfile';
import { LoadError } from '@/shared/components/LoadError';

const ROLE_LABELS: Partial<Record<SessionUser['role'], string>> = { ADMIN: 'Admin', SUPER_ADMIN: 'Super Admin' };

export function ProfilePage() {
  usePageTitle('Meu Perfil');
  const { data: user, error, refetch } = useMe();
  const editing = useMatch('/perfil/editar') !== null;
  const { open, close } = useFormNavigation('/perfil');

  if (!user) {
    if (!error) return <Spinner className="min-h-[60vh]" />;
    return <LoadError className="py-20" message={`Erro ao carregar perfil: ${error.message}`} onRetry={refetch} />;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" /> Meu Perfil
          </CardTitle>
        </CardHeader>
        <CardContent>
          {editing ? (
            <ProfileEditForm user={user} onClose={close} />
          ) : (
            <div className="flex flex-col items-center gap-4">
              <Avatar url={user.avatarUrl} name={user.name} />
              <div className="text-center">
                <h2 className="text-2xl font-bold">{user.name}</h2>
                <p className="text-muted-foreground">{user.email}</p>
                {ROLE_LABELS[user.role] && (
                  <span className="inline-block mt-2 px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">
                    {ROLE_LABELS[user.role]}
                  </span>
                )}
              </div>
              <Button onClick={() => open('/perfil/editar')}>Editar Perfil</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {user.whatsappGroupLink && <WhatsAppGroupCard link={user.whatsappGroupLink} />}

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <CardTitle className="text-xl sm:text-2xl">
              <Link to="/album" className="hover:underline">
                Meu álbum de figurinhas
              </Link>
            </CardTitle>
            <Button asChild className="w-full sm:w-auto">
              <Link to="/figurinhas/resgatar">Adicionar figurinha</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <MyStickers />
        </CardContent>
      </Card>
    </div>
  );
}
