import { AlertCircle, AlertTriangle, Ban, Info } from 'lucide-react';
import type { SeverityLevel } from './api/warningsApi';

/** Aparência de cada nível, na ordem em que aparecem nos seletores. */
export const SEVERITY = {
  LOW: {
    label: 'Baixo',
    icon: Info,
    iconColor: 'text-blue-700',
    alert: 'bg-blue-100 border-blue-400 text-blue-950',
    solid: 'bg-blue-500 text-white',
    soft: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
  },
  MEDIUM: {
    label: 'Médio',
    icon: AlertCircle,
    iconColor: 'text-yellow-700',
    alert: 'bg-yellow-100 border-yellow-400 text-yellow-950',
    solid: 'bg-yellow-500 text-white',
    soft: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200',
  },
  HIGH: {
    label: 'Alto',
    icon: AlertTriangle,
    iconColor: 'text-red-700',
    alert: 'bg-red-100 border-red-400 text-red-950',
    solid: 'bg-red-500 text-white',
    soft: 'bg-red-100 text-red-700 hover:bg-red-200',
  },
  CRITICAL: {
    label: 'Crítico',
    icon: Ban,
    iconColor: 'text-gray-900',
    alert: 'bg-gray-200 border-gray-900 text-gray-950',
    solid: 'bg-gray-800 text-white',
    soft: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
  },
} as const;

export const SEVERITY_LEVELS = Object.keys(SEVERITY) as SeverityLevel[];

/** O backend permite nível nulo; nesse caso o aviso é tratado como baixo. */
export const severityOf = (level: SeverityLevel | null | undefined) => SEVERITY[level ?? 'LOW'];
