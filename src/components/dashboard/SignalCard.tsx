import { ClockIcon, EyeIcon, MessageSquareIcon, LinkIcon, SparklesIcon } from 'lucide-animated'
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useTranslation } from "react-i18next"

interface SignalCardProps {
  type: "whale" | "meme" | "news" | "onchain" | "alert";
  time: string;
  source?: string;
  title: string;
  content: string;
  stats?: { views: string; comments: string };
  tokens?: { name: string; price: string; isUp: boolean }[];
  onchainData?: { addr: string; op: string; amount: string; exch: string; isUp: boolean }[];
}

export function SignalCard({ type, time, source, title, content, stats, tokens, onchainData }: SignalCardProps) {
  const { t } = useTranslation()
  
  const typeStyles = {
    whale: "bg-purple-500/10 text-purple-600 border-purple-500/20",
    meme: "bg-green-500/10 text-green-600 border-green-500/20",
    alert: "bg-red-500/10 text-red-600 border-red-500/20",
    news: "bg-primary/10 text-primary border-primary/20",
    onchain: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  }

  const typeLabels = {
    whale: t('common.whale'),
    meme: t('common.meme'),
    alert: t('common.news'),
    news: t('common.news'),
    onchain: t('common.onchain'),
  }

  return (
    <Card className="transition-all rounded-[24px] overflow-hidden mb-6 group bg-card border-neutral-100 backdrop-blur-md shadow-sm hover:shadow-md hover:border-border-hover">
      <CardContent className="p-6 md:p-8 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Badge className={cn("rounded-xl border px-3 py-1 text-[10px] font-bold uppercase tracking-widest transition-all", typeStyles[type])}>
            {typeLabels[type]}
          </Badge>
          <div className="flex items-center gap-2 text-[10px] text-text-muted font-bold uppercase tracking-wider font-ui">
            <ClockIcon size={14} className="shrink-0" />
            {time} {source && `· ${source}`}
          </div>
        </div>

        {/* Body */}
        <div className="space-y-3">
          <h4 className="font-display font-bold text-xl md:text-2xl leading-[1.2] tracking-tight text-foreground">{title}</h4>
          <p className="text-sm md:text-base text-text-secondary leading-relaxed font-body">{content}</p>
        </div>

        {/* Token Chips */}
        {tokens && (
          <div className="flex flex-wrap gap-2.5 pt-1">
            {tokens.map((token, i) => (
              <div key={i} className="flex items-center gap-2 bg-muted/50 px-4 py-2 rounded-2xl border border-neutral-100 text-xs font-bold font-ui hover:bg-muted transition-colors cursor-pointer shadow-sm hover:border-border-hover">
                <span className="text-foreground">{token.name}</span>
                <span className={token.isUp ? "text-green-600" : "text-red-600"}>{token.price}</span>
              </div>
            ))}
          </div>
        )}

        {/* Onchain Table */}
        {onchainData && (
          <div className="bg-muted/30 rounded-2xl overflow-hidden border border-neutral-100 shadow-inner">
            <div className="overflow-x-auto">
              <table className="w-full text-[12px] font-bold font-ui">
                <thead>
                  <tr className="bg-muted/50 text-text-muted uppercase tracking-[0.15em] border-b border-neutral-100">
                    <th className="px-6 py-3 text-left">地址</th>
                    <th className="px-6 py-3 text-left">操作</th>
                    <th className="px-6 py-3 text-right">金额</th>
                    <th className="px-6 py-3 text-right">交易所</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {onchainData.map((data, i) => (
                    <tr key={i} className="hover:bg-muted/50 transition-colors group/row">
                      <td className="px-6 py-4 font-mono text-primary font-bold">{data.addr}</td>
                      <td className="px-6 py-4 text-text-secondary">{data.op}</td>
                      <td className={cn("px-6 py-4 text-right font-bold tabular-nums", data.isUp ? "text-green-600" : "text-orange-500")}>
                        {data.amount}
                      </td>
                      <td className="px-6 py-4 text-right text-text-muted">{data.exch}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-6 border-t border-neutral-100 mt-2">
          <div className="flex items-center gap-6 text-[13px] text-text-muted font-bold font-ui">
            {stats && (
              <>
                <div className="flex items-center gap-2 hover:text-foreground transition-colors cursor-pointer group/stat">
                  <EyeIcon size={18} className="shrink-0 transition-transform group-hover/stat:scale-110" />{' '}
                  {stats.views}
                </div>
                <div className="flex items-center gap-2 hover:text-foreground transition-colors cursor-pointer group/stat">
                  <MessageSquareIcon size={18} className="shrink-0 transition-transform group-hover/stat:scale-110" />{' '}
                  {stats.comments}
                </div>
              </>
            )}
            <div className="flex items-center gap-2 hover:text-primary transition-colors cursor-pointer group/share active:scale-95 transition-all">
              <LinkIcon size={18} className="shrink-0 transition-transform group-hover/share:rotate-12" />{' '}
              {t('common.share')}
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-11 w-11 text-text-muted hover:text-primary rounded-xl transition-all active:scale-95">
            <SparklesIcon size={20} />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
