# SONAR — smart money terminal

Tracks top Polymarket traders and whale-size bets, with a watchlist for copy-trade signals.

## What's real vs sample

| Tab | Status | Source |
|---|---|---|
| Signal feed | **LIVE** when deployed | Polymarket public trades API, filtered to bets ≥ $2K (`api/feed.js`) |
| Polymarket leaders | **LIVE** when deployed | Polymarket public leaderboard API (`api/polymarket.js`) |
| Whale wallets | Sample | Needs a paid on-chain provider — plug in via `api/whales.js` |

Every section shows a badge: green = live data, gold = sample/simulated. Trust the badge, not the vibes.

## Deploy to Vercel (pick one)

**Option A — dashboard (easiest):**
1. Push this folder to a GitHub repo (or zip-import).
2. Go to vercel.com → Add New → Project → import the repo.
3. Framework preset: **Other**. No build command, no env vars needed. Deploy.

**Option B — CLI:**
```bash
npm i -g vercel
cd sonar
vercel          # follow prompts, accept defaults
vercel --prod
```

That's it. Static `index.html` at the root, serverless functions auto-detected in `/api`.

## Going further

- **Whale data:** set a `WHALE_PROVIDER_KEY` environment variable in Vercel project settings and implement `fetchFromProvider()` in `api/whales.js` against whichever wallet-intelligence provider you choose.
- **Signal threshold:** change `MIN_NOTIONAL` in `api/feed.js` to raise/lower what counts as a whale bet.
- **If Polymarket changes their API shape:** the normalizers in both API files try multiple known field names; update the `pick()` key lists if columns come back empty.

## Disclaimer

Not financial advice. Copy-trading is risky: whales exit positions invisibly, past win rates don't predict future results, and memecoin "insiders" are often exit liquidity farmers. Use signals as research input, not instructions.
