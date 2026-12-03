const day = 86_400_000;
const table = `CREATE TABLE IF NOT EXISTS thanks_requests (
  id TEXT PRIMARY KEY, telegram TEXT NOT NULL COLLATE NOCASE, network TEXT NOT NULL,
  tx_hash TEXT, created_at INTEGER NOT NULL
)`;
export const thanksRetention = 30 * day;

export function validateThanks(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(key => !['id','telegram','network','txHash'].includes(key))) return null;
  const {id, network, txHash = null} = input;
  const telegram = typeof input.telegram === 'string' ? input.telegram.replace(/^@/, '') : '';
  if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id) ||
      !/^[a-z][a-z0-9_]{4,31}$/i.test(telegram) || !['BEP20','TRC20'].includes(network)) return null;
  const hashPattern = network === 'BEP20' ? /^0x[a-f0-9]{64}$/i : /^[a-f0-9]{64}$/i;
  if (txHash !== null && (typeof txHash !== 'string' || !hashPattern.test(txHash))) return null;
  return {id:id.toLowerCase(), telegram, network, txHash:txHash?.toLowerCase() ?? null};
}

export async function saveThanks(db, item, now) {
  const {id, telegram, network, txHash} = item;
  const result = await db.batch([
    db.prepare(table),
    db.prepare('DELETE FROM thanks_requests WHERE created_at <= ?').bind(now - thanksRetention),
    db.prepare(`INSERT INTO thanks_requests (id,telegram,network,tx_hash,created_at)
      SELECT ?,?,?,?,? WHERE (SELECT count(*) FROM thanks_requests) < 1000 AND
      (SELECT count(*) FROM thanks_requests WHERE telegram=? AND created_at>?) < 3
      ON CONFLICT(id) DO NOTHING`).bind(id,telegram,network,txHash,now,telegram,now-day),
    db.prepare('SELECT 1 AS accepted FROM thanks_requests WHERE id=? AND telegram=? AND network=? AND tx_hash IS ?').bind(id,telegram,network,txHash),
  ]);
  return result[3].results.length === 1;
}

export async function readThanks(db, now) {
  const [,rows] = await db.batch([db.prepare(table),db.prepare(
    'SELECT id,telegram,network,tx_hash AS txHash,created_at AS createdAt FROM thanks_requests WHERE created_at>? ORDER BY created_at DESC,id LIMIT 1000'
  ).bind(now-thanksRetention)]);
  return {requests:rows.results.map(row=>({...row,createdAt:new Date(row.createdAt).toISOString()}))};
}

export function pruneThanks(db, now) {
  return db.batch([db.prepare(table), db.prepare('DELETE FROM thanks_requests WHERE created_at <= ?').bind(now-thanksRetention)]);
}
