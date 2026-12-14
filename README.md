# Meowney

A cosy money app for iPhone. Patchy the cat shows what you can spend today as a ball of yarn,
your week as a knitted scarf, and your budgets as yarn balls in a basket.

- Your salary is spread over the days until the next payday (the 5th of next month).
- Bills and savings are set aside first; what's left becomes a fair daily and weekly budget.
- Works offline. Your data stays on your phone: no accounts, no tracking, nothing is sent anywhere.

## Install on iPhone

1. Open the app's GitHub Pages link in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open Meowney from the home screen. Back up from Settings now and then: deleting the app deletes its data.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173 (add ?sample for sample data)
npm test           # unit and screen tests
npm run build      # the installable app, in dist/
```

Every push to `main` is tested and deployed to GitHub Pages by `.github/workflows/deploy.yml`.

Built with Preact, Vite and IndexedDB. Design notes are in `docs/` and `design/`.

Made by angel.
