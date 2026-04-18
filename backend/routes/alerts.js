const express = require('express');
const router = express.Router();
const { getDB } = require('../database');

router.get('/', (req, res) => {
  try {
    const alerts = getDB().get('alerts').sortBy('id').reverse().take(50).value();
    res.json({ success: true, data: alerts });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const db = getDB();
    const { hub_id, type, message } = req.body;
    if (!message) return res.status(400).json({ success: false, error: 'message required' });
    const nextId = (db.get('_nextId.alerts').value() || 1);
    db.get('alerts').push({ id: nextId, hub_id: hub_id || null, type: type || 'info', message, timestamp: new Date().toISOString(), resolved: 0 }).write();
    db.set('_nextId.alerts', nextId + 1).write();
    res.json({ success: true, id: nextId });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.patch('/:id/resolve', (req, res) => {
  try {
    const db = getDB();
    db.get('alerts').find({ id: Number(req.params.id) }).assign({ resolved: 1 }).write();
    res.json({ success: true, message: 'Alert resolved' });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
