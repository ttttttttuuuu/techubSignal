import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { PaywallNode } from './PaywallNode';
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { apiClient } from '@/api/client';
import { EditorToolbar } from './EditorToolbar';
import { BlockMenu } from './BlockMenu';
import { BlockWrapper } from './BlockWrapper';
import { PaywallDivider } from './PaywallDivider';
import { TokenCardBlock } from './web3-blocks/TokenCardBlock';
import { PriceChartBlock } from './web3-blocks/PriceChartBlock';
import { OnchainPanelBlock } from './web3-blocks/OnchainPanelBlock';
import { SignalCardBlock } from './web3-blocks/SignalCardBlock';
import { PortfolioBlock } from './web3-blocks/PortfolioBlock';
import { ContractInfoBlock } from './web3-blocks/ContractInfoBlock';
import { NftCardBlock } from './web3-blocks/NftCardBlock';
import { YieldCalcBlock } from './web3-blocks/YieldCalcBlock';
import { FearGreedBlock } from './web3-blocks/FearGreedBlock';
import { FundingRateBlock } from './web3-blocks/FundingRateBlock';
import { LiquidationMapBlock } from './web3-blocks/LiquidationMapBlock';
import { WhaleTrackerBlock } from './web3-blocks/WhaleTrackerBlock';
import { MarkdownSourceView } from './MarkdownSourceView';
import { ArticleRenderer } from '../renderer/ArticleRenderer';
import { useTranslation } from 'react-i18next';
import type {
  ArticleBlock,
  ArticleBlockType,
  TokenCardAttrs,
  PriceChartAttrs,
  OnchainPanelAttrs,
  SignalCardAttrs,
  PortfolioAttrs,
  ContractInfoAttrs,
  NftCardAttrs,
  YieldCalcAttrs,
  FearGreedAttrs,
  FundingRateAttrs,
  LiquidationMapAttrs,
  WhaleTrackerAttrs,
} from '@/types/article'

type EditorCommandsWithPaywall = {
  insertPaywall: () => boolean
}

const WEB3_BLOCK_TYPES = [
  'tokenCard', 'priceChart', 'onchainPanel', 'signalCard',
  'portfolio', 'contractInfo', 'nftCard', 'yieldCalc',
  'fearGreed', 'fundingRate', 'liquidationMap', 'whaleTracker',
  'paywall',
];

interface ArticleEditorProps {
  initialTitle?: string;
  initialBlocks?: ArticleBlock[];
  initialTags?: string[];
  initialCoverImage?: string;
  initialSummary?: string;
  onSave: (data: {
    title: string
    blocks: ArticleBlock[]
    tags: string[]
    coverImage: string
    summary: string
    status: 'draft' | 'published'
  }) => void | Promise<void>
  onBack: () => void;
}

let blockIdCounter = 0;
const genBlockId = () => `block_${Date.now()}_${++blockIdCounter}`;

export const ArticleEditor: React.FC<ArticleEditorProps> = ({
  initialTitle = '',
  initialBlocks = [],
  initialTags = [],
  initialCoverImage = '',
  initialSummary = '',
  onSave,
  onBack,
}) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState(initialTitle);
  const [coverImage, setCoverImage] = useState(initialCoverImage);
  const [showCoverInput, setShowCoverInput] = useState(false);
  const [coverInputValue, setCoverInputValue] = useState('');
  const [summary, setSummary] = useState(initialSummary);
  const [web3Blocks, setWeb3Blocks] = useState<ArticleBlock[]>(
    initialBlocks.filter(b => WEB3_BLOCK_TYPES.includes(b.type))
  );
  const [tags, setTags] = useState<string[]>(initialTags);
  const [tagInput, setTagInput] = useState('');
  const [mode, setMode] = useState<'wysiwyg' | 'markdown' | 'preview'>('wysiwyg');
  const [previewView, setPreviewView] = useState<'author' | 'reader'>('reader');
  const [markdownContent, setMarkdownContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [autoSavedAt, setAutoSavedAt] = useState<string | null>(null);
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashMenuPos, setSlashMenuPos] = useState({ top: 0, left: 0 });
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Image.configure({
        inline: false,
        allowBase64: true,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
      Placeholder.configure({
        placeholder: t('article.editor.placeholder.main'),
      }),
      PaywallNode,
    ],
    content: '<p></p>',
    editorProps: {
      attributes: {
        class: 'article-editor-content',
      },
    },
  });

  // Word count + slash command detection
  useEffect(() => {
    if (!editor) return;
    const onUpdate = () => {
      const text = editor.getText();
      setWordCount(text.length);

      // Slash command: detect "/" at start of empty paragraph
      const { state } = editor;
      const { selection } = state;
      const { $from } = selection;
      const lineText = $from.parent.textContent;
      if (lineText === '/') {
        try {
          const coords = editor.view.coordsAtPos($from.pos);
          const container = editorContainerRef.current;
          const containerRect = container?.getBoundingClientRect();
          if (containerRect) {
            setSlashMenuPos({
              top: coords.bottom - containerRect.top + 4,
              left: coords.left - containerRect.left,
            });
          }
          setShowSlashMenu(true);
        } catch { /* ignore position errors */ }
      } else {
        setShowSlashMenu(false);
      }
    };
    editor.on('update', onUpdate);
    return () => { editor.off('update', onUpdate); };
  }, [editor]);

  // Auto-save to localStorage（editor 仅闭包读取，避免把 editor 放进依赖导致定时器反复重置）
  useEffect(() => {
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = setTimeout(() => {
      const draft = {
        title,
        editorContent: editor?.getHTML() || '',
        web3Blocks,
        tags,
        coverImage,
        summary,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem('article_draft', JSON.stringify(draft));
      const now = new Date();
      setAutoSavedAt(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`);
    }, 3000);
    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, web3Blocks, tags, coverImage, summary]);

  // Load draft on mount（仅在 editor 就绪且非「带初始稿」编辑时跑一次）
  useEffect(() => {
    if (initialTitle || initialBlocks.length > 0) return;
    try {
      const raw = localStorage.getItem('article_draft');
      if (raw) {
        const draft = JSON.parse(raw);
        if (draft.title) setTitle(draft.title);
        if (draft.editorContent && editor) {
          editor.commands.setContent(draft.editorContent);
        }
        if (draft.web3Blocks) setWeb3Blocks(draft.web3Blocks);
        if (draft.tags) setTags(draft.tags);
        if (draft.coverImage) setCoverImage(draft.coverImage);
        if (draft.summary) setSummary(draft.summary);
      }
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  const handleSetMode = useCallback((newMode: 'wysiwyg' | 'markdown' | 'preview') => {
    if (newMode === mode) return;

    if (newMode === 'markdown' && mode === 'wysiwyg' && editor) {
      const html = editor.getHTML();
      let md = html
        .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
        .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
        .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
        .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
        .replace(/<strong>(.*?)<\/strong>/gi, '**$1**')
        .replace(/<em>(.*?)<\/em>/gi, '*$1*')
        .replace(/<s>(.*?)<\/s>/gi, '~~$1~~')
        .replace(/<code>(.*?)<\/code>/gi, '`$1`')
        .replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gi, '> $1\n\n')
        .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
        .replace(/<\/?[^>]+(>|$)/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      web3Blocks.forEach((b) => {
        const attrsStr = Object.entries(b.attrs).map(([k, v]) => `${k}="${v}"`).join(' ');
        md += `\n\n<!-- ${b.type} ${attrsStr} -->`;
      });

      setMarkdownContent(md);
    }

    if (newMode === 'wysiwyg' && mode === 'markdown') {
      let html = markdownContent
        .replace(/^### (.*$)/gm, '<h3>$1</h3>')
        .replace(/^## (.*$)/gm, '<h2>$1</h2>')
        .replace(/^# (.*$)/gm, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/~~(.*?)~~/g, '<s>$1</s>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/^> (.*$)/gm, '<blockquote><p>$1</p></blockquote>')
        .replace(/^- (.*$)/gm, '<li>$1</li>')
        .replace(/<!--.*?-->/g, '')
        .trim();

      html = html
        .split('\n\n')
        .map((block) => {
          if (block.startsWith('<h') || block.startsWith('<blockquote') || block.startsWith('<li')) return block;
          if (block.trim()) return `<p>${block}</p>`;
          return '';
        })
        .join('');

      if (editor) {
        editor.commands.setContent(html || '<p></p>');
      }
    }

    setMode(newMode);
  }, [mode, editor, markdownContent, web3Blocks]);

  const handleToggleMode = useCallback(() => {
    handleSetMode(mode === 'wysiwyg' ? 'markdown' : 'wysiwyg');
  }, [mode, handleSetMode]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setWeb3Blocks((blocks) => {
        const oldIndex = blocks.findIndex(b => b.id === active.id);
        const newIndex = blocks.findIndex(b => b.id === over.id);
        return arrayMove(blocks, oldIndex, newIndex);
      });
    }
  }, []);

  const handleInsertBlock = useCallback((type: string) => {
    if (type === 'image' || type === 'codeBlock' || type === 'blockquote' || type === 'horizontalRule') {
      if (!editor) return;
      switch (type) {
        case 'codeBlock': editor.chain().focus().toggleCodeBlock().run(); break;
        case 'blockquote': editor.chain().focus().toggleBlockquote().run(); break;
        case 'horizontalRule': editor.chain().focus().setHorizontalRule().run(); break;
        case 'image': {
          const url = prompt(t('article.editor.prompt.image_url'));
          if (url) {
            editor.chain().focus().setImage({ src: url }).run();
          }
          break;
        }
      }
      return;
    }

    // Paywall: insert as TipTap node at cursor position
    if (type === 'paywall') {
      if (!editor) return;
      // Check if paywall already exists in editor
      let hasPaywall = false;
      editor.state.doc.descendants((node) => {
        if (node.type.name === 'paywallDivider') hasPaywall = true;
      });
      if (hasPaywall) {
        alert(t('article.editor.alert.single_paywall'));
        return;
      }
      ;(editor.commands as unknown as EditorCommandsWithPaywall).insertPaywall()
      return;
    }

    // Web3 blocks
    const newBlock: ArticleBlock = {
      id: genBlockId(),
      type: type as ArticleBlockType,
      access: 'free',
      attrs: getDefaultAttrs(type),
    }
    setWeb3Blocks((prev) => [...prev, newBlock]);
  }, [editor, t]);

  const getDefaultAttrs = (type: string): ArticleBlock['attrs'] => {
    switch (type) {
      case 'tokenCard': return { symbol: '' } as TokenCardAttrs;
      case 'priceChart': return { symbol: '', interval: '1d', chartType: 'candlestick' } as PriceChartAttrs;
      case 'onchainPanel': return { symbol: '', metrics: ['whaleChange', 'exchangeFlow', 'activeAddresses'] } as OnchainPanelAttrs;
      case 'signalCard': return { signalId: '' } as SignalCardAttrs;
      case 'portfolio': return { positions: [] } as PortfolioAttrs;
      case 'contractInfo': return { chain: 'ethereum', address: '' } as ContractInfoAttrs;
      case 'nftCard': return { collection: '', tokenId: '' } as NftCardAttrs;
      case 'yieldCalc': return { symbol: '', investment: 1000, period: '30d' } as YieldCalcAttrs;
      case 'fearGreed': return { showHistory: true } as FearGreedAttrs;
      case 'fundingRate': return { symbols: ['BTC', 'ETH'], exchanges: ['binance', 'okx'] } as FundingRateAttrs;
      case 'liquidationMap': return { symbol: 'BTC', range: '5%' } as LiquidationMapAttrs;
      case 'whaleTracker': return { chain: 'ethereum', minAmount: 100000 } as WhaleTrackerAttrs;
      case 'paywall': return {};
      default: return {};
    }
  };

  const handleSlashInsert = useCallback((type: string) => {
    setShowSlashMenu(false);
    if (editor) {
      const { from } = editor.state.selection;
      editor.chain().focus().deleteRange({ from: from - 1, to: from }).run();
    }
    handleInsertBlock(type);
  }, [editor, handleInsertBlock]);

  const updateWeb3Block = useCallback((blockId: string, attrs: ArticleBlock['attrs']) => {
    setWeb3Blocks((prev) => prev.map((b) => b.id === blockId ? { ...b, attrs } : b));
  }, []);

  const toggleBlockAccess = useCallback((blockId: string) => {
    setWeb3Blocks((prev) => prev.map((b) => b.id === blockId ? { ...b, access: b.access === 'free' ? 'paid' : 'free' } : b));
  }, []);

  const deleteBlock = useCallback((blockId: string) => {
    setWeb3Blocks((prev) => prev.filter((b) => b.id !== blockId));
  }, []);

  const handleAddTag = useCallback(() => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      setTags((prev) => [...prev, t]);
    }
    setTagInput('');
  }, [tagInput, tags]);

  const handleRemoveTag = useCallback((tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const handleImportDocument = useCallback(async (file: File) => {
    if (file.size > 50 * 1024 * 1024) {
      alert(t('article.editor.alert.file_too_large'));
      return;
    }
    const hasContent = editor && editor.getText().trim().length > 0;
    if (hasContent) {
      if (!window.confirm(t('article.editor.confirm.import_replace'))) return;
    }
    setIsImporting(true);
    try {
      const result = await apiClient.importDocument(file);
      // Auto-fill title/summary if currently empty
      if (result.title && !title.trim()) setTitle(result.title);
      if (result.summary && !summary.trim()) setSummary(result.summary);
      // Concatenate richtext block HTML for TipTap
      const richtextTypes = ['paragraph', 'heading', 'bulletList', 'orderedList', 'blockquote', 'codeBlock', 'image'];
      const htmlContent = result.blocks
        .filter((b) => richtextTypes.includes(b.type))
        .map((b) => b.content || '')
        .join('');
      if (editor && htmlContent) {
        editor.commands.setContent(htmlContent);
      }
      // Clear web3 blocks since import replaces everything
      setWeb3Blocks([]);
    } catch {
      alert(t('article.editor.alert.import_failed'));
    } finally {
      setIsImporting(false);
    }
  }, [editor, title, summary, t]);

  const buildBlocks = useCallback((): ArticleBlock[] => {
    const html = editor?.getHTML() || '';
    // Split at paywall divider node
    const paywallMarker = '<div data-paywall="true"';
    const idx = html.indexOf(paywallMarker);
    if (idx === -1) {
      // No paywall — single free block + web3 blocks
      return [
        { id: 'richtext_main', type: 'paragraph', access: 'free', attrs: {}, content: html },
        ...web3Blocks,
      ];
    }
    // Find the closing </div> for the paywall node
    const afterMarker = html.indexOf('</div>', idx);
    const endIdx = afterMarker !== -1 ? afterMarker + 6 : idx;
    const freeHtml = html.slice(0, idx);
    const paidHtml = html.slice(endIdx);
    const blocks: ArticleBlock[] = [];
    if (freeHtml.trim()) {
      blocks.push({ id: 'richtext_free', type: 'paragraph', access: 'free', attrs: {}, content: freeHtml });
    }
    blocks.push({ id: 'paywall', type: 'paywall', access: 'free', attrs: {} });
    if (paidHtml.trim()) {
      blocks.push({ id: 'richtext_paid', type: 'paragraph', access: 'paid', attrs: {}, content: paidHtml });
    }
    blocks.push(...web3Blocks.filter(b => b.type !== 'paywall'));
    return blocks;
  }, [editor, web3Blocks]);

  const buildPreviewBlocks = useCallback((): ArticleBlock[] => {
    const blocks = buildBlocks();
    if (previewView === 'reader') {
      // buildBlocks already splits at paywall — mark paid blocks as locked
      return blocks.map((b) => {
        if (b.access === 'paid') return { ...b, locked: true };
        return b;
      });
    }
    return blocks;
  }, [buildBlocks, previewView]);

  const handlePublish = useCallback(async () => {
    if (!title.trim()) {
      alert(t('article.editor.alert.title_required'));
      return;
    }
    setIsSaving(true);
    try {
      await onSave({ title, blocks: buildBlocks(), tags, coverImage, summary, status: 'published' })
      localStorage.removeItem('article_draft')
    } finally {
      setIsSaving(false)
    }
  }, [title, buildBlocks, tags, coverImage, summary, onSave, t])

  const handleSaveDraft = useCallback(async () => {
    setIsSaving(true)
    try {
      await onSave({ title, blocks: buildBlocks(), tags, coverImage, summary, status: 'draft' })
    } finally {
      setIsSaving(false)
    }
  }, [title, buildBlocks, tags, coverImage, summary, onSave])

  // Check if current block is after a paywall
  const isAfterPaywall = useCallback((blockIndex: number): boolean => {
    for (let i = 0; i < blockIndex; i++) {
      if (web3Blocks[i].type === 'paywall') return true;
    }
    return false;
  }, [web3Blocks]);

  const renderWeb3Block = (block: ArticleBlock, index: number) => {
    if (block.type === 'paywall') {
      return (
        <PaywallDivider
          key={block.id}
          onDelete={() => deleteBlock(block.id)}
        />
      );
    }

    let content: React.ReactNode;
    switch (block.type) {
      case 'tokenCard':
        content = <TokenCardBlock attrs={block.attrs as TokenCardAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'priceChart':
        content = <PriceChartBlock attrs={block.attrs as PriceChartAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'onchainPanel':
        content = <OnchainPanelBlock attrs={block.attrs as OnchainPanelAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'signalCard':
        content = <SignalCardBlock attrs={block.attrs as SignalCardAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'portfolio':
        content = <PortfolioBlock attrs={block.attrs as PortfolioAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'contractInfo':
        content = <ContractInfoBlock attrs={block.attrs as ContractInfoAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'nftCard':
        content = <NftCardBlock attrs={block.attrs as NftCardAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'yieldCalc':
        content = <YieldCalcBlock attrs={block.attrs as YieldCalcAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'fearGreed':
        content = <FearGreedBlock attrs={block.attrs as FearGreedAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'fundingRate':
        content = <FundingRateBlock attrs={block.attrs as FundingRateAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'liquidationMap':
        content = <LiquidationMapBlock attrs={block.attrs as LiquidationMapAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      case 'whaleTracker':
        content = <WhaleTrackerBlock attrs={block.attrs as WhaleTrackerAttrs} onUpdate={(a) => updateWeb3Block(block.id, a)} />;
        break;
      default:
        return null;
    }

    const afterPaywall = isAfterPaywall(index);

    return (
      <div key={block.id} className={afterPaywall ? 'article-editor-after-paywall' : ''}>
        <BlockWrapper
          blockId={block.id}
          isPaid={block.access === 'paid' || afterPaywall}
          onToggleAccess={toggleBlockAccess}
          onDelete={deleteBlock}
        >
          {content}
        </BlockWrapper>
      </div>
    );
  };

  return (
    <div className="article-editor-page article-editor-theme">
      {/* Header */}
      <div className="article-editor-header">
        <button className="article-editor-back" onClick={onBack} type="button">
          ← {t('article.editor.back')}
        </button>
        <div className="article-editor-header-actions">
          <button
            className="article-editor-btn article-editor-btn--draft"
            onClick={handleSaveDraft}
            disabled={isSaving}
            type="button"
          >
            {t('article.editor.save_draft')}
          </button>
          <button
            className="article-editor-btn article-editor-btn--publish"
            onClick={handlePublish}
            disabled={isSaving || !title.trim()}
            type="button"
          >
            {isSaving ? t('article.editor.saving') : t('article.editor.publish')}
          </button>
        </div>
      </div>

      {/* Title */}
      <input
        className="article-editor-title"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t('article.editor.title_ph')}
        maxLength={100}
      />

      {/* Cover Image */}
      <div style={{ margin: '0 0 16px 0' }}>
        {coverImage ? (
          <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
            <img
              src={coverImage}
              alt={t('article.editor.cover.alt')}
              style={{ width: '100%', maxHeight: 260, objectFit: 'cover', display: 'block' }}
            />
            <button
              type="button"
              onClick={() => { setCoverImage(''); setShowCoverInput(false); setCoverInputValue(''); }}
              style={{
                position: 'absolute', top: 8, right: 8,
                background: 'rgba(0,0,0,0.6)', color: '#fff',
                border: 'none', borderRadius: 4, padding: '4px 10px',
                cursor: 'pointer', fontSize: 13,
              }}
            >
              {t('article.editor.cover.remove')}
            </button>
          </div>
        ) : showCoverInput ? (
          <div style={{
            display: 'flex', gap: 8, alignItems: 'center',
            background: 'var(--s1)', border: '1px solid var(--border)',
            borderRadius: 8, padding: 12,
          }}>
            <input
              type="text"
              value={coverInputValue}
              onChange={(e) => setCoverInputValue(e.target.value)}
              placeholder={t('article.editor.cover.url_ph')}
              style={{
                flex: 1, background: 'var(--s2)', border: '1px solid var(--border)',
                borderRadius: 6, padding: '8px 12px', color: 'var(--text)',
                fontSize: 14, outline: 'none',
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && coverInputValue.trim()) {
                  setCoverImage(coverInputValue.trim());
                  setShowCoverInput(false);
                  setCoverInputValue('');
                }
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (coverInputValue.trim()) {
                  setCoverImage(coverInputValue.trim());
                  setShowCoverInput(false);
                  setCoverInputValue('');
                }
              }}
              style={{
                background: 'var(--accent)', color: '#fff', border: 'none',
                borderRadius: 6, padding: '8px 16px', cursor: 'pointer', fontSize: 13,
              }}
            >
              {t('article.editor.common.confirm')}
            </button>
            <button
              type="button"
              onClick={() => { setShowCoverInput(false); setCoverInputValue(''); }}
              style={{
                background: 'transparent', color: 'var(--muted)', border: '1px solid var(--border)',
                borderRadius: 6, padding: '8px 12px', cursor: 'pointer', fontSize: 13,
              }}
            >
              {t('article.editor.common.cancel')}
            </button>
          </div>
        ) : (
          <div
            onClick={() => setShowCoverInput(true)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: 120, background: 'var(--s1)', border: '1px dashed var(--border)',
              borderRadius: 8, cursor: 'pointer', color: 'var(--muted)', fontSize: 14,
              transition: 'border-color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
          >
            {t('article.editor.cover.add')}
          </div>
        )}
      </div>

      {/* Tags */}
      <div className="article-editor-tags">
        {tags.map((tag) => (
          <span key={tag} className="article-tag">
            {tag}
            <button className="article-tag-remove" onClick={() => handleRemoveTag(tag)} type="button">×</button>
          </span>
        ))}
        <input
          className="article-tag-input"
          type="text"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
          placeholder={t('article.editor.tags_ph')}
        />
      </div>

      {/* Summary */}
      <div style={{ margin: '0 0 16px 0', position: 'relative' }}>
        <textarea
          value={summary}
          onChange={(e) => {
            if (e.target.value.length <= 200) setSummary(e.target.value);
          }}
          placeholder={t('article.editor.summary_ph')}
          maxLength={200}
          rows={3}
          style={{
            width: '100%', background: 'var(--s1)', border: '1px solid var(--border)',
            borderRadius: 8, padding: '12px 14px', color: 'var(--text)',
            fontSize: 14, lineHeight: 1.6, resize: 'vertical',
            outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
          onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
        />
        <span style={{
          position: 'absolute', bottom: 8, right: 12,
          fontSize: 12, color: summary.length >= 200 ? 'var(--red)' : 'var(--muted)',
        }}>
          {summary.length}/200
        </span>
      </div>

      {/* Toolbar */}
      <EditorToolbar
        editor={editor}
        mode={mode}
        onToggleMode={handleToggleMode}
        onSetMode={handleSetMode}
        wordCount={wordCount}
        autoSavedAt={autoSavedAt}
        onImportDocument={handleImportDocument}
        isImporting={isImporting}
      />

      {/* Editor Content */}
      <div className="article-editor-body" ref={editorContainerRef} style={{ position: 'relative' }}>
        {mode === 'wysiwyg' && (
          <>
            <EditorContent editor={editor} />

            {/* Slash Command Menu */}
            {showSlashMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: slashMenuPos.top,
                  left: slashMenuPos.left,
                  zIndex: 200,
                  background: 'var(--s2)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                  padding: 8,
                  minWidth: 200,
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--muted)', padding: '4px 8px 8px', borderBottom: '1px solid var(--border)', marginBottom: 6 }}>
                  {t('article.editor.insert_block')}
                </div>
                <BlockMenu onInsert={handleSlashInsert} compact />
              </div>
            )}

            {/* Web3 Blocks */}
            {web3Blocks.length > 0 && (
              <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={web3Blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                  <div className="article-editor-web3-blocks">
                    {web3Blocks.map((block, index) => renderWeb3Block(block, index))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </>
        )}

        {mode === 'markdown' && (
          <MarkdownSourceView value={markdownContent} onChange={setMarkdownContent} />
        )}

        {mode === 'preview' && (
          <div className="article-editor-preview">
            <div className="article-editor-preview-controls">
              <button
                className={`preview-view-btn ${previewView === 'author' ? 'active' : ''}`}
                onClick={() => setPreviewView('author')}
                type="button"
              >
                {t('article.editor.preview.author')}
              </button>
              <button
                className={`preview-view-btn ${previewView === 'reader' ? 'active' : ''}`}
                onClick={() => setPreviewView('reader')}
                type="button"
              >
                {t('article.editor.preview.reader')}
              </button>
            </div>
            <div className="article-editor-preview-content">
              {title && <h1 className="article-editor-preview-title">{title}</h1>}
              {tags.length > 0 && (
                <div className="article-editor-preview-tags">
                  {tags.map((tag) => (
                    <span key={tag} className="article-preview-tag">{tag}</span>
                  ))}
                </div>
              )}
              <ArticleRenderer blocks={buildPreviewBlocks()} />
            </div>
          </div>
        )}

        {/* Insert Block Menu */}
        {mode === 'wysiwyg' && (
          <div className="article-editor-insert">
            <BlockMenu onInsert={handleInsertBlock} />
          </div>
        )}
      </div>

      {/* Footer info */}
      <div className="article-editor-footer">
        <span className="article-editor-autosave">{t('article.editor.footer.autosave')}</span>
        {web3Blocks.some((b) => b.access === 'paid' || b.type === 'paywall') && (
          <span className="article-editor-premium-badge">{t('article.editor.footer.premium')}</span>
        )}
      </div>
    </div>
  );
};
