const express = require('express');
const router = express.Router();
const { getDB } = require('../database');

// GET all hubs (with live simulated fluctuation)
router.get('/', (req, res) => {
  try {
    const db = getDB();
    const hubs = db.get('hubs').value();
    const live = hubs.map(h => ({
      ...h,
      current_load: Math.min(99, Math.max(10, h.current_load + Math.floor(Math.random() * 5 - 2))),
      scan_rate:    Math.max(1000, h.scan_rate + Math.floor(Math.random() * 200 - 100)),
      queue_depth:  Math.max(0, h.queue_depth + Math.floor(Math.random() * 100 - 50)),
    }));
    res.json({ success: true, data: live });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single hub
router.get('/:id', (req, res) => {
  try {
    const db = getDB();
    const hub = db.get('hubs').find({ id: req.params.id }).value();
    if (!hub) return res.status(404).json({ success: false, error: 'Hub not found' });
    res.json({ success: true, data: hub });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST action on hub
router.post('/:id/action', (req, res) => {
  try {
    const db = getDB();
    const { action } = req.body;
    const hub = db.get('hubs').find({ id: req.params.id }).value();
    if (!hub) return res.status(404).json({ success: false, error: 'Hub not found' });

    let update = {};
    let message = '';

    switch (action) {
      case 'circuit_breaker':
        update = { current_load: Math.max(50, hub.current_load - 25), status: 'normal' };
        message = `Circuit breaker activated on ${hub.name} – load reduced by 25%`;
        break;
      case 'reroute':
        update = { current_load: Math.max(40, hub.current_load - 20), queue_depth: Math.max(0, hub.queue_depth - 800) };
        message = `Smart rerouting applied to ${hub.name} – 800 trucks redirected`;
        break;
      case 'queue_control':
        update = { queue_depth: Math.max(0, hub.queue_depth - 500) };
        message = `Queue control activated – 500 incoming trucks delayed for ${hub.name}`;
        break;
      case 'workforce':
        update = { scan_rate: hub.scan_rate + 1200 };
        message = `Shift extended at ${hub.name} – scan rate +1,200/sec`;
        break;
      case 'scan_optimize':
        update = { scan_rate: hub.scan_rate + 800, current_load: Math.max(30, hub.current_load - 10) };
        message = `Scan optimization applied to ${hub.name} – throughput +800/sec`;
        break;
      default:
        return res.status(400).json({ success: false, error: 'Unknown action' });
    }

    // Recalculate status
    const newLoad = update.current_load !== undefined ? update.current_load : hub.current_load;
    update.status = newLoad >= 85 ? 'critical' : newLoad >= 70 ? 'warning' : 'normal';

    db.get('hubs').find({ id: req.params.id }).assign(update).write();

    // Log alert
    const nextId = db.get('_nextId.alerts').value() || 100;
    db.get('alerts').push({ id: nextId, hub_id: req.params.id, type: 'success', message, timestamp: new Date().toISOString(), resolved: 0 }).write();
    db.set('_nextId.alerts', nextId + 1).write();

    res.json({ success: true, message, updatedHub: db.get('hubs').find({ id: req.params.id }).value() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET combined throughput 
router.get('/stats/throughput', (req, res) => {
  try {
    const db = getDB();
    const hubs = db.get('hubs').value();
    const total = hubs.reduce((s, h) => s + h.scan_rate, 0);
    res.json({ success: true, data: { total_throughput: total, hubs: hubs.map(h => ({ id: h.id, name: h.name, scan_rate: h.scan_rate })) } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
