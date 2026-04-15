import type { KolTrack } from '@/types/kol'
import { cn } from '@/lib/utils'

interface KolTrackBarProps {
  tracks: KolTrack[]
  activeTrack: string
  onTrackChange: (id: string) => void
}

export function KolTrackBar({ tracks, activeTrack, onTrackChange }: KolTrackBarProps) {
  return (
    <div
      className={cn(
        'flex gap-2 overflow-x-auto pb-1',
        '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
      )}
    >
      {tracks.map((track) => {
        const active = track.id === activeTrack
        return (
          <button
            key={track.id}
            type="button"
            onClick={() => onTrackChange(track.id)}
            className={cn(
              'shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors',
              active
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-transparent text-foreground hover:border-primary/50',
            )}
          >
            {track.label}
          </button>
        )
      })}
    </div>
  )
}
