import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AnimatedTabPanel } from '@/components/ui/AnimatedTabPanel'
import { useTabSlideDirection } from '@/hooks/useTabSlideDirection'
import { cn } from '@/lib/utils'
import type { CommunityPostType } from '@/types/community'

const TYPES: CommunityPostType[] = ['discussion', 'alpha', 'signal', 'analysis', 'news']

export function CreatorComposeCard({
  onPost,
  onWriteArticle,
  loading,
}: {
  onPost: (content: string, type: string, isPremium: boolean) => void
  onWriteArticle?: () => void
  loading?: boolean
}) {
  const { t } = useTranslation()
  const [content, setContent] = useState('')
  const [postType, setPostType] = useState<CommunityPostType>('discussion')
  const [isPremium, setIsPremium] = useState(false)
  const max = 500
  const composeSlideDir = useTabSlideDirection(postType, TYPES)

  const submit = () => {
    const text = content.trim()
    if (!text || loading) return
    onPost(text, postType, isPremium)
    setContent('')
    setIsPremium(false)
  }

  return (
    <div className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
      <Tabs value={postType} onValueChange={(v) => setPostType(v as CommunityPostType)}>
        <TabsList className="mb-3 flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl bg-muted/60 p-1">
          {TYPES.map((tp) => (
            <TabsTrigger
              key={tp}
              value={tp}
              className="rounded-lg px-3 py-2 text-xs font-ui data-[state=active]:shadow-sm sm:text-sm"
            >
              {t(`creator.dash.compose.type.${tp}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        <AnimatedTabPanel tabKey={postType} direction={composeSlideDir} className="min-w-0">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value.slice(0, max))}
            placeholder={t('creator.dash.compose.placeholder')}
            rows={4}
            className={cn(
              'mb-3 w-full resize-y rounded-xl border border-input bg-background px-4 py-3 text-base outline-none ring-offset-background',
              'placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/30',
            )}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Checkbox
                id="creator-premium"
                checked={isPremium}
                onCheckedChange={(c) => setIsPremium(c === true)}
                className="rounded-md"
              />
              <Label htmlFor="creator-premium" className="cursor-pointer text-sm text-muted-foreground">
                {t('creator.dash.compose.premium')}
              </Label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {content.length}/{max}
              </span>
              {onWriteArticle ? (
                <Button type="button" variant="outline" className="rounded-xl" onClick={onWriteArticle}>
                  {t('creator.dash.compose.write_article')}
                </Button>
              ) : null}
              <Button
                type="button"
                className="min-h-[48px] rounded-xl font-ui"
                disabled={!content.trim() || loading}
                onClick={submit}
              >
                {loading ? t('creator.dash.compose.posting') : t('creator.dash.compose.post')}
              </Button>
            </div>
          </div>
        </AnimatedTabPanel>
      </Tabs>
    </div>
  )
}
