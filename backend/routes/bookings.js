const express = require('express');
const router = express.Router();
const { getDB } = require('../database');

const PREMIUM_PRICE  = 2499;
const STANDARD_PRICE = 799;

router.get('/', (req, res) => {
  try {
    const bookings = getDB().get('bookings').sortBy('id').reverse().value();
    res.json({ success: true, data: bookings });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.post('/', (req, res) => {
  try {
    const db = getDB();
    const { merchant_name, merchant_id, shipment_id, slot_type = 'standard', hub_id, delivery_date, is_high_risk = false } = req.body;
    if (!merchant_name || !shipment_id) return res.status(400).json({ success: false, error: 'merchant_name and shipment_id required' });

    const price = slot_type === 'premium' ? PREMIUM_PRICE : STANDARD_PRICE;
    const ai_recommended = (is_high_risk && slot_type !== 'premium') ? 1 : 0;
    const effective_slot  = ai_recommended ? 'premium_recommended' : slot_type;
    const effective_price = ai_recommended ? PREMIUM_PRICE : price;

    const nextId = (db.get('_nextId.bookings').value() || 1);
    db.get('bookings').push({
      id: nextId, merchant_id: merchant_id || `M-${Date.now()}`,
      merchant_name, shipment_id, slot_type: effective_slot, price: effective_price,
      hub_id: hub_id || 'HUB-C', delivery_date: delivery_date || '2026-11-12',
      status: 'confirmed', ai_recommended, created_at: new Date().toISOString(),
    }).write();
    db.set('_nextId.bookings', nextId + 1).write();

    // Log alert
    const alertId = db.get('_nextId.alerts').value() || 200;
    db.get('alerts').push({ id: alertId, hub_id: hub_id || null, type: 'info',
      message: `Premium slot booked by ${merchant_name} for ${shipment_id} – ₹${effective_price.toLocaleString()}`,
      timestamp: new Date().toISOString(), resolved: 0 }).write();
    db.set('_nextId.alerts', alertId + 1).write();

    res.json({
      success: true, booking_id: nextId, slot_type: effective_slot, price: effective_price,
      ai_recommended: !!ai_recommended,
      message: ai_recommended
        ? `⚡ AI detected high risk – upgraded to Premium slot for guaranteed delivery`
        : `✅ ${slot_type === 'premium' ? 'Premium' : 'Standard'} slot confirmed`,
    });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/pricing', (_req, res) => {
  res.json({ success: true, data: {
    standard: { price: STANDARD_PRICE, features: ['Best-effort delivery', '48–72 hr window', 'Basic tracking'] },
    premium:  { price: PREMIUM_PRICE,  features: ['Guaranteed slot', '24-hr priority window', 'Real-time AI tracking', 'AI rerouting protection', 'Crisis immunity'] },
  }});
});

module.exports = router;
