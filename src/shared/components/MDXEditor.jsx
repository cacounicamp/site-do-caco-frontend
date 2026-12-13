import { useState } from 'react';
import {
  MDXEditor as BaseMDXEditor,
  headingsPlugin,
  listsPlugin,
  quotePlugin,
  thematicBreakPlugin,
  markdownShortcutPlugin,
  linkPlugin,
  linkDialogPlugin,
  imagePlugin,
  tablePlugin,
  codeBlockPlugin,
  codeMirrorPlugin,
  toolbarPlugin,
  UndoRedo,
  BoldItalicUnderlineToggles,
  BlockTypeSelect,
  CreateLink,
  InsertImage,
  InsertTable,
  InsertThematicBreak,
  ListsToggle,
  Separator,
  CodeToggle,
} from '@mdxeditor/editor';
import '@mdxeditor/editor/style.css';
import './MDXEditor.css';
import { ImageUploadDialog } from './ImageUploadDialog';
import { useTheme } from '@/shared/hooks/useTheme';

export const MDXEditor = ({
  value = '',
  onChange,
  placeholder = 'Digite aqui...',
  className = '',
  readOnly = false,
  editorKey,
}) => {
  const { theme } = useTheme();
  // Imagem que o editor pediu para enviar: { image, resolve, reject }
  const [upload, setUpload] = useState(null);

  const handleImageUpload = (image) =>
    new Promise((resolve, reject) => {
      setUpload((current) => {
        if (!current) return { image, resolve, reject };
        reject(new Error('Já existe um upload em andamento'));
        return current;
      });
    });

  const finishUpload = (url) => {
    upload.resolve(url);
    setUpload(null);
  };

  const cancelUpload = () => {
    upload.reject(new Error('Upload cancelado'));
    setUpload(null);
  };

  return (
    <div className={`mdx-editor-wrapper ${className}`}>
      <BaseMDXEditor
        key={editorKey}
        markdown={value}
        // Ao abrir, o editor pode só reformatar o texto: isso não é uma edição
        onChange={(markdown, initialNormalize) => {
          if (!initialNormalize) onChange?.(markdown);
        }}
        placeholder={placeholder}
        readOnly={readOnly}
        // Aplica a classe 'dark-theme' se o tema for escuro.
        // Isso ativa as variáveis internas de cor do MDXEditor.
        className={theme === 'dark' ? 'dark-theme' : ''}
        plugins={[
          headingsPlugin(),
          listsPlugin(),
          quotePlugin(),
          thematicBreakPlugin(),
          linkPlugin(),
          linkDialogPlugin(),
          tablePlugin(),
          codeBlockPlugin({ defaultCodeBlockLanguage: 'javascript' }),
          codeMirrorPlugin({
            codeBlockLanguages: {
              javascript: 'JavaScript',
              typescript: 'TypeScript',
              python: 'Python',
              java: 'Java',
              css: 'CSS',
              html: 'HTML',
              json: 'JSON',
              bash: 'Bash',
              sql: 'SQL',
            },
          }),
          imagePlugin({
            imageUploadHandler: handleImageUpload,
          }),
          markdownShortcutPlugin(),
          toolbarPlugin({
            toolbarContents: () => (
              <>
                <UndoRedo />
                <Separator />
                <BoldItalicUnderlineToggles />
                <CodeToggle />
                <Separator />
                <BlockTypeSelect />
                <Separator />
                <ListsToggle />
                <Separator />
                <CreateLink />
                <InsertImage />
                <Separator />
                <InsertTable />
                <InsertThematicBreak />
              </>
            ),
          }),
        ]}
      />

      {upload && <ImageUploadDialog file={upload.image} onUploaded={finishUpload} onCancel={cancelUpload} />}
    </div>
  );
};

export default MDXEditor;
