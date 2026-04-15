import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

type TermsOfServiceDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TermsOfServiceDialog({ open, onOpenChange }: TermsOfServiceDialogProps) {
  const { t } = useTranslation()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className={cn(
          'flex max-h-[min(85vh,720px)] max-w-[calc(100%-2rem)] flex-col gap-0 p-0 sm:max-w-lg',
        )}
      >
        <DialogHeader className="shrink-0 border-b border-border px-4 py-3 sm:px-5">
          <DialogTitle className="font-display text-lg tracking-tight">
            {t('auth_page.terms_dialog_title')}
          </DialogTitle>
        </DialogHeader>
        <div
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4 text-sm leading-relaxed text-secondary-foreground sm:px-5 sm:py-5"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <pre className="whitespace-pre-wrap font-body text-[15px] text-foreground/90">
            {t('auth_page.terms_full_text')}
          </pre>
        </div>
      </DialogContent>
    </Dialog>
  )
}
