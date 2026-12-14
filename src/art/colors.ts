import type { YarnColor } from '../db/schema';

export type Wool = YarnColor | 'blue' | 'gold' | 'lilac' | 'mint' | 'coral';
/** c = wool, d = dark outline/grooves, l = light strands, pastel = background tint. */
export const YARN: Record<Wool, { c: string; d: string; l: string; pastel: string }> = {
  groceries: { c: '#FF8A3D', d: '#E0691C', l: '#FFC296', pastel: '#FFF1E7' },
  eating: { c: '#F2B705', d: '#C99500', l: '#FFE27A', pastel: '#FFF7DA' },
  transport: { c: '#7B5CF0', d: '#5B3FD0', l: '#B5A5FF', pastel: '#F3EFFF' },
  shopping: { c: '#F0507F', d: '#C93462', l: '#FF9DBA', pastel: '#FFEFF4' },
  fun: { c: '#1C9BD8', d: '#0E7DB3', l: '#86D0F2', pastel: '#EAF6FF' },
  health: { c: '#FF6B81', d: '#D94A60', l: '#FFB0BC', pastel: '#FFEFF2' },
  coffee: { c: '#A0703C', d: '#7E5428', l: '#D9B48A', pastel: '#F6EEE5' },
  gifts: { c: '#E5A800', d: '#B98500', l: '#FFD866', pastel: '#FFF7DA' },
  home: { c: '#33B877', d: '#22935C', l: '#8FDDB4', pastel: '#E9F8F0' },
  grey: { c: '#C9D3E2', d: '#9FAEC4', l: '#E6ECF5', pastel: '#F3F6FA' },
  blue: { c: '#3B7BFF', d: '#2558D6', l: '#8DB4FF', pastel: '#EAF1FF' },
  gold: { c: '#FFC93C', d: '#E0A800', l: '#FFE59A', pastel: '#FFF7DA' },
  lilac: { c: '#9B83FF', d: '#7B5CF0', l: '#C9BBFF', pastel: '#F3EFFF' },
  mint: { c: '#33B877', d: '#22935C', l: '#8FDDB4', pastel: '#E9F8F0' },
  coral: { c: '#FF8A8A', d: '#E05656', l: '#FFC2C2', pastel: '#FFEFEF' },
};
export const KRAFT = '#EAD3AE', KRAFT_D = '#D9BC8E', INK = '#3A2E2A', INK_2 = '#6B5848';
