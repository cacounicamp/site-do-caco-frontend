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
import { editorTranslation } from './editorTranslation';
import { ImageUploadDialog } from './ImageUploadDialog';

interface MDXEditorProps {
  value?: string;
  onChange?: (markdown: string) => void;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
  /** Ao mudar, o editor é recriado com o `value` atual. */
  editorKey?: string | number;
}

/** Imagem que o editor pediu para enviar. */
interface PendingUpload {
  image: File;
  resolve: (url: string) => void;
  reject: (reason: Error) => void;
}

export const MDXEditor = ({
  value = '',
  onChange,
  placeholder = 'Digite aqui...',
  className = '',
  readOnly = false,
  editorKey,
}: MDXEditorProps) => {
  const [upload, setUpload] = useState<PendingUpload | null>(null);

  const handleImageUpload = (image: File) =>
    new Promise<string>((resolve, reject) => {
      setUpload((current) => {
        if (!current) return { image, resolve, reject };
        reject(new Error('Já existe um upload em andamento'));
        return current;
      });
    });

  const finishUpload = (url: string) => {
    upload?.resolve(url);
    setUpload(null);
  };

  const cancelUpload = () => {
    upload?.reject(new Error('Upload cancelado'));
    setUpload(null);
  };

  return (
    <div className={`mdx-editor-wrapper ${className}`}>
      <BaseMDXEditor
        key={editorKey}
        translation={editorTranslation}
        markdown={value}
        // Ao abrir, o editor pode só reformatar o texto: isso não é uma edição
        onChange={(markdown, initialNormalize) => {
          if (!initialNormalize) onChange?.(markdown);
        }}
        placeholder={placeholder}
        readOnly={readOnly}
        // Liga o editor e as janelas dele às cores do tema (MDXEditor.css)
        className="caco-editor"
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
