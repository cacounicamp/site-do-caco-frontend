import { MessageCircle } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';

export function WhatsAppGroupCard({ link }: { link: string }) {
  return (
    <Card className="border-success/30 bg-success/5">
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-success/10 p-2 mt-0.5">
            <MessageCircle className="h-5 w-5 text-success" />
          </div>
          <div>
            <p className="text-sm font-semibold">Grupo de avisos da sua sala</p>
            <p className="text-xs text-muted-foreground mt-1">
              Fique por dentro dos principais comunicados da sua turma
            </p>
          </div>
        </div>

        <Button asChild className="bg-success hover:bg-success/90 text-success-foreground">
          <a href={link} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="h-4 w-4 mr-2" /> Entrar no grupo
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}
