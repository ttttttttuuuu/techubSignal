import { useCallback, useEffect, useState } from 'react';
import DomeGallery from '@/components/meme/DomeGallery';
import { AppBootLoading } from '@/components/layout/AppBootLoading';
import Shuffle from '@/components/effects/Shuffle';
import { Navbar } from '@/components/layout/Navbar';
import { useTranslation } from 'react-i18next';

export default function MemePage() {
  const { t } = useTranslation();
  const [memeGalleryReady, setMemeGalleryReady] = useState(false);
  const [bootOverlayActive, setBootOverlayActive] = useState(true);

  const onMemeGalleryInitialLoad = useCallback(() => {
    setMemeGalleryReady(true);
  }, []);

  useEffect(() => {
    if (!memeGalleryReady) return;
    const id = window.setTimeout(() => setBootOverlayActive(false), 560);
    return () => window.clearTimeout(id);
  }, [memeGalleryReady]);

  return (
    <div className="h-screen bg-background flex flex-col font-body selection:bg-primary/20">
      <Navbar />
      
      <main className="flex-1 relative w-full overflow-visible">
        {/* Page Header：Shuffle 需可接收指针事件，外层保持穿透 */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 text-center w-[min(100%,32rem)] pointer-events-none">
          <div className="pointer-events-auto">
            <h1 className="mb-3 flex flex-wrap items-baseline justify-center gap-0 text-center font-display text-4xl font-bold tracking-tighter drop-shadow-2xl md:text-5xl lg:text-6xl">
              <Shuffle
                text={t('nav.meme_signals_title_prefix')}
                tag="span"
                className="text-foreground"
                shuffleDirection="right"
                duration={0.38}
                stagger={0.028}
                triggerOnce
                playImmediately
                respectReducedMotion
                triggerOnHover={false}
                textAlign="center"
              />
              <Shuffle
                text={t('nav.meme_signals_title_suffix')}
                tag="span"
                className="text-primary"
                shuffleDirection="right"
                duration={0.38}
                stagger={0.028}
                triggerOnce
                playImmediately
                respectReducedMotion
                triggerOnHover={false}
                textAlign="center"
              />
            </h1>
            <Shuffle
              text={t('nav.meme_page_subtitle')}
              tag="p"
              className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-xs md:text-sm"
              shuffleDirection="left"
              duration={0.3}
              stagger={0.02}
              triggerOnce
              playImmediately
              respectReducedMotion
              triggerOnHover={false}
              textAlign="center"
            />
          </div>
        </div>

        {/* Dome Gallery：首屏用启动层遮盖至首批图块就绪 */}
        <div className="relative h-full w-full min-h-0" aria-busy={!memeGalleryReady}>
          <div
            className={`h-full w-full transition-opacity duration-500 ease-out motion-reduce:transition-none ${
              memeGalleryReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <DomeGallery
              fit={0.5}
              minRadius={520}
              maxVerticalRotationDeg={0}
              segments={34}
              dragDampening={2}
              grayscale={false}
              openedImageWidth="380px"
              openedImageHeight="min(72dvh, 520px)"
              imageBorderRadius="16px"
              openedImageBorderRadius="20px"
              onInitialLoadComplete={onMemeGalleryInitialLoad}
            />
          </div>
          {bootOverlayActive ? (
            <AppBootLoading
              position="absolute"
              active={!memeGalleryReady}
              title={t('nav.meme_signals')}
              subtitle={t('nav.meme_gallery_boot')}
            />
          ) : null}
        </div>

        {/* Bottom Info Overlay */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-6 pointer-events-none">
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Total Active</span>
            <span className="text-xl font-display font-bold text-foreground">1,284</span>
          </div>
          <div className="w-px h-8 bg-neutral-200" />
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Smart Buy (24h)</span>
            <span className="text-xl font-display font-bold text-green-500">$4.2M</span>
          </div>
        </div>
      </main>
    </div>
  );
}
