// /api/polymarket — proxies Polymarket's public Data API server-side (no CORS, no key).
// Returns: { source: "live" | "error", window, rows: [{name, handle, wallet, profit, vol, win}] }

const pick = (o, keys) => {
  for (const k of keys) if (o && o[k] != null) return o[k];
  return undefined;
};
const shortAddr = (a) =>
  a && a.length > 12 ? a.slice(0, 6) + "…" + a.slice(-4) : a;

export default async function handler(req, res) {
  const window = String(req.query.window || "30d"); // 1d | 7d | 30d | all
  const timePeriod =
    { "1d": "DAY", "7d": "WEEK", "30d": "MONTH", all: "ALL" }[window] || "MONTH";

  // Polymarket Data API v1 leaderboard (current). Older variant kept as fallback.
  const urls = [
    `https://data-api.polymarket.com/v1/leaderboard?category=OVERALL&timePeriod=${timePeriod}&orderBy=PNL&limit=20`,
    `https://data-api.polymarket.com/leaderboard?window=${window}&orderBy=profit&limit=20`,
  ];

  for (const url of urls) {
    try {
      const r = await fetch(url, { headers: { accept: "application/json" } });
      if (!r.ok) continue;
      const data = await r.json();
      const raw = Array.isArray(data)
        ? data
        : data.leaderboard || data.data || data.users || [];
      if (!raw.length) continue;

      const rows = raw
        .map((u) => {
          const wins = pick(u, ["win", "wins", "winningTrades"]);
          const tot = pick(u, ["trades", "totalTrades", "count"]);
          let win = pick(u, ["winRate", "win_rate"]);
          if (win == null && wins != null && tot) win = wins / tot;
          if (win != null && win > 1) win = win / 100;
          const wallet =
            pick(u, ["proxyWallet", "wallet", "address", "user"]) || null;
          return {
            name:
              pick(u, ["name", "username", "userName", "displayName", "pseudonym"]) ||
              shortAddr(wallet) ||
              "anon",
            handle: pick(u, ["username", "userName", "handle"]) || null,
            wallet,
            profit: Number(pick(u, ["profit", "pnl", "realizedPnl", "amount"]) || 0),
            vol: Number(pick(u, ["volume", "vol", "totalVolume"]) || 0),
            win: win != null ? Number(win) : null,
          };
        })
        .filter((x) => x.profit || x.vol)
        .sort((a, b) => b.profit - a.profit);

      if (rows.length) {
        res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
        return res.status(200).json({ source: "live", window, rows });
      }
    } catch (e) {
      // try next endpoint
    }
  }

  return res
    .status(502)
    .json({ source: "error", window, rows: [], note: "Polymarket API unreachable or shape changed" });
}
