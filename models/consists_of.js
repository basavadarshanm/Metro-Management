const db = require('../db');

async function listStationsForRoute(routeId) {
  const [rows] = await db.query('SELECT S.* FROM Consists_Of C JOIN Station S ON C.Station_ID = S.Station_ID WHERE C.Route_ID = ? ORDER BY S.Station_ID', [routeId]);
  return rows;
}

async function add(routeId, stationId) {
  await db.query('INSERT INTO Consists_Of (Route_ID, Station_ID) VALUES (?, ?)', [routeId, stationId]);
}

async function remove(routeId, stationId) {
  await db.query('DELETE FROM Consists_Of WHERE Route_ID = ? AND Station_ID = ?', [routeId, stationId]);
}

module.exports = { listStationsForRoute, add, remove };
