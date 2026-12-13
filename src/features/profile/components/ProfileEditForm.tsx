import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Save } from 'lucide-react';
import type { User } from '@/shared/lib/auth';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Progress } from '@/shared/ui/progress';
import { CropDialog } from '@/shared/components/form/CropDialog';
import { useImageCropper } from '@/shared/hooks/useImageCropper';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { useUpdateProfile } from '../hooks/useProfile';
import { profileSchema, toProfileFormData } from '../schemas/profileSchema';
import { Avatar } from './Avatar';

const AVATAR_SIDE = 512;

interface ProfileEditFormProps {
  user: User;
  onClose: () => void;
}

export function ProfileEditForm({ user, onClose }: ProfileEditFormProps) {
  const fileId = useId();
  const update = useUpdateProfile();
  const cropper = useImageCropper(null, { maxSize: AVATAR_SIDE });
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name },
  });

  const { confirmClose } = useUnsavedChanges(formState.isDirty || Boolean(cropper.file));

  const submit = handleSubmit(async ({ name }) => {
    try {
      await update.mutateAsync(toProfileFormData(name, cropper.file));
    } catch {
      return; // o erro já foi mostrado; mantém o formulário
    }
    onClose();
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col items-center gap-4">
      <div className="relative">
        <Avatar url={cropper.previewUrl ?? user.avatarUrl} name="Sua foto" />
        <input
          id={fileId}
          type="file"
          accept="image/*"
          className="sr-only peer"
          onChange={cropper.handleFileSelect}
          disabled={update.isPending}
        />
        <label
          htmlFor={fileId}
          aria-label="Trocar foto"
          className="absolute bottom-0 right-0 bg-primary text-primary-foreground rounded-full p-2 cursor-pointer hover:bg-primary/90 peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
        >
          <Camera className="h-5 w-5" />
        </label>
      </div>

      <div className="w-full max-w-md space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nome</Label>
          <Input id="name" placeholder="Seu nome" maxLength={50} {...register('name')} />
          {formState.errors.name && (
            <p role="alert" className="text-sm text-destructive">
              {formState.errors.name.message}
            </p>
          )}
        </div>

        {update.isPending && update.progress > 0 && (
          <div className="space-y-2">
            <Progress value={update.progress} />
            <p className="text-sm text-muted-foreground text-center">Enviando: {update.progress}%</p>
          </div>
        )}

        <div className="flex gap-3">
          <Button type="submit" disabled={update.isPending} className="flex-1">
            <Save className="h-4 w-4 mr-2" />
            {update.isPending ? 'Salvando...' : 'Salvar'}
          </Button>
          <Button type="button" variant="outline" onClick={() => confirmClose(onClose)} disabled={update.isPending}>
            Cancelar
          </Button>
        </div>
      </div>

      <CropDialog cropper={cropper} aspect={1} cropShape="round" />
    </form>
  );
}
