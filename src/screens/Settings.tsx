import { useRef, useState } from 'preact/hooks';
import { useStore } from '../app/store';
import { go } from '../app/router';
import { toast } from '../app/Toast';
import { openAmountSheet } from '../sheets/open';
import { Icon } from '../art/Icon';
import { Patchy } from '../art/Patchy';
import { exportBackup, restoreFromText } from '../db/backup';
import { formatINR } from '../money';
import { diffDays, todayKey } from '../dates';
import './settings.css';

export function Settings() {
  const store = useStore();
  const d = store.data.value;
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);
  // Nag once the app has a week of data and the last backup is missing or over a month old.
  const usedForAWeek = !!d.settings.firstUseDate && diffDays(d.settings.firstUseDate, store.today.value) >= 7;
  const stale = d.entries.length > 0 && usedForAWeek && (!d.settings.lastBackupAt || store.now().getTime() - d.settings.lastBackupAt > 30 * 86400000);

  async function backup() {
    const blob = exportBackup(d);
    const name = `meowney-backup-${todayKey()}.json`;
    const f = new File([blob], name, { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f], title: 'Meowney backup' });
        await store.saveSettings({ lastBackupAt: Date.now() });
        toast('Backup saved');
      } else {
        // No share sheet: download instead. We can't tell if it landed, so don't mark it as backed up.
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast('Backup file downloaded');
      }
    } catch { /* share sheet dismissed */ }
  }
  async function restore(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0];
    (ev.target as HTMLInputElement).value = '';
    if (!f) return;
    if (!confirm('Replace everything in Meowney with this backup?')) return;
    try {
      const res = await restoreFromText(store.db, await f.text());
      if (res.ok) { await store.load(); setMsg(null); toast('Backup restored'); }
      else setMsg(res.reason);
    } catch {
      setMsg("That file couldn't be restored. Your data hasn't been changed.");
    }
  }
  async function reset() {
    if (!confirm('Delete all your Meowney data on this phone?')) return;
    if (!confirm('Really? This cannot be undone. Make a backup first if you might need it.')) return;
    await store.db.clear();
    location.hash = '#/onboarding';
    location.reload();
  }
  const Row = ({ icon, label, sub, onClick }: { icon: string; label: string; sub?: string; onClick: () => void }) => (
    <button class="lrow plain" onClick={onClick}>
      <div class="lic" style={{ background: '#EAF1FF' }}><Icon name={icon} /></div>
      <div><div class="lt">{label}</div>{sub && <div class="ls">{sub}</div>}</div>
      <Icon name="ui-pencil" size={0} />
    </button>
  );
  return (
    <div class="pad settings">
      <div class="title"><h1>Settings</h1></div>
      {stale && <div class="banner">It's been a while since your last backup. Save one to Files or iCloud, just in case.</div>}
      {msg && <div class="banner warn" role="alert">{msg}</div>}
      <div class="card list">
      <Row icon="groceries" label="Categories & budgets" onClick={() => go('budgets')} />
      <Row icon="savings" label="Money check-up" sub="Where you could cut" onClick={() => go('checkup')} />
      <Row icon="wallet" label="Import a bank statement" sub="Excel or CSV, read on this phone" onClick={() => go('import')} />
      <Row icon="savings" label="Savings each month" sub={formatINR(d.settings.savingsPerPeriod, { wholeNoDecimals: true })}
        onClick={() => openAmountSheet({ title: 'Savings each month', initial: d.settings.savingsPerPeriod, onSave: (v) => { void store.saveSettings({ savingsPerPeriod: v }); } })} />
      <Row icon="wallet" label="Back up now" sub={d.settings.lastBackupAt ? `Last backup ${new Date(d.settings.lastBackupAt).toLocaleDateString('en-IN')}` : 'Never backed up'} onClick={backup} />
      <Row icon="ui-cal" label="Restore from a backup" sub="Replaces what's on this phone" onClick={() => file.current?.click()} />
      </div>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={restore} />
      <div class="about">
        <Patchy mood="happy" width={90} height={100} />
        <div><b>About & privacy</b><p>Your data stays on this phone. No accounts, no tracking, nothing sent anywhere. Deleting the app from your home screen deletes its data, so keep a backup.</p></div>
      </div>
      <button class="textbtn danger" onClick={reset}>Reset everything</button>
    </div>
  );
}
