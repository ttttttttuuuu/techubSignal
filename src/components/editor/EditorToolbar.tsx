import React, { useState, useRef, useEffect } from 'react';
import { Editor } from '@tiptap/react'
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon'
import { useTranslation } from 'react-i18next'

/** `@tiptap/extension-link` 在运行时注入，此处补足类型以便去掉 `any` */
type EditorChain = ReturnType<Editor['chain']>
type ChainWithLink = EditorChain & {
  setLink: (opts: { href: string }) => EditorChain
  unsetLink: () => EditorChain
}

interface EditorToolbarProps {
  editor: Editor | null;
  mode: 'wysiwyg' | 'markdown' | 'preview';
  onToggleMode: () => void;
  onSetMode?: (mode: 'wysiwyg' | 'markdown' | 'preview') => void;
  wordCount?: number;
  autoSavedAt?: string | null;
  onImportDocument?: (file: File) => void;
  isImporting?: boolean;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  editor,
  mode,
  onToggleMode,
  onSetMode,
  wordCount,
  autoSavedAt,
  onImportDocument,
  isImporting,
}) => {
  const { t } = useTranslation();
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const linkInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showLinkInput) linkInputRef.current?.focus();
  }, [showLinkInput]);

  if (!editor && mode !== 'preview') return null;

  const btn = (
    label: string,
    action: () => void,
    isActive?: boolean,
    title?: string,
    disabled?: boolean
  ) => (
    <button
      className={`editor-toolbar-btn ${isActive ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
      onClick={action}
      title={title || label}
      type="button"
      disabled={disabled}
    >
      {label}
    </button>
  );

  const handleLinkConfirm = () => {
    if (!editor) return;
    const url = linkUrl.trim();
    if (!url) {
      editor.chain().focus().unsetLink?.().run();
    } else {
      const href = url.startsWith('http') ? url : `https://${url}`
      ;(editor.chain().focus() as ChainWithLink).setLink({ href }).run()
    }
    setShowLinkInput(false);
    setLinkUrl('');
  };

  const isLinkActive = editor?.isActive('link') ?? false;

  return (
    <div className="editor-toolbar">
      {editor && (
        <>
          {/* 撤销/重做 */}
          <div className="editor-toolbar-group">
            {btn('↩', () => editor.chain().focus().undo().run(),
              false, t('article.editor.toolbar.undo'), !editor.can().undo())}
            {btn('↪', () => editor.chain().focus().redo().run(),
              false, t('article.editor.toolbar.redo'), !editor.can().redo())}
          </div>

          <div className="editor-toolbar-divider" />

          {/* 文字格式 */}
          <div className="editor-toolbar-group">
            {btn('B', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'), t('article.editor.toolbar.bold'))}
            {btn('I', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'), t('article.editor.toolbar.italic'))}
            {btn('S̶', () => editor.chain().focus().toggleStrike().run(), editor.isActive('strike'), t('article.editor.toolbar.strike'))}
            {btn('`', () => editor.chain().focus().toggleCode().run(), editor.isActive('code'), t('article.editor.toolbar.inline_code'))}
          </div>

          <div className="editor-toolbar-divider" />

          {/* 标题 */}
          <div className="editor-toolbar-group">
            {btn('H1', () => editor.chain().focus().toggleHeading({ level: 1 }).run(), editor.isActive('heading', { level: 1 }), t('article.editor.toolbar.h1'))}
            {btn('H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }), t('article.editor.toolbar.h2'))}
            {btn('H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }), t('article.editor.toolbar.h3'))}
          </div>

          <div className="editor-toolbar-divider" />

          {/* 列表/引用/代码块 */}
          <div className="editor-toolbar-group">
            {btn('≡', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'), t('article.editor.toolbar.bullet_list'))}
            {btn('1≡', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'), t('article.editor.toolbar.ordered_list'))}
            {btn('"', () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'), t('article.editor.toolbar.quote'))}
            {btn('{ }', () => editor.chain().focus().toggleCodeBlock().run(), editor.isActive('codeBlock'), t('article.editor.toolbar.code_block'))}
          </div>

          <div className="editor-toolbar-divider" />

          {/* 链接 + 清除格式 */}
          <div className="editor-toolbar-group" style={{ position: 'relative' }}>
            <button
              className={`editor-toolbar-btn ${isLinkActive ? 'active' : ''}`}
              onClick={() => {
                if (isLinkActive) {
                  ;(editor.chain().focus() as ChainWithLink).unsetLink().run()
                } else {
                  setShowLinkInput(v => !v);
                  setLinkUrl(editor.getAttributes('link').href || '');
                }
              }}
              title={isLinkActive ? t('article.editor.toolbar.unlink') : t('article.editor.toolbar.link')}
              type="button"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <AppAnimatedIcon kind="link" size={15} withMotion={false} />
            </button>

            {showLinkInput && (
              <div style={{
                position: 'absolute',
                top: '110%',
                left: 0,
                zIndex: 100,
                background: 'var(--s2)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '8px 10px',
                display: 'flex',
                gap: 6,
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                minWidth: 260,
              }}>
                <input
                  ref={linkInputRef}
                  value={linkUrl}
                  onChange={e => setLinkUrl(e.target.value)}
                  placeholder={t('article.editor.toolbar.link_ph')}
                  onKeyDown={e => { if (e.key === 'Enter') handleLinkConfirm(); if (e.key === 'Escape') setShowLinkInput(false); }}
                  style={{
                    flex: 1,
                    background: 'var(--s3)',
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    padding: '5px 9px',
                    color: 'var(--text)',
                    fontSize: 13,
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={handleLinkConfirm}
                  style={{ background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12 }}
                >
                  {t('article.editor.common.confirm')}
                </button>
              </div>
            )}

            {btn('Tx', () => editor.chain().focus().unsetAllMarks().clearNodes().run(), false, t('article.editor.toolbar.clear_format'))}
          </div>

          <div className="editor-toolbar-divider" />

          {/* 分割线 */}
          <div className="editor-toolbar-group">
            {btn('—', () => editor.chain().focus().setHorizontalRule().run(), false, t('article.editor.toolbar.hr'))}
          </div>

          <div className="editor-toolbar-divider" />

          {/* 导入文档 */}
          <div className="editor-toolbar-group">
            <button
              className="editor-toolbar-btn"
              onClick={() => importInputRef.current?.click()}
              disabled={isImporting}
              title={t('article.editor.toolbar.import_title')}
              type="button"
              style={{
                background: 'var(--accent, #3b82f6)',
                color: '#fff',
                borderRadius: 6,
                padding: '4px 12px',
                fontSize: 12,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                border: 'none',
                cursor: isImporting ? 'wait' : 'pointer',
                opacity: isImporting ? 0.6 : 1,
              }}
            >
              {isImporting ? t('article.editor.toolbar.importing') : (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <AppAnimatedIcon kind="file" size={14} withMotion={false} />
                  {t('article.editor.toolbar.import')}
                </span>
              )}
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept=".docx,.md,.markdown"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file && onImportDocument) onImportDocument(file);
                e.target.value = '';
              }}
            />
          </div>
        </>
      )}

      <div className="editor-toolbar-spacer" />

      {/* 字数 + 自动保存状态 */}
      {(wordCount !== undefined || autoSavedAt) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: 'var(--muted)' }}>
          {wordCount !== undefined && (
            <span title={t('article.editor.toolbar.word_count_title')}>
              {t('article.editor.toolbar.reading_meta', {
                words: String(wordCount),
                mins: String(Math.ceil(wordCount / 300)),
              })}
            </span>
          )}
          {autoSavedAt && (
            <span style={{ color: 'var(--green)', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <AppAnimatedIcon kind="check" size={12} withMotion={false} />
              {t('article.editor.toolbar.saved_at', { time: autoSavedAt })}
            </span>
          )}
        </div>
      )}

      <div className="editor-toolbar-divider" />

      {/* 编辑模式切换 */}
      <div className="editor-toolbar-modes">
        <button
          className={`editor-toolbar-btn editor-mode-tab ${mode === 'wysiwyg' ? 'active' : ''}`}
          onClick={() => onSetMode ? onSetMode('wysiwyg') : (mode !== 'wysiwyg' && onToggleMode())}
          title={t('article.editor.toolbar.mode.wysiwyg_title')}
          type="button"
        >
          {t('article.editor.toolbar.mode.wysiwyg')}
        </button>
        <button
          className={`editor-toolbar-btn editor-mode-tab ${mode === 'markdown' ? 'active' : ''}`}
          onClick={() => onSetMode ? onSetMode('markdown') : (mode !== 'markdown' && onToggleMode())}
          title={t('article.editor.toolbar.mode.markdown_title')}
          type="button"
        >
          MD
        </button>
        <button
          className={`editor-toolbar-btn editor-mode-tab ${mode === 'preview' ? 'active' : ''}`}
          onClick={() => onSetMode && onSetMode('preview')}
          title={t('article.editor.toolbar.mode.preview_title')}
          type="button"
        >
          {t('article.editor.toolbar.mode.preview')}
        </button>
      </div>
    </div>
  );
};
