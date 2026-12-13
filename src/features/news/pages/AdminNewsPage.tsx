import { NewsManagement } from '../components/NewsManagement';

export function AdminNewsPage() {
  return <NewsManagement scope="admin" title="Gerenciar Notícias" emptyMessage="Nenhuma notícia criada ainda" />;
}
