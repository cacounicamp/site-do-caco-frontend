import { useState, useCallback, useEffect, type ChangeEvent } from 'react';
import type { Area, Point } from 'react-easy-crop';
import { getCroppedImg } from '@/shared/utils/imageCrop';

interface ImageCropperOptions {
  /** Formato do recorte. Use `image/png` para manter a transparência. */
  type?: string;
  /** Maior lado do resultado, em pixels. */
  maxSize?: number;
  /** Chamado quando o recorte fica pronto. */
  onCrop?: (file: File) => void;
}

/** Escolha, recorte e remoção de uma imagem. `initialImageUrl` é a que já está salva, na edição. */
export function useImageCropper(
  initialImageUrl: string | null = null,
  { type = 'image/jpeg', maxSize, onCrop }: ImageCropperOptions = {},
) {
  const [imageSrc, setImageSrc] = useState<string | null>(null); // The source image for cropping (Base64)
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const [previewUrl, setPreviewUrl] = useState(initialImageUrl); // The final cropped image URL for display
  const [file, setFile] = useState<File | null>(null); // The final File object to send to backend
  const [isRemoved, setIsRemoved] = useState(false); // Flag indicating if the initial image was removed

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize/Reset when initialImageUrl changes
  useEffect(() => {
    if (initialImageUrl) {
      setPreviewUrl(initialImageUrl);
      setIsRemoved(false);
    }
  }, [initialImageUrl]);

  // Libera cada URL temporária só quando ela própria deixa de ser usada
  useEffect(
    () => () => {
      if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  useEffect(
    () => () => {
      if (imageSrc?.startsWith('blob:')) URL.revokeObjectURL(imageSrc);
    },
    [imageSrc],
  );

  const onCropComplete = useCallback((_area: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  /** Abre o recorte para um arquivo ou uma imagem já carregada. */
  const loadImage = useCallback((blob: Blob) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      setImageSrc(reader.result);
      setZoom(1);
      setIsModalOpen(true);
    };
    reader.readAsDataURL(blob);
  }, []);

  const handleFileSelect = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (!selectedFile) return;
      loadImage(selectedFile);
      // Permite escolher o mesmo arquivo de novo
      e.target.value = '';
    },
    [loadImage],
  );

  const handleCropConfirm = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      if (!imageSrc || !croppedAreaPixels) throw new Error('Nada para recortar');

      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels, { type, maxSize });
      const extension = type === 'image/png' ? 'png' : 'jpg';
      const newFile = new File([croppedBlob], `image-${Date.now()}.${extension}`, { type });
      const newUrl = URL.createObjectURL(croppedBlob);

      setPreviewUrl(newUrl);
      setFile(newFile);
      setIsRemoved(false); // We have a new image, so it's not "removed"

      setIsModalOpen(false);
      onCrop?.(newFile);
    } catch (err) {
      console.error(err);
      setError('Erro ao recortar imagem');
    } finally {
      setLoading(false);
    }
  }, [imageSrc, croppedAreaPixels, type, maxSize, onCrop]);

  const handleRemove = useCallback(() => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setFile(null);
    setIsRemoved(true); // Mark as removed so backend knows to delete the old image
  }, [previewUrl]);

  const handleCancelCrop = useCallback(() => {
    setIsModalOpen(false);
    setImageSrc(null);
  }, []);

  const reset = useCallback(() => {
    setPreviewUrl(initialImageUrl);
    setFile(null);
    setIsRemoved(false);
    setImageSrc(null);
    setIsModalOpen(false);
  }, [initialImageUrl]);

  return {
    // State
    imageSrc,
    crop,
    zoom,
    previewUrl,
    file,
    isRemoved,
    isModalOpen,
    loading,
    error,

    // Setters
    setCrop,
    setZoom,
    setIsModalOpen,

    // Actions
    onCropComplete,
    loadImage,
    handleFileSelect,
    handleCropConfirm,
    handleRemove,
    handleCancelCrop,
    reset,
  };
}

export type ImageCropper = ReturnType<typeof useImageCropper>;
