const express = require('express');
const router = express.Router();
const { getDB } = require('../database');

router.get('/', (req, res) => {
  try {
    const preds = getDB().get('predictions').value();
    res.json({ success: true, data: preds });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/high-risk', (req, res) => {
  try {
    const preds = getDB().get('predictions').filter({ is_high_risk: 1 }).value();
    res.json({ success: true, data: preds });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/insights', (_req, res) => {
  res.json({ success: true, data: [
    { icon: '📈', text: 'Next month +35% load expected based on 3-year seasonal patterns' },
    { icon: '🚨', text: 'High risk dates: Nov 10–15 (Diwali festive surge, +48%)' },
    { icon: '📦', text: 'November predicted to hit 100% hub utilization — immediate action needed' },
    { icon: '💡', text: 'Recommend activating 2 additional hubs by October 1st' },
    { icon: '🔄', text: 'Pre-position workforce: +40% shift capacity for Q4 (Oct–Dec)' },
    { icon: '🛡️', text: 'Enable circuit breakers on all critical hubs 7 days before high-risk dates' },
  ]});
});

module.exports = router;
