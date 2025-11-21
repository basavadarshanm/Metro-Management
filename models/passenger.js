const db = require('../db');

async function all() {
  const [rows] = await db.query('SELECT * FROM Passenger ORDER BY Passenger_ID');
  return rows;
}

async function findById(id) {
  const [rows] = await db.query('SELECT * FROM Passenger WHERE Passenger_ID = ?', [id]);
  return rows[0];
}

async function create(data) {
  const { First_Name, Last_Name, Age } = data;
  const [result] = await db.query(
    'INSERT INTO Passenger (First_Name, Last_Name, Age) VALUES (?, ?, ?)',
    [First_Name, Last_Name, Age || null]
  );
  return result.insertId;
}

async function update(id, data) {
  const { First_Name, Last_Name, Age } = data;
  await db.query(
    'UPDATE Passenger SET First_Name = ?, Last_Name = ?, Age = ? WHERE Passenger_ID = ?',
    [First_Name, Last_Name || null, Age || null, id]
  );
}

async function remove(id) {
  await db.query('DELETE FROM Passenger WHERE Passenger_ID = ?', [id]);
}

async function findByMobile(mobile) {
  const [rows] = await db.query(
    'SELECT p.* FROM Passenger p JOIN Passenger_Mobile m ON p.Passenger_ID = m.Passenger_ID WHERE m.Mobile_No = ?',
    [mobile]
  );
  return rows[0];
}

async function addMobile(passengerId, mobile) {
  await db.query('INSERT IGNORE INTO Passenger_Mobile (Passenger_ID, Mobile_No) VALUES (?, ?)', [passengerId, mobile]);
}
module.exports = { all, findById, create, update, remove, findByMobile, addMobile };
