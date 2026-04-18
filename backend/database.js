const low  = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs   = require('fs');

const DB_PATH = path.join(__dirname, 'cascade_db.json');
let dbInstance = null;

function getDB() {
  if (!dbInstance) {
    const adapter = new FileSync(DB_PATH);
    dbInstance = low(adapter);
  }
  return dbInstance;
}

function initDB() {
  return new Promise((resolve, reject) => {
    try {
      const db = getDB();

      // Set defaults if not present
      db.defaults({
        hubs: [],
        alerts: [],
        bookings: [],
        metrics: [],
        predictions: [],
        _nextId: { alerts: 1, bookings: 1 },
      }).write();

      // Seed hubs
      if (db.get('hubs').size().value() === 0) {
        db.set('hubs', [
          { id:'HUB-A', name:'Hub Alpha',   location:'New Delhi',   capacity:100, current_load:92, scan_rate:4200,  queue_depth:3800, status:'critical', truck_arrival_rate:320 },
          { id:'HUB-B', name:'Hub Beta',    location:'Mumbai',      capacity:100, current_load:76, scan_rate:5100,  queue_depth:2100, status:'warning',  truck_arrival_rate:280 },
          { id:'HUB-C', name:'Hub Gamma',   location:'Bangalore',   capacity:100, current_load:58, scan_rate:6300,  queue_depth:900,  status:'normal',   truck_arrival_rate:190 },
          { id:'HUB-D', name:'Hub Delta',   location:'Chennai',     capacity:100, current_load:88, scan_rate:3800,  queue_depth:4200, status:'critical', truck_arrival_rate:310 },
          { id:'HUB-E', name:'Hub Echo',    location:'Kolkata',     capacity:100, current_load:65, scan_rate:5700,  queue_depth:1400, status:'normal',   truck_arrival_rate:220 },
          { id:'HUB-F', name:'Hub Foxtrot', location:'Hyderabad',   capacity:100, current_load:44, scan_rate:7100,  queue_depth:600,  status:'normal',   truck_arrival_rate:150 },
        ]).write();
      }

      // Seed metrics
      if (db.get('metrics').size().value() === 0) {
        db.get('metrics').push({
          id: 1,
          detection_time_before: 22, detection_time_after: 1,
          shipments_affected_before: 8000000, shipments_affected_after: 4800,
          deadlocks_before: 14, deadlocks_after: 0,
          throughput_before: 2500, throughput_after: 65000,
        }).write();
      }

      // Seed predictions
      if (db.get('predictions').size().value() === 0) {
        db.set('predictions', [
          { id:1,  month:'January',   year:2026, expected_load_pct:62,  is_high_risk:0, high_risk_dates:'',             surge_pct:5  },
          { id:2,  month:'February',  year:2026, expected_load_pct:58,  is_high_risk:0, high_risk_dates:'',             surge_pct:3  },
          { id:3,  month:'March',     year:2026, expected_load_pct:65,  is_high_risk:0, high_risk_dates:'Mar 8\u201310', surge_pct:8  },
          { id:4,  month:'April',     year:2026, expected_load_pct:70,  is_high_risk:0, high_risk_dates:'Apr 14',       surge_pct:12 },
          { id:5,  month:'May',       year:2026, expected_load_pct:72,  is_high_risk:0, high_risk_dates:'',             surge_pct:10 },
          { id:6,  month:'June',      year:2026, expected_load_pct:68,  is_high_risk:0, high_risk_dates:'',             surge_pct:7  },
          { id:7,  month:'July',      year:2026, expected_load_pct:74,  is_high_risk:0, high_risk_dates:'Jul 4',        surge_pct:13 },
          { id:8,  month:'August',    year:2026, expected_load_pct:78,  is_high_risk:1, high_risk_dates:'Aug 14\u201316', surge_pct:22 },
          { id:9,  month:'September', year:2026, expected_load_pct:81,  is_high_risk:1, high_risk_dates:'Sep 1\u20135',  surge_pct:28 },
          { id:10, month:'October',   year:2026, expected_load_pct:88,  is_high_risk:1, high_risk_dates:'Oct 24\u201326',surge_pct:35 },
          { id:11, month:'November',  year:2026, expected_load_pct:97,  is_high_risk:1, high_risk_dates:'Nov 10\u201315',surge_pct:48 },
          { id:12, month:'December',  year:2026, expected_load_pct:100, is_high_risk:1, high_risk_dates:'Dec 20\u201331',surge_pct:55 },
        ]).write();
      }

      // Seed alerts
      if (db.get('alerts').size().value() === 0) {
        db.set('alerts', [
          { id:1, hub_id:'HUB-A', type:'overload', message:'Hub Alpha reached 92% capacity \u2013 circuit breaker triggered',                 timestamp: new Date().toISOString(), resolved:0 },
          { id:2, hub_id:'HUB-D', type:'overload', message:'Hub Delta queue depth 4,200 \u2013 rerouting initiated',                          timestamp: new Date().toISOString(), resolved:0 },
          { id:3, hub_id:'HUB-B', type:'warning',  message:'Hub Beta load at 76% \u2013 approaching threshold',                               timestamp: new Date().toISOString(), resolved:0 },
          { id:4, hub_id:'HUB-A', type:'success',  message:'Deadlock risk prevented on Hub Alpha\u2013Delta corridor',                        timestamp: new Date().toISOString(), resolved:0 },
          { id:5, hub_id:'HUB-F', type:'info',     message:'Throughput optimized: Hub Foxtrot now at 7,100/sec',                             timestamp: new Date().toISOString(), resolved:0 },
        ]).write();
        db.set('_nextId.alerts', 6).write();
      }

      console.log('\u2705 Database initialized (lowdb JSON)');
      resolve(db);
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { getDB, initDB };
