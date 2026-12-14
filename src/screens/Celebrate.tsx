import { useStore } from '../app/store';
import { Icon } from '../art/Icon';
import { formatINR } from '../money';
import type { Summary } from '../budget/engine';

const MILESTONE: Record<number, string> = { 3: '3 days in a row!', 7: 'A whole week on budget!', 14: 'Two weeks strong!', 30: 'A whole month on budget!' };
const CONFETTI = ['#FFC93C', '#FF8FA3', '#9B83FF', '#22A861', '#3B7BFF', '#FF8A3D'];

/** Full-screen "Purr-fect day!" shown once, the first time you open the app after a day under budget. */
export function Celebrate({ s, onDone }: { s: Summary; onDone: () => void }) {
  const y = s.yesterday!;
  const title = MILESTONE[s.streak] ?? 'Purr-fect day!';
  const Tile = ({ head, color, value, icon }: { head: string; color: string; value: string; icon: string }) => (
    <div class="ctile" style={{ borderColor: color, background: color }}>
      <div class="ch">{head}</div>
      <div class="cv"><Icon name={icon} /><b class="n" style={{ color }}>{value}</b></div>
    </div>
  );
  return (
    <div class="celebrate" role="dialog" aria-modal="true" aria-labelledby="cel-title">
      <div class="confetti" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, background: CONFETTI[i % CONFETTI.length], animationDelay: `${(i % 6) * 0.25}s`, animationDuration: `${2.6 + (i % 4) * 0.4}s` }} />
        ))}
      </div>
      <svg class="cel-cat" width="230" height="256" viewBox="0 -8 160 178" role="img" aria-label="Patchy is celebrating"><use href="#cat-party" width="160" height="178" /></svg>
      <h1 id="cel-title">{title}</h1>
      <p>You stayed under budget yesterday. Patchy is proud of you.</p>
      <div class="ctiles">
        <Tile head="SAVED" color="#22A861" value={formatINR(Math.max(0, y.allowance - y.spent), { rupees: true })} icon="savings" />
        <Tile head="STREAK" color="#FF8A00" value={`${s.streak} ${s.streak === 1 ? 'day' : 'days'}`} icon="flame" />
        <Tile head="TODAY" color="#3B7BFF" value={formatINR(s.allowance, { rupees: true })} icon="wallet" />
      </div>
      <button class="btn" onClick={onDone}>Continue</button>
    </div>
  );
}

/** Show it the first time the app opens after a good day you logged something on. */
export function shouldCelebrate(s: Summary | null, celebratedFor: string | null): boolean {
  return !!s?.yesterday && s.yesterday.good && s.yesterday.logged && celebratedFor !== s.yesterday.date;
}

export function CelebrateHost({ s }: { s: Summary }) {
  const store = useStore();
  if (!shouldCelebrate(s, store.data.value.settings.celebratedFor)) return null;
  return <Celebrate s={s} onDone={() => { void store.saveSettings({ celebratedFor: s.yesterday!.date }); }} />;
}
