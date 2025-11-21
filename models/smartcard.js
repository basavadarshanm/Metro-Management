const db = require('../db');

async function all() {
  const [rows] = await db.query('SELECT * FROM Smartcard ORDER BY Card_ID');
  return rows;
}

async function findById(id) {
  const [rows] = await db.query('SELECT * FROM Smartcard WHERE Card_ID = ?', [id]);
  return rows[0];
}

async function findByPassenger(passengerId) {
  const [rows] = await db.query('SELECT * FROM Smartcard WHERE Passenger_ID = ?', [passengerId]);
  return rows;
}

async function create(data) {
  const { Issue_Date, Expiry_Date, Balance, Passenger_ID } = data;
  const [result] = await db.query('INSERT INTO Smartcard (Issue_Date, Expiry_Date, Balance, Passenger_ID) VALUES (?, ?, ?, ?)', [Issue_Date, Expiry_Date, Balance || 0, Passenger_ID]);
  return result.insertId;
}

async function update(id, data) {
  const { Issue_Date, Expiry_Date, Balance, Passenger_ID } = data;
  await db.query('UPDATE Smartcard SET Issue_Date = ?, Expiry_Date = ?, Balance = ?, Passenger_ID = ? WHERE Card_ID = ?', [Issue_Date, Expiry_Date, Balance || 0, Passenger_ID, id]);
}

async function remove(id) {
  await db.query('DELETE FROM Smartcard WHERE Card_ID = ?', [id]);
}

module.exports = { all, findById, findByPassenger, create, update, remove };

async function addBalanceByCardId(cardId, amount) {
  await db.query('UPDATE Smartcard SET Balance = Balance + ? WHERE Card_ID = ?', [amount, cardId]);
}

async function findByCardID(cardId) {
  const [rows] = await db.query('SELECT * FROM Smartcard WHERE Card_ID = ?', [cardId]);
  return rows[0];
}

module.exports = { all, findById, findByPassenger, create, update, remove, addBalanceByCardId, findByCardID };
