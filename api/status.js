module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const sid = (req.query && req.query.sid) || '';
  if (!sid) return res.status(400).json({ ok: false, error: 'Missing sid' });

  const decisions = globalThis.__tg_decisions || (globalThis.__tg_decisions = {});
  if (decisions[sid]) {
    return res.status(200).json({ ok: true, status: decisions[sid] });
  }

  // Fallback: check durable store via Telegram getUpdates? Not reliable.
  // Return pending so the browser keeps polling.
  return res.status(200).json({ ok: true, status: 'pending' });
};
