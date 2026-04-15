import { Languages } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

const ICON_CLASS = "h-[1.125rem] w-[1.125rem] stroke-[1.75]"

type LanguageToggleProps = {
  /** 与导航栏通知、工作区按钮统一时传入相同 className */
  triggerClassName?: string
}

export function LanguageToggle({ triggerClassName }: LanguageToggleProps) {
  const { i18n, t } = useTranslation()

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            !triggerClassName &&
              "h-10 w-10 rounded-full text-muted-foreground transition-all hover:text-primary active:scale-95 active:text-primary",
            triggerClassName,
          )}
          aria-label={t('common.language')}
          aria-haspopup="menu"
        >
          <Languages className={ICON_CLASS} aria-hidden />
          <span className="sr-only">{t('common.language')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => changeLanguage('zh-CN')}>
          简体中文
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => changeLanguage('zh-HK')}>
          繁體中文
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => changeLanguage('en')}>
          English
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
