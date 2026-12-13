import { Controller, useForm, useWatch, type FieldError as FormError } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, GraduationCap, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { useAuth } from '@/shared/hooks/useAuth';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { takeRedirect } from '@/shared/lib/redirect';
import { COURSES } from '@/shared/utils/courses';
import { useSubmitProfileForm } from '../hooks/useProfile';
import { emptyProfileForm, profileFormSchema, toProfileFormInput, yearOptions } from '../schemas/profileFormSchema';

function FieldError({ error }: { error?: FormError }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {error.message}
    </p>
  );
}

function ProfileForm() {
  const navigate = useNavigate();
  const submitForm = useSubmitProfileForm();
  const { register, control, handleSubmit, formState } = useForm({
    resolver: zodResolver(profileFormSchema),
    defaultValues: emptyProfileForm,
  });
  const { errors } = formState;
  const course = useWatch({ control, name: 'course' });
  const otherCourseName = useWatch({ control, name: 'otherCourseName' });
  const { release } = useUnsavedChanges(formState.isDirty);

  const submit = handleSubmit((values) =>
    submitForm.mutate(toProfileFormInput(values), {
      onSuccess: () => {
        release();
        navigate(takeRedirect(), { replace: true });
      },
    }),
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {submitForm.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{submitForm.error.message}</AlertDescription>
        </Alert>
      )}

      <Controller
        name="course"
        control={control}
        render={({ field }) => (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Curso</legend>
            <div className="flex flex-wrap gap-2 justify-center">
              {Object.entries(COURSES).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={field.value === value}
                  onClick={() => field.onChange(value)}
                >
                  <Badge
                    variant={field.value === value ? 'default' : 'outline'}
                    className="cursor-pointer px-4 py-1.5 text-sm"
                  >
                    {label}
                  </Badge>
                </button>
              ))}
            </div>
            <FieldError error={errors.course} />
          </fieldset>
        )}
      />

      {course === 'OUTRO' && (
        <div className="space-y-2">
          <Label htmlFor="otherCourseName">Nome do curso</Label>
          <Input
            id="otherCourseName"
            placeholder="Ex.: Sistemas de Informação"
            maxLength={50}
            autoFocus
            {...register('otherCourseName')}
          />
          <p className="text-xs text-muted-foreground text-right">{otherCourseName.length}/50 caracteres</p>
          <FieldError error={errors.otherCourseName} />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="entryYear">Ano de ingresso</Label>
        <Controller
          name="entryYear"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="entryYear">
                <SelectValue placeholder="Selecione o ano de ingresso" />
              </SelectTrigger>
              <SelectContent>
                {yearOptions().map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError error={errors.entryYear} />
      </div>

      <Button type="submit" className="w-full" disabled={submitForm.isPending}>
        {submitForm.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {submitForm.isPending ? 'Enviando...' : 'Salvar e continuar'}
      </Button>
    </form>
  );
}

export function ProfileFormPage() {
  usePageTitle('Completar Perfil');
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="rounded-full bg-primary/10 p-4">
              <GraduationCap className="h-10 w-10 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Bem-vinde ao CACo!</h1>
          <p className="text-muted-foreground text-sm">
            Antes de continuar, precisamos de algumas informações sobre você. Isso nos ajuda a personalizar sua
            experiência.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Formulário de perfil</CardTitle>
            <CardDescription>
              Preencha as informações abaixo. Este formulário só pode ser preenchido uma vez.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm />
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">Centro Acadêmico da Computação — Unicamp</p>
      </div>
    </div>
  );
}
