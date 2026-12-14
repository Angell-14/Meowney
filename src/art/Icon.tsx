export function Icon({ name, size, class: cls }: { name: string; size?: number; class?: string }) {
  return (
    <svg class={cls} width={size} height={size} aria-hidden="true">
      <use href={`#ic-${name}`} />
    </svg>
  );
}
