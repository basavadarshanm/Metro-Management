const db = require('../db');

async function all() {
  const [rows] = await db.query('SELECT * FROM Route ORDER BY Route_ID');
  return rows;
}

async function findById(id) {
  const [rows] = await db.query('SELECT * FROM Route WHERE Route_ID = ?', [id]);
  return rows[0];
}

async function create(data) {
  const { Route_Name, Start_Station_ID, End_Station_ID } = data;
  const [result] = await db.query(
    'INSERT INTO Route (Route_Name, Start_Station_ID, End_Station_ID) VALUES (?, ?, ?)',
    [Route_Name, Start_Station_ID || null, End_Station_ID || null]
  );
  return result.insertId;
}

async function update(id, data) {
  const { Route_Name, Start_Station_ID, End_Station_ID } = data;
  await db.query('UPDATE Route SET Route_Name = ?, Start_Station_ID = ?, End_Station_ID = ? WHERE Route_ID = ?', [Route_Name, Start_Station_ID || null, End_Station_ID || null, id]);
}

async function remove(id) {
  await db.query('DELETE FROM Route WHERE Route_ID = ?', [id]);
}

module.exports = { all, findById, create, update, remove };
