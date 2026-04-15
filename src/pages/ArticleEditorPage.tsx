import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ArticleEditor } from '@/components/editor/ArticleEditor'
import { apiClient } from '@/api/client'
import type { ArticleBlock } from '@/types/article'

function FullscreenSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div
        className="size-8 animate-spin rounded-full border-2 border-border border-t-primary"
        aria-hidden
      />
    </div>
  )
}

export default function ArticleEditorPage() {
  const navigate = useNavigate()
  const { id: articleId } = useParams()
  const { t } = useTranslation()

  const [loading, setLoading] = useState(!!articleId)
  const [saving, setSaving] = useState(false)
  const [initialTitle, setInitialTitle] = useState<string | undefined>()
  const [initialBlocks, setInitialBlocks] = useState<ArticleBlock[] | undefined>()
  const [initialTags, setInitialTags] = useState<string[] | undefined>()
  const [initialCoverImage, setInitialCoverImage] = useState<string | undefined>()
  const [initialSummary, setInitialSummary] = useState<string | undefined>()
  const wasPublishedRef = useRef(false)

  useEffect(() => {
    if (!articleId) return

    let cancelled = false
    setLoading(true)

    apiClient
      .getArticle(articleId)
      .then((article) => {
        if (cancelled) return
        setInitialTitle(article.title)
        setInitialBlocks(article.blocks)
        setInitialTags(article.tags)
        setInitialCoverImage(article.cover_image)
        setInitialSummary(article.summary)
        wasPublishedRef.current = article.status === 'published'
      })
      .catch((err) => {
        if (!cancelled) console.error('Failed to load article:', err)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [articleId])

  const handleSave = useCallback(
    async (data: {
      title: string
      blocks: ArticleBlock[]
      tags: string[]
      coverImage: string
      summary: string
      status: 'draft' | 'published'
    }) => {
      if (saving) return
      setSaving(true)

      try {
        const isRepublish = !!articleId && wasPublishedRef.current && data.status === 'published'
        if (isRepublish) {
          const confirmed = window.confirm(t('article.editor.confirm.republish'))
          if (!confirmed) {
            setSaving(false)
            return
          }
        }

        const basePayload = {
          title: data.title,
          blocks: data.blocks,
          tags: data.tags,
          status: data.status,
          cover_image: data.coverImage,
          summary: data.summary,
        }

        const response = articleId
          ? await apiClient.updateArticle(
              articleId,
              isRepublish ? { ...basePayload, published_at: new Date().toISOString() } : basePayload
            )
          : await apiClient.createArticle(basePayload)

        const savedId = response.id || articleId

        localStorage.removeItem('article_draft')

        toast.success(
          data.status === 'published'
            ? t('article.editor.toast.publish_success')
            : t('article.editor.toast.draft_saved')
        )

        navigate(`/articles/${savedId}`, { replace: true })
      } catch (err) {
        console.error('Failed to save article:', err)
        toast.error(t('article.editor.toast.save_failed'))
      } finally {
        setSaving(false)
      }
    },
    [articleId, navigate, saving, t]
  )

  if (loading) {
    return <FullscreenSpinner />
  }

  return (
    <ArticleEditor
      initialTitle={initialTitle}
      initialBlocks={initialBlocks}
      initialTags={initialTags}
      initialCoverImage={initialCoverImage}
      initialSummary={initialSummary}
      onSave={handleSave}
      onBack={() => navigate(-1)}
    />
  )
}
