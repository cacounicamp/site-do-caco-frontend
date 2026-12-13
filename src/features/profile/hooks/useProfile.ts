import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/shared/ui/use-toast';
import { authService } from '@/shared/lib/auth';
import { profileApi, type ProfileFormInput } from '../api/profileApi';

const meKey = ['me'] as const;

/** O usuário atualizado do servidor; a sessão (cabeçalho, permissões) acompanha. */
export function useMe() {
  return useQuery({
    queryKey: meKey,
    queryFn: async () => {
      const user = await profileApi.me();
      authService.setUser(user);
      return user;
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [progress, setProgress] = useState(0);

  const mutation = useMutation({
    mutationFn: (data: FormData) => {
      setProgress(0);
      return profileApi.update(data, setProgress);
    },
    onSuccess: (user) => {
      authService.setUser(user);
      queryClient.setQueryData(meKey, user);
      toast({ title: 'Perfil atualizado!' });
    },
    onError: (error) => {
      toast({ title: 'Erro ao atualizar', description: error.message, variant: 'destructive' });
    },
  });

  return { ...mutation, progress };
}

export function useSubmitProfileForm() {
  return useMutation({
    mutationFn: async (input: ProfileFormInput) => {
      await profileApi.submitForm(input);
      // Só agora o backend libera o usuário. Se falhar, a próxima tela busca de novo.
      try {
        authService.setUser(await profileApi.me());
      } catch {
        // o formulário já foi enviado
      }
    },
  });
}
