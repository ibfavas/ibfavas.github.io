import { usePlaybackVisibility } from '../lib/usePlaybackVisibility';

export function ObservatoryBackdrop() {
  const { ref, visible } = usePlaybackVisibility<HTMLDivElement>();

  return (
    <div ref={ref} className="observatory-backdrop" data-visible={visible} aria-hidden="true">
      <picture>
        <source media="(max-width: 46rem) and (orientation: portrait)" srcSet="/assets/ui/observatory-backdrop-mobile.webp" />
        <img src="/assets/ui/observatory-backdrop.webp" width="1600" height="667" alt="" decoding="async" />
      </picture>
      <div className="observatory-embers">
        {Array.from({ length: 6 }, (_, index) => <span key={index} />)}
      </div>
    </div>
  );
}
