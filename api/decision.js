module.exports = async function handler(req, res) {
  const BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const CHAT_ID = (process.env.TELEGRAM_CHAT_ID || '').trim();

  const sid = (req.query && req.query.sid) || '';
  const d = (req.query && req.query.d) || '';

  if (!sid || (d !== 'correct' && d !== 'wrong')) {
    res.setHeader('Content-Type', 'text/html');
    return res.status(400).send('<h2 style="font-family:sans-serif;text-align:center;margin-top:40px;">Invalid decision</h2>');
  }

  const decisions = globalThis.__tg_decisions || (globalThis.__tg_decisions = {});
  decisions[sid] = d;

  // Also notify Telegram chat for record
  if (BOT_TOKEN && CHAT_ID) {
    const label = d === 'correct' ? '✅ Correct' : '❌ Wrong';
    try {
      await fetch('https://api.telegram.org/bot' + BOT_TOKEN + '/sendMessage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: '📝 *RESPONSE — ' + label + '*\n\n*SID:* `' + sid + '`',
          parse_mode: 'Markdown'
        })
      });
    } catch (e) { /* ignore */ }
  }

  const bg = d === 'correct' ? '#1a7f5c' : '#c0392b';
  const msg = d === 'correct' ? '✅ Marked Correct' : '❌ Marked Wrong';
  res.setHeader('Content-Type', 'text/html');
  return res.status(200).send(
    '<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + msg + '</title></head>' +
    '<body style="font-family:sans-serif;text-align:center;padding:40px;background:#f0f4f2;">' +
    '<div style="display:inline-block;background:#fff;padding:30px 40px;border-radius:20px;box-shadow:0 10px 30px rgba(0,0,0,0.08);">' +
    '<div style="font-size:48px;">' + (d === 'correct' ? '✅' : '❌') + '</div>' +
    '<h2 style="color:' + bg + ';margin:15px 0 8px;">' + msg + '</h2>' +
    '<p style="color:#555;font-size:14px;">You can close this tab and return to Telegram.</p>' +
    '</div></body></html>'
  );
};
