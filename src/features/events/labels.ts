import { Calendar, GraduationCap, Landmark } from 'lucide-react';

export const EVENT_TYPES = {
  CACO: { label: 'CACo', icon: GraduationCap },
  IC: { label: 'IC', icon: Landmark },
  FERIADO: { label: 'Feriado', icon: Calendar },
} as const;

export const EVENT_IMPORTANCE = {
  MAJOR: 'Importante',
  MINOR: 'Comum',
} as const;

export const EVENT_STATUS = {
  SCHEDULED: 'Agendado',
  HAPPENING: 'Acontecendo Agora',
  ENDED: 'Encerrado',
} as const;
