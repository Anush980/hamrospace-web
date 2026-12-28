import http from 'node:http';
import { randomUUID } from 'node:crypto';

/** Minimal local fake payment gateway for web development/testing. Never used in production. */
const PORT = Number(process.env.FAKE_SERVICES_PORT || 9100);
const payments = new Map();

const server = http.createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  let body = {};
  try { body = JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch { body = {}; }

  const send = (status, data) => {
    const json = JSON.stringify(data);
    res.writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(json) });
    res.end(json);
  };

  const path = (req.url || '').split('?')[0].replace(/\/+$/, '');
  if (req.method === 'POST' && path === '/epayment/initiate') {
    const pidx = `local-${randomUUID()}`;
    payments.set(pidx, { amount: body.amount, status: 'Completed' });
    return send(200, {
      pidx,
      payment_url: `http://127.0.0.1:${PORT}/pay/${pidx}`,
      expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      expires_in: 600,
    });
  }
  if (req.method === 'POST' && path === '/epayment/lookup') {
    const pidx = String(body.pidx || '');
    const payment = payments.get(pidx) || { amount: body.amount ?? 0, status: 'Completed' };
    return send(200, {
      pidx,
      total_amount: Number(payment.amount || 0) * 100,
      status: payment.status,
      transaction_id: `txn-${pidx.slice(0, 12)}`,
      fee_amount: 0,
      refunded: false,
    });
  }
  if (req.method === 'GET' && path.startsWith('/pay/')) {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('Fake local payment page. The backend test can verify the payment via the API.');
  }
  return send(404, { message: 'Fake service route not found' });
});

server.listen(PORT, '127.0.0.1', () => console.log(`Fake payment service listening on http://127.0.0.1:${PORT}`));
