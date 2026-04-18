const express = require('express');
const router = express.Router();
const { getDB } = require('../database');

router.get('/', (req, res) => {
  try {
    const m = getDB().get('metrics').nth(0).value();
    res.json({ success: true, data: m });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/progress', (req, res) => {
  try {
    const m = getDB().get('metrics').nth(0).value();
    const progress = {
      detection:  { label:'Detection Time',    before:m.detection_time_before, after:m.detection_time_after, unit:'min', target:2,     pct:Math.min(100,Math.round(((m.detection_time_before-m.detection_time_after)/(m.detection_time_before-2))*100)), direction:'lower_is_better' },
      shipments:  { label:'Shipments Affected',before:m.shipments_affected_before, after:m.shipments_affected_after, unit:'',  target:5000,  pct:Math.min(100,Math.round(((m.shipments_affected_before-m.shipments_affected_after)/(m.shipments_affected_before-5000))*100)), direction:'lower_is_better' },
      deadlocks:  { label:'Deadlock Events',   before:m.deadlocks_before,     after:m.deadlocks_after,     unit:'/season',target:0,     pct:Math.min(100,Math.round(((m.deadlocks_before-m.deadlocks_after)/m.deadlocks_before)*100)), direction:'lower_is_better' },
      throughput: { label:'Peak Throughput',   before:m.throughput_before,    after:m.throughput_after,    unit:'/sec',  target:65000, pct:Math.min(100,Math.round(((m.throughput_after-m.throughput_before)/(65000-m.throughput_before))*100)), direction:'higher_is_better' },
    };
    res.json({ success: true, data: progress });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
