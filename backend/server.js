const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./database');

const hubsRouter = require('./routes/hubs');
const metricsRouter = require('./routes/metrics');
const predictionsRouter = require('./routes/predictions');
const alertsRouter = require('./routes/alerts');
const bookingsRouter = require('./routes/bookings');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api/hubs', hubsRouter);
app.use('/api/metrics', metricsRouter);
app.use('/api/predictions', predictionsRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/bookings', bookingsRouter);

// ─── Server-Sent Events: Live stream ─────────────────────────────────────────
const ALERT_TYPES = [
  { type: 'overload',  icon: '🔴', msgs: ['Hub Alpha at 94% capacity', 'Hub Delta queue depth: 4,200 trucks', 'Hub Gamma scan rate dropping'] },
  { type: 'warning',  icon: '🟡', msgs: ['Hub Beta load reaching 78%', 'Rerouting suggestion triggered for Hub Echo', 'Seasonal surge predicted: +35%'] },
  { type: 'success',  icon: '🟢', msgs: ['Circuit breaker activated – Hub Alpha stabilized', 'Deadlock risk mitigated on Node 7', 'Throughput restored: 65,000/sec'] },
  { type: 'info',     icon: '🔵', msgs: ['Premium slot booked: Merchant #1042', 'Workforce shift extended at Hub Foxtrot', 'Scan optimization applied: +18% throughput'] },
];

function randomAlert() {
  const cat = ALERT_TYPES[Math.floor(Math.random() * ALERT_TYPES.length)];
  const msg = cat.msgs[Math.floor(Math.random() * cat.msgs.length)];
  return { id: Date.now(), type: cat.type, icon: cat.icon, message: msg, timestamp: new Date().toISOString() };
}

app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const interval = setInterval(() => {
    const alert = randomAlert();
    res.write(`data: ${JSON.stringify(alert)}\n\n`);
  }, 2200);

  req.on('close', () => clearInterval(interval));
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// Fallback to index.html for SPA
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 Cascade Pulse AI backend running on http://localhost:${PORT}`);
    console.log(`   Dashboard → http://localhost:${PORT}\n`);
  });
}).catch(err => {
  console.error('DB init failed:', err);
  process.exit(1);
});

module.exports = app;
