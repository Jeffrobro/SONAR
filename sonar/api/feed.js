// /api/feed — real "biggest bets" feed from Polymarket's public trades endpoint.
// Filters recent trades to large notional sizes so the feed shows whale-scale moves.
// Returns: { source: "live" | "error", rows: [{ts, who, asset, side, notional}] }

const pick = (o, keys) => {
  for (const k of keys) if (o && o[k] != null) return o[k];
  return undefined;
};
const shortAddr = (a) =>
  a && a.length > 12 ? a.slice(0, 6) + "…" + a.slice(-4) : a;

const MIN_NOTIONAL = 2000; // USD floor for a trade to count as a "signal"

export default async function handler(req, res) {
  try {
    const r = await fetch(
      `https://data-api.polymarket.com/trades?limit=100&filterType=CASH&filterAmount=${MIN_NOTIONAL}`,
      { headers: { accept: "application/json" } }
    );
    if (!r.ok) throw new Error("bad status " + r.status);
    const data = await r.json();
    const raw = Array.isArray(data) ? data : data.trades || data.data || [];

    const rows = raw
      .map((t) => {
        const size = Number(pick(t, ["size", "amount", "shares"]) || 0);
        const price = Number(pick(t, ["price", "avgPrice"]) || 0);
        const notional = Number(pick(t, ["usdcSize", "value", "notional"]) || size * price);
        let ts = Number(pick(t, ["timestamp", "time", "ts", "matchTime"]) || Date.now());
        if (ts < 1e12) ts *= 1000; // seconds → ms
        const title = pick(t, ["title", "question", "market", "slug"]) || "unknown market";
        const outcome = pick(t, ["outcome", "outcomeName"]) || "";
        const sideRaw = String(pick(t, ["side", "type"]) || "BUY").toUpperCase();
        return {
          ts,
          who:
            pick(t, ["pseudonym", "name", "username"]) ||
            shortAddr(pick(t, ["proxyWallet", "wallet", "maker", "taker"])) ||
            "anon",
          asset: outcome ? `"${title}" ${outcome}` : `"${title}"`,
          side: sideRaw.includes("SELL") ? "SELL" : "BUY",
          notional: Math.round(notional),
        };
      })
      .filter((t) => t.notional >= MIN_NOTIONAL)
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 40);

    res.setHeader("Cache-Control", "s-maxage=20, stale-while-revalidate=60");
    return res.status(200).json({ source: "live", minNotional: MIN_NOTIONAL, rows });
  } catch (e) {
    return res
      .status(502)
      .json({ source: "error", rows: [], note: "trades endpoint unreachable or shape changed" });
  }
}
