# Backup site

Keeps the portfolio open when the home server is down. A Cloudflare Worker sits in front of
`farrazhadyan.my.id` and `pos-demo.farrazhadyan.my.id`. It asks the home server first and shows a
saved copy only when the server cannot answer. The demo has no copy, so it shows an offline page.

- `snapshot.mjs` saves the public pages, content, pictures, and resume into `build/` (not committed).
- `src/handler.js` decides between the server and the copy.
- `test/` covers that decision.

```bash
npm ci
npm test
npx wrangler login   # once per computer
npm run deploy       # saves a fresh copy, then installs it
```

On the server, `sync.mjs` runs in its own container. It checks the site every
10 minutes and installs a new copy only when something changed. It needs `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`; without the token it only checks. After an hour of failures it sends a
Telegram message.

Check the installed copy without stopping the server:

```bash
curl -sI -H 'X-Test-Backup: 1' https://farrazhadyan.my.id/ | grep -i x-served-by
```

To remove it, run `npx wrangler delete`. Traffic then goes straight to the home server again.
