// Stand-in for vite-plugin-pwa's register module in the single-file preview build (no service worker there).
export function registerSW(_opts?: unknown) { return (_reload?: boolean) => Promise.resolve(); }
