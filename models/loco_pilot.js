const db = require('../db');

async function all() {
  const [rows] = await db.query('SELECT * FROM Loco_Pilot ORDER BY Loco_Pilot_ID');
  return rows;
}

async function findById(id) {
  const [rows] = await db.query('SELECT * FROM Loco_Pilot WHERE Loco_Pilot_ID = ?', [id]);
  return rows[0];
}

async function create(data) {
  const { Name, Role, Age } = data;
  const [result] = await db.query('INSERT INTO Loco_Pilot (Name, Role, Age) VALUES (?, ?, ?)', [Name, Role || null, Age || null]);
  return result.insertId;
}

async function update(id, data) {
  const { Name, Role, Age } = data;
  await db.query('UPDATE Loco_Pilot SET Name = ?, Role = ?, Age = ? WHERE Loco_Pilot_ID = ?', [Name, Role || null, Age || null, id]);
}

async function remove(id) {
  await db.query('DELETE FROM Loco_Pilot WHERE Loco_Pilot_ID = ?', [id]);
}

module.exports = { all, findById, create, update, remove };
