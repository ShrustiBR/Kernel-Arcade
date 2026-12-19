// Netlify Function: runs the same grading API as server.js (/api/session, /api/submit, /api/leaderboard).
const { Readable } = require('node:stream');
const { handler: app } = require('../../server.js');

exports.handler = async event => {
  const raw = event.body ? (event.isBase64Encoded ? Buffer.from(event.body, 'base64') : Buffer.from(event.body)) : Buffer.alloc(0);
  const req = Readable.from(raw.length ? [raw] : []);
  req.method = event.httpMethod;
  req.headers = event.headers || {};
  req.url = String(event.path || '/api').replace(/^\/\.netlify\/functions\/api/, '/api') || '/api';
  return new Promise(resolve => {
    const res = {
      writeHead(status, headers) { this.status = status; this.headers = headers; },
      setHeader() {},
      end(data) { resolve({ statusCode: this.status || 200, headers: this.headers || {}, body: data ? String(data) : '' }); }
    };
    app(req, res).catch(e => resolve({ statusCode: 500, body: JSON.stringify({ error: e.message }) }));
  });
};
