import React, { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

interface MarkdownSourceViewProps {
  value: string
  onChange: (value: string) => void
}

export const MarkdownSourceView: React.FC<MarkdownSourceViewProps> = ({ value, onChange }) => {
  const { t } = useTranslation()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [value])

  return (
    <div className="markdown-source-view">
      <div className="markdown-source-header">
        <span className="markdown-source-badge">{t('article.editor.markdown.badge')}</span>
        <span className="markdown-source-hint">{t('article.editor.markdown.hint')}</span>
      </div>
      <textarea
        ref={textareaRef}
        className="markdown-source-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t('article.editor.markdown.placeholder')}
        spellCheck={false}
      />
    </div>
  )
}
