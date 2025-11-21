const db = require('../db');

async function all() {
  const [rows] = await db.query('SELECT * FROM Train ORDER BY Train_ID');
  return rows;
}

async function findById(id) {
  const [rows] = await db.query('SELECT * FROM Train WHERE Train_ID = ?', [id]);
  return rows[0];
}

async function create(data) {
  const { Train_Name, Capacity, Route_ID } = data;
  const [result] = await db.query('INSERT INTO Train (Train_Name, Capacity, Route_ID) VALUES (?, ?, ?)', [Train_Name, Capacity || null, Route_ID || null]);
  return result.insertId;
}

async function update(id, data) {
  const { Train_Name, Capacity, Route_ID } = data;
  await db.query('UPDATE Train SET Train_Name = ?, Capacity = ?, Route_ID = ? WHERE Train_ID = ?', [Train_Name, Capacity || null, Route_ID || null, id]);
}

async function remove(id) {
  await db.query('DELETE FROM Train WHERE Train_ID = ?', [id]);
}

async function getDetailedInfo(id) {
  // Get train basic info with route details
  const [trainRows] = await db.query(`
    SELECT 
      t.Train_ID,
      t.Train_Name,
      t.Capacity,
      t.Route_ID,
      r.Route_Name,
      r.Start_Station_ID,
      r.End_Station_ID,
      s1.Name as Source_Station,
      s1.Location as Source_Location,
      s2.Name as Destination_Station,
      s2.Location as Destination_Location
    FROM Train t
    LEFT JOIN Route r ON t.Route_ID = r.Route_ID
    LEFT JOIN Station s1 ON r.Start_Station_ID = s1.Station_ID
    LEFT JOIN Station s2 ON r.End_Station_ID = s2.Station_ID
    WHERE t.Train_ID = ?
  `, [id]);
  
  if (trainRows.length === 0) return null;
  
  const train = trainRows[0];
  
  // Get all stations on the route
  if (train.Route_ID) {
    const [stationRows] = await db.query(`
      SELECT 
        s.Station_ID,
        s.Name,
        s.Location
      FROM Consists_Of co
      JOIN Station s ON co.Station_ID = s.Station_ID
      WHERE co.Route_ID = ?
      ORDER BY s.Station_ID
    `, [train.Route_ID]);
    train.stations = stationRows;
  } else {
    train.stations = [];
  }
  
  // Get loco pilots operating this train
  const [pilotRows] = await db.query(`
    SELECT 
      lp.Loco_Pilot_ID,
      lp.Name,
      lp.Role,
      lp.Age
    FROM Operates o
    JOIN Loco_Pilot lp ON o.Loco_Pilot_ID = lp.Loco_Pilot_ID
    WHERE o.Train_ID = ?
  `, [id]);
  train.pilots = pilotRows;
  
  // Calculate estimated journey time (assuming 5 min per station)
  train.estimatedDuration = train.stations.length > 0 ? train.stations.length * 5 : 0;
  
  return train;
}

module.exports = { all, findById, create, update, remove, getDetailedInfo };
