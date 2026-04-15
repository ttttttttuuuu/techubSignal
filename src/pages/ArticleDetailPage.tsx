import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Navbar } from '@/components/layout/Navbar'
import { ArticleRenderer } from '@/components/renderer/ArticleRenderer'
import { apiClient } from '@/api/client'
import { useAuthUser } from '@/hooks/useAuthUser'
import type { Article } from '@/types/article'

function calcReadingTime(blocks: Article['blocks']): number {
  const total = blocks.reduce((acc, b) => {
    const text = typeof b.content === 'string' ? b.content : JSON.stringify(b.content || '')
    return acc + text.replace(/<[^>]*>/g, '').length
  }, 0)
  return Math.max(1, Math.ceil(total / 300))
}

export default function ArticleDetailPage() {
  const navigate = useNavigate()
  const { id: articleId } = useParams()
  const { t } = useTranslation()
  const { user } = useAuthUser()

  const [article, setArticle] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [unlocking, setUnlocking] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)

  const load = useCallback(() => {
    if (!articleId) return
    setLoading(true)
    setError(null)
    apiClient
      .getArticle(articleId)
      .then(setArticle)
      .catch(() => setError(t('article.detail.load_error')))
      .finally(() => setLoading(false))
  }, [articleId, t])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement
      const total = scrollHeight - clientHeight
      setScrollProgress(total > 0 ? Math.min(100, (scrollTop / total) * 100) : 0)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleUnlock = async () => {
    if (!articleId || unlocking) return
    setUnlocking(true)
    try {
      await apiClient.unlockArticle(articleId)
      load()
    } catch {
      toast.error(t('article.detail.unlock_hint'))
    } finally {
      setUnlocking(false)
    }
  }

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: article?.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        toast.success(t('article.detail.link_copied'))
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url)
        toast.success(t('article.detail.link_copied'))
      } catch {
        toast.error(t('article.detail.share_failed'))
      }
    }
  }

  if (loading) {
    return (
      <div className="adp-state-page min-h-screen bg-background">
        <div className="adp-spinner border-t-primary" />
      </div>
    )
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="adp-state-page mx-auto max-w-lg px-4 py-24">
          <p className="text-muted-foreground">{error || t('article.detail.not_found')}</p>
          <button type="button" className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white" onClick={() => navigate(-1)}>
            {t('common.back')}
          </button>
        </div>
      </div>
    )
  }

  const hasLockedBlocks = article.blocks.some((b) => b.locked)
  const isAuthor = !!(user && article.author?.id && user.id === article.author.id)
  const isUnlocked = isAuthor || !article.is_premium || !hasLockedBlocks
  const readingTime = calcReadingTime(article.blocks)
  const publishDate = new Date(article.published_at || article.created_at).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="adp-page min-h-screen bg-background">
      <Navbar />
      <div className="adp-progress" style={{ width: `${scrollProgress}%` }} />

      {article.cover_image && (
        <div className="adp-hero">
          <img src={article.cover_image} alt="" loading="eager" />
          <div className="adp-hero-overlay" />
        </div>
      )}

      <div className="adp-layout article-editor-theme">
        <div className="adp-container">
          <button className="adp-back" onClick={() => navigate(-1)} type="button">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14">
              <path d="M10 3L5 8l5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t('common.back')}
          </button>

          <h1 className="adp-title">{article.title}</h1>

          {article.summary && <p className="adp-summary">{article.summary}</p>}

          <div className="adp-meta">
            <div className="adp-author">
              <div className="adp-avatar">
                {article.author.avatar ? (
                  <img src={article.author.avatar} alt="" loading="lazy" />
                ) : (
                  <span>{article.author.username?.[0] ?? '?'}</span>
                )}
              </div>
              <div>
                <div className="adp-author-name">{article.author.username}</div>
                <div className="adp-meta-row">
                  <span>{publishDate}</span>
                  <span className="adp-meta-dot" />
                  <span>{t('article.detail.reading_time', { n: readingTime })}</span>
                  <span className="adp-meta-dot" />
                  <span>{t('article.detail.views', { n: article.views.toLocaleString() })}</span>
                </div>
              </div>
            </div>
            <div className="adp-actions">
              <span className="adp-stat">{article.likes}</span>
              <span className="adp-stat">{article.comments}</span>
              <button className="adp-share-btn" onClick={() => void handleShare()} type="button">
                {t('common.share')}
              </button>
            </div>
          </div>

          {article.tags.length > 0 && (
            <div className="adp-tags">
              {article.tags.map((tag) => (
                <span key={tag} className="adp-tag">
                  # {tag}
                </span>
              ))}
            </div>
          )}

          {article.is_premium && hasLockedBlocks && (
            <div className="adp-premium-banner">
              <div>
                <div style={{ fontWeight: 600, marginBottom: 2 }}>{t('article.detail.premium_title')}</div>
                <div style={{ opacity: 0.75, fontSize: 13 }}>{t('article.detail.premium_desc')}</div>
              </div>
            </div>
          )}

          <div className="adp-content">
            <ArticleRenderer blocks={article.blocks} onUnlock={handleUnlock} isUnlocked={isUnlocked} />
          </div>
        </div>
      </div>

      <div className="adp-sticky-bar">
        <button className="adp-sticky-btn" type="button">
          {article.likes}
        </button>
        <div className="adp-sticky-divider" />
        <button className="adp-sticky-btn" type="button">
          {article.comments}
        </button>
        <div className="adp-sticky-divider" />
        <button className="adp-sticky-btn adp-sticky-btn--share" onClick={() => void handleShare()} type="button">
          {t('common.share')}
        </button>
      </div>
    </div>
  )
}
