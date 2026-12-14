import { Sun, Moon, Monitor } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { useTheme } from '@/shared/hooks/useTheme';
import { Tooltip } from '@/shared/ui/tooltip';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const getThemeIcon = () => {
    switch (theme) {
      case 'light':
        return <Sun className="h-4 w-4" />;
      case 'dark':
        return <Moon className="h-4 w-4" />;
      case 'system':
        return <Monitor className="h-4 w-4" />;
      default:
        return <Sun className="h-4 w-4" />;
    }
  };

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  const label = `Tema: ${theme === 'light' ? 'Claro' : theme === 'dark' ? 'Escuro' : 'Sistema'}`;

  return (
    <Tooltip content={label}>
      <Button variant="ghost" size="icon" onClick={cycleTheme} aria-label={label}>
        {getThemeIcon()}
      </Button>
    </Tooltip>
  );
}
