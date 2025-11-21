const db = require('../db');

async function all() {
  const [rows] = await db.query(`SELECT T.*, P.First_Name AS Passenger_First, P.Last_Name AS Passenger_Last, Tr.Train_Name
    FROM Ticket T
    LEFT JOIN Passenger P ON T.Passenger_ID = P.Passenger_ID
    LEFT JOIN Train Tr ON T.Train_ID = Tr.Train_ID
    ORDER BY Ticket_ID`);
  return rows;
}

async function findById(id) {
  const [rows] = await db.query('SELECT * FROM Ticket WHERE Ticket_ID = ?', [id]);
  return rows[0];
}

async function create(data) {
  const { Date_Time, Fare, Source_Station_ID, Destination_Station_ID, Passenger_ID, Train_ID } = data;
  const [result] = await db.query(
    'INSERT INTO Ticket (Date_Time, Fare, Source_Station_ID, Destination_Station_ID, Passenger_ID, Train_ID) VALUES (?, ?, ?, ?, ?, ?)',
    [Date_Time, Fare || null, Source_Station_ID, Destination_Station_ID, Passenger_ID, Train_ID]
  );
  return result.insertId;
}

async function update(id, data) {
  const { Date_Time, Fare, Source_Station_ID, Destination_Station_ID, Passenger_ID, Train_ID } = data;
  await db.query('UPDATE Ticket SET Date_Time = ?, Fare = ?, Source_Station_ID = ?, Destination_Station_ID = ?, Passenger_ID = ?, Train_ID = ? WHERE Ticket_ID = ?', [Date_Time, Fare || null, Source_Station_ID, Destination_Station_ID, Passenger_ID, Train_ID, id]);
}

async function remove(id) {
  await db.query('DELETE FROM Ticket WHERE Ticket_ID = ?', [id]);
}

module.exports = { all, findById, create, update, remove };
