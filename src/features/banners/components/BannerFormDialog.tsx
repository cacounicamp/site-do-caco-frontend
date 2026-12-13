import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Save } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { DraftBanner } from '@/shared/components/DraftBanner';
import { useAuth } from '@/shared/hooks/useAuth';
import { useDraft } from '@/shared/hooks/useDraft';
import { useImageCropper } from '@/shared/hooks/useImageCropper';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import type { BannerSummary } from '../api/bannersApi';
import { useSaveBanner } from '../hooks/useBanners';
import { bannerDraftSchema, bannerSchema, emptyBannerForm, toBannerFormData } from '../schemas/bannerSchema';
import { BannerCropStep, BannerImageField } from './BannerImageField';

function FieldError({ error }: { error?: { message?: string } }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {error.message}
    </p>
  );
}

interface BannerFormDialogProps {
  banner: BannerSummary | null;
  onClose: () => void;
}

/** Criação (sem `banner`) e edição. Monte só enquanto estiver aberto. */
export function BannerFormDialog({ banner, onClose }: BannerFormDialogProps) {
  const isUpdate = Boolean(banner);
  const { user } = useAuth();
  const cropper = useImageCropper(banner?.imageUrl ?? null);
  const saveBanner = useSaveBanner();
  const [progress, setProgress] = useState(0);
  const [missingImage, setMissingImage] = useState(false);

  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(bannerSchema),
    defaultValues: banner ? { title: banner.title, targetLink: banner.targetLink } : emptyBannerForm,
  });
  const { errors } = formState;
  const values = useWatch({ control });

  const { draft, hasDraft, clear } = useDraft({
    key: `banner:create:${user?.id}`,
    values,
    emptyValues: emptyBannerForm,
    enabled: !isUpdate,
    parse: bannerDraftSchema.parse,
  });

  // Restaura o rascunho uma única vez, na abertura
  useState(() => draft && reset(draft, { keepDefaultValues: true }));

  const { confirmClose } = useUnsavedChanges(formState.isDirty || Boolean(cropper.file), { draft: !isUpdate });
  const close = () => confirmClose(onClose);

  const discardDraft = () => {
    clear();
    reset(emptyBannerForm);
  };

  const submit = handleSubmit(async (data) => {
    if (!isUpdate && !cropper.file) {
      setMissingImage(true);
      return;
    }
    setProgress(0);
    try {
      await saveBanner.mutateAsync({
        id: banner?.id,
        data: toBannerFormData(data, cropper.file, isUpdate),
        onProgress: setProgress,
      });
    } catch {
      return; // o erro já foi mostrado; mantém o formulário preenchido
    }
    clear();
    onClose();
  });

  const saving = saveBanner.isPending;

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && close()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isUpdate ? 'Editar Banner' : 'Criar Novo Banner'}</DialogTitle>
          <DialogDescription>Imagem 21:9 e o endereço para onde o clique leva.</DialogDescription>
        </DialogHeader>

        {cropper.isModalOpen ? (
          <BannerCropStep cropper={cropper} />
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            {hasDraft && <DraftBanner onDiscard={discardDraft} />}

            <BannerImageField cropper={cropper} disabled={saving} />
            {missingImage && !cropper.file && (
              <p role="alert" className="text-sm text-destructive">
                Escolha e recorte uma imagem
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Título do banner *</Label>
              <Input id="title" placeholder="Ex: Bem-vinde ao CACo" disabled={saving} {...register('title')} />
              <FieldError error={errors.title} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="targetLink">URL de redirecionamento *</Label>
              <Input
                id="targetLink"
                placeholder="Ex: /eventos/123 ou https://..."
                disabled={saving}
                {...register('targetLink')}
              />
              <FieldError error={errors.targetLink} />
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={close} disabled={saving} className="flex-1">
                Cancelar
              </Button>
              <Button type="submit" disabled={saving} className="flex-1">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? `Enviando... ${progress}%` : isUpdate ? 'Salvar Alterações' : 'Criar Banner'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
