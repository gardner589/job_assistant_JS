const MAX_ENTRIES = 200;
const entries = [];

function push(level, message, meta = {}) {
  const entry = { ts: new Date().toISOString(), level, message, ...meta };
  entries.push(entry);
  if (entries.length > MAX_ENTRIES) entries.shift();
  const line = meta && Object.keys(meta).length ? `${message} ${JSON.stringify(meta)}` : message;
  (level === 'error' ? console.error : console.log)(`[${level.toUpperCase()}] ${line}`);
}

module.exports = {
  info:    (msg, meta) => push('info', msg, meta),
  error:   (msg, meta) => push('error', msg, meta),
  getLogs: ()          => [...entries].reverse(),
};
