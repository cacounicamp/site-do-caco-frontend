import { useNavigate } from 'react-router-dom';
import { Bookmark, Check, Heart, X, type LucideIcon } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu';
import { useAuth } from '@/shared/hooks/useAuth';
import { cn } from '@/shared/lib/utils';
import type { EventDetail, ParticipationStatus } from '../api/eventsApi';
import { useParticipation } from '../hooks/useEvents';

const OPTIONS: { status: ParticipationStatus; label: string; icon: LucideIcon; color: string }[] = [
  { status: 'GOING', label: 'Vou participar', icon: Check, color: 'text-green-500' },
  { status: 'INTERESTED', label: 'Tenho interesse', icon: Heart, color: 'text-primary' },
  { status: 'NOT_GOING', label: 'Não vou participar', icon: X, color: 'text-destructive' },
];

export function ParticipationMenu({ event }: { event: EventDetail }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const participation = useParticipation(event.slug);
  const current = OPTIONS.find((option) => option.status === event.userParticipationStatus);

  const select = (status: ParticipationStatus) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    participation.mutate({ event, status });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="lg" className="flex-1 gap-2 font-semibold" disabled={participation.isPending}>
          <Bookmark className={cn('w-5 h-5', current && 'fill-current')} />
          {current?.label ?? 'Quer participar?'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {OPTIONS.map((option) => {
          const { status, label, color, icon: StatusIcon } = option;
          return (
            <DropdownMenuItem
              key={status}
              onClick={() => select(status)}
              className={cn(event.userParticipationStatus === status && 'bg-accent')}
            >
              <StatusIcon className={cn('mr-2 h-4 w-4', color)} />
              {label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
