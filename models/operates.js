const db = require('../db');

async function listTrainsForPilot(pilotId) {
  const [rows] = await db.query('SELECT T.* FROM Operates O JOIN Train T ON O.Train_ID = T.Train_ID WHERE O.Loco_Pilot_ID = ? ORDER BY T.Train_ID', [pilotId]);
  return rows;
}

async function add(pilotId, trainId) {
  await db.query('INSERT INTO Operates (Loco_Pilot_ID, Train_ID) VALUES (?, ?)', [pilotId, trainId]);
}

async function remove(pilotId, trainId) {
  await db.query('DELETE FROM Operates WHERE Loco_Pilot_ID = ? AND Train_ID = ?', [pilotId, trainId]);
}

module.exports = { listTrainsForPilot, add, remove };
