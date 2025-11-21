const db = require('../db');

async function all() {
  const [rows] = await db.query('SELECT * FROM Station ORDER BY Station_ID');
  return rows;
}

async function findById(id) {
  const [rows] = await db.query('SELECT * FROM Station WHERE Station_ID = ?', [id]);
  return rows[0];
}

async function create(data) {
  const { Name, Location } = data;
  const [result] = await db.query(
    'INSERT INTO Station (Name, Location) VALUES (?, ?)',
    [Name, Location || null]
  );
  return result.insertId;
}

async function update(id, data) {
  const { Name, Location } = data;
  await db.query('UPDATE Station SET Name = ?, Location = ? WHERE Station_ID = ?', [Name, Location || null, id]);
}

async function remove(id) {
  await db.query('DELETE FROM Station WHERE Station_ID = ?', [id]);
}

module.exports = { all, findById, create, update, remove };
