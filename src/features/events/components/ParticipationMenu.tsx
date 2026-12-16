import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Check, Heart, X, type LucideIcon } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/shared/ui/sheet';
import { useAuth } from '@/shared/hooks/useAuth';
import { useIsMobile } from '@/shared/hooks/useMediaQuery';
import { cn } from '@/shared/lib/utils';
import type { EventDetail, ParticipationStatus } from '../api/eventsApi';
import { useParticipation } from '../hooks/useEvents';

interface Option {
  status: ParticipationStatus;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
  /** O botão, depois de escolhida a opção. */
  button: string;
}

const OPTIONS: Option[] = [
  {
    status: 'GOING',
    label: 'Vou participar',
    description: 'Conte comigo, quero receber os lembretes',
    icon: Check,
    color: 'bg-rainbow-green-fill text-rainbow-green-ink',
    button:
      'border-2 border-rainbow-green-ink bg-rainbow-green-fill text-rainbow-green-ink hover:bg-rainbow-green-fill/70',
  },
  {
    status: 'INTERESTED',
    label: 'Tenho interesse',
    description: 'Ainda não sei se vou conseguir ir',
    icon: Heart,
    color: 'bg-rainbow-pink-fill text-rainbow-pink-ink',
    button: 'border-2 border-rainbow-pink-ink bg-rainbow-pink-fill text-rainbow-pink-ink hover:bg-rainbow-pink-fill/70',
  },
  {
    status: 'NOT_GOING',
    label: 'Não vou participar',
    description: 'Fica para a próxima',
    icon: X,
    color: 'bg-muted text-muted-foreground',
    button: 'border-2 border-input bg-muted text-muted-foreground hover:bg-muted/70',
  },
];

function OptionContent({ option, selected }: { option: Option; selected: boolean }) {
  const Icon = option.icon;
  return (
    <>
      <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-full', option.color)}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block font-display text-base font-semibold">{option.label}</span>
        <span className="block text-sm text-muted-foreground">
          {selected ? 'Sua resposta. Toque de novo para desmarcar' : option.description}
        </span>
      </span>
    </>
  );
}

const optionClass = (selected: boolean) =>
  cn(
    'flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 p-3',
    selected ? 'border-primary bg-primary/5' : 'border-transparent hover:bg-muted focus:bg-muted',
  );

export function ParticipationMenu({ event }: { event: EventDetail }) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const participation = useParticipation(event.slug);
  const status = event.userParticipationStatus;
  const current = OPTIONS.find((option) => option.status === status);

  const select = (chosen: ParticipationStatus) => {
    setOpen(false);
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    participation.mutate({ event, status: chosen });
  };

  const TriggerIcon = current?.icon ?? Bookmark;
  const trigger: ReactNode = (
    <Button
      size="lg"
      className={cn('h-12 flex-1 gap-2 text-base font-semibold', current?.button)}
      disabled={participation.isPending}
    >
      <TriggerIcon className="h-5 w-5" />
      {current?.label ?? 'Quero participar'}
    </Button>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-2xl px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-6">
          <SheetHeader className="px-1 text-left">
            <SheetTitle>Você vai?</SheetTitle>
            <SheetDescription className="line-clamp-2">{event.title}</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-2">
            {OPTIONS.map((option) => (
              <button
                key={option.status}
                type="button"
                aria-pressed={option.status === status}
                onClick={() => select(option.status)}
                className={optionClass(option.status === status)}
              >
                <OptionContent option={option} selected={option.status === status} />
              </button>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="center" sideOffset={8} className="w-[22rem] space-y-1 rounded-2xl p-2">
        {OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.status}
            onSelect={() => select(option.status)}
            className={optionClass(option.status === status)}
          >
            <OptionContent option={option} selected={option.status === status} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
