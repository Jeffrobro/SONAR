// /api/whales — on-chain whale / memecoin-insider wallets.
//
// HONEST STATUS: there is no free public API that labels "insider" wallets.
// This endpoint returns clearly-flagged sample data until you add a provider.
//
// TO GO LIVE: pick a wallet-intelligence / on-chain data provider, put its key
// in a Vercel environment variable named WHALE_PROVIDER_KEY, and implement
// fetchFromProvider() below. The response shape the UI expects is already set.

export default async function handler(req, res) {
  const key = process.env.WHALE_PROVIDER_KEY;

  if (key) {
    try {
      const rows = await fetchFromProvider(key);
      if (rows && rows.length) {
        res.setHeader("Cache-Control", "s-maxage=120, stale-while-revalidate=600");
        return res.status(200).json({ source: "live", rows });
      }
    } catch (e) {
      // fall through to sample
    }
  }

  return res.status(200).json({
    source: "sample",
    rows: [
      { addr: "0x7a25…9f01", label: "memecoin insider (sample)", bal: 14200000, pnl: 2940000, win: 0.68 },
      { addr: "0x3c88…ab40", label: "early $WIF buyer (sample)", bal: 8700000, pnl: 1810000, win: 0.61 },
      { addr: "Hn4P…k29Q", label: "SOL whale (sample)", bal: 6300000, pnl: -420000, win: 0.49 },
      { addr: "0x1f02…77de", label: "smart money (sample)", bal: 5100000, pnl: 990000, win: 0.72 },
      { addr: "0xd9b1…2c0a", label: "serial early ape (sample)", bal: 3300000, pnl: 1240000, win: 0.58 },
      { addr: "Ge7T…xb11", label: "launch sniper (sample)", bal: 2900000, pnl: 670000, win: 0.64 },
    ],
  });
}

// Implement against your chosen provider. Must return:
// [{ addr, label, bal, pnl, win }]
async function fetchFromProvider(apiKey) {
  // Example skeleton:
  // const r = await fetch("https://api.yourprovider.com/v1/smart-money/wallets", {
  //   headers: { Authorization: `Bearer ${apiKey}` },
  // });
  // const data = await r.json();
  // return data.wallets.map(w => ({ addr: w.address, label: w.label, bal: w.balanceUsd, pnl: w.pnl30d, win: w.winRate }));
  return null;
}
