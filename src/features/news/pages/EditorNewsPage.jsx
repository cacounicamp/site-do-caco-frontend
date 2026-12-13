import { NewsManagement } from '../components/NewsManagement';

export function EditorNewsPage() {
  return <NewsManagement scope="editor" title="Minhas Notícias" emptyMessage="Você ainda não criou nenhuma notícia" />;
}
