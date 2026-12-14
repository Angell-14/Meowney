export type PatchyPose = 'happy' | 'worried' | 'sad' | 'party' | 'peek' | 'paws' | 'face';
const LABEL: Record<PatchyPose, string> = {
  happy: 'Patchy is happy', worried: 'Patchy looks a bit worried', sad: 'Patchy is sad', party: 'Patchy is celebrating',
  peek: 'Patchy peeking', paws: '', face: 'Patchy',
};
/** Patchy the cat, drawn from the sprite. In SVG context use <PatchyUse>. */
export function Patchy({ mood, width, height, flip, class: cls }: { mood: PatchyPose; width: number; height: number; flip?: boolean; class?: string }) {
  return (
    <svg class={cls} width={width} height={height} role={LABEL[mood] ? 'img' : undefined} aria-label={LABEL[mood] || undefined} aria-hidden={LABEL[mood] ? undefined : 'true'} style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <use href={`#cat-${mood}`} />
    </svg>
  );
}
export function PatchyUse({ mood, x, y, width, height }: { mood: PatchyPose; x: number; y: number; width: number; height: number }) {
  return <use href={`#cat-${mood}`} x={x} y={y} width={width} height={height} />;
}
