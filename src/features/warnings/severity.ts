import { AlertCircle, AlertTriangle, Ban, Info } from 'lucide-react';
import type { SeverityLevel } from './api/warningsApi';

/** Aparência de cada nível, na ordem em que aparecem nos seletores. O ícone diz o nível sem depender da cor. */
export const SEVERITY = {
  LOW: {
    label: 'Baixo',
    icon: Info,
    alert: 'bg-rainbow-blue-fill text-rainbow-blue-ink',
    solid: 'bg-rainbow-blue-ink text-card',
    soft: 'bg-rainbow-blue-fill text-rainbow-blue-ink',
  },
  MEDIUM: {
    label: 'Médio',
    icon: AlertCircle,
    alert: 'bg-rainbow-yellow-fill text-rainbow-yellow-ink',
    solid: 'bg-rainbow-yellow-ink text-card',
    soft: 'bg-rainbow-yellow-fill text-rainbow-yellow-ink',
  },
  HIGH: {
    label: 'Alto',
    icon: AlertTriangle,
    alert: 'bg-rainbow-orange-fill text-rainbow-orange-ink',
    solid: 'bg-rainbow-orange-ink text-card',
    soft: 'bg-rainbow-orange-fill text-rainbow-orange-ink',
  },
  CRITICAL: {
    label: 'Crítico',
    icon: Ban,
    alert: 'bg-destructive text-destructive-foreground',
    solid: 'bg-destructive text-destructive-foreground',
    soft: 'bg-muted text-destructive',
  },
} as const;

export const SEVERITY_LEVELS = Object.keys(SEVERITY) as SeverityLevel[];

/** O backend permite nível nulo; nesse caso o aviso é tratado como baixo. */
export const severityOf = (level: SeverityLevel | null | undefined) => SEVERITY[level ?? 'LOW'];
