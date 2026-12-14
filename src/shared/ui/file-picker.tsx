import { useRef, type ComponentProps, type DragEvent, type ReactNode } from 'react';
import { Button } from '@/shared/ui/button';
import { useToast } from '@/shared/ui/use-toast';
import { cn } from '@/shared/lib/utils';

interface FileOptions {
  /** Como no `<input>`; o que for arrastado também é conferido. Ex.: `image/*`. */
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}

interface FileButtonProps extends FileOptions, Omit<ComponentProps<typeof Button>, 'onClick' | 'type' | 'asChild'> {}

/** Botão que abre a escolha de arquivos. */
export function FileButton({ accept, multiple, onFiles, children, disabled, ...props }: FileButtonProps) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <Button type="button" disabled={disabled} onClick={() => input.current?.click()} {...props}>
        {children}
      </Button>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          // Permite escolher o mesmo arquivo de novo
          e.target.value = '';
          if (files.length) onFiles(files);
        }}
      />
    </>
  );
}

const matches = (file: File, accept: string) =>
  accept.split(',').some((rule) => {
    const type = rule.trim();
    return type.endsWith('/*') ? file.type.startsWith(type.slice(0, -1)) : file.type === type;
  });

interface FileDropzoneProps extends FileOptions {
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  children: ReactNode;
}

/** Área que recebe arquivos por clique, teclado ou arrastando. */
export function FileDropzone({ accept, multiple, onFiles, disabled, invalid, className, children }: FileDropzoneProps) {
  const { toast } = useToast();

  const receive = (list: FileList | null) => {
    const files = Array.from(list ?? []).slice(0, multiple ? undefined : 1);
    if (disabled || !files.length) return;
    if (accept && !files.every((file) => matches(file, accept))) {
      toast({ title: 'Tipo de arquivo não aceito', variant: 'destructive' });
      return;
    }
    onFiles(files);
  };

  const drop = (event: DragEvent) => {
    event.preventDefault();
    receive(event.dataTransfer.files);
  };

  return (
    <label
      onDragOver={(e) => e.preventDefault()}
      onDrop={drop}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border-2 border-dashed text-center transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
        invalid
          ? 'border-destructive bg-destructive/5'
          : 'border-primary/30 hover:border-primary/60 hover:bg-primary/5',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      {children}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          receive(e.target.files);
          e.target.value = '';
        }}
      />
    </label>
  );
}
