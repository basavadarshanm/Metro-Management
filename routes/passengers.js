const express = require('express');
const router = express.Router();
const Passenger = require('../models/passenger');
const Train = require('../models/train');
const db = require('../db');

// list
router.get('/', async (req, res, next) => {
  try {
    const passengers = await Passenger.all();
    const trains = await Train.all();
    res.render('passengers/index', { passengers, trains, trainResults: null, selectedTrain: null });
  } catch (err) { next(err); }
});

// search passengers by train
router.post('/search', async (req, res, next) => {
  try {
    const { train_id } = req.body;
    const passengers = await Passenger.all();
    const trains = await Train.all();
    
    if (!train_id) {
      return res.render('passengers/index', { passengers, trains, trainResults: null, selectedTrain: null });
    }
    
    // get passengers who traveled on this train with source/destination
    const [trainResults] = await db.query(`
      SELECT DISTINCT p.Passenger_ID, p.First_Name, p.Last_Name, 
             s1.Name AS Source, s2.Name AS Destination,
             t.Date_Time, t.Fare
      FROM Passenger p
      JOIN Ticket t ON p.Passenger_ID = t.Passenger_ID
      JOIN Station s1 ON t.Source_Station_ID = s1.Station_ID
      JOIN Station s2 ON t.Destination_Station_ID = s2.Station_ID
      WHERE t.Train_ID = ?
      ORDER BY t.Date_Time DESC
    `, [train_id]);
    
    const selectedTrain = trains.find(tr => String(tr.Train_ID) === String(train_id));
    res.render('passengers/index', { passengers, trains, trainResults, selectedTrain });
  } catch (err) { next(err); }
});

// new
router.get('/new', (req, res) => {
  res.render('passengers/new', { passenger: {} });
});

// create
router.post('/', async (req, res, next) => {
  try {
    await Passenger.create(req.body);
    res.redirect('/passengers');
  } catch (err) { next(err); }
});

// edit
router.get('/:id/edit', async (req, res, next) => {
  try {
    const passenger = await Passenger.findById(req.params.id);
    if (!passenger) return res.status(404).send('Not found');
    res.render('passengers/edit', { passenger });
  } catch (err) { next(err); }
});

// update
router.post('/:id', async (req, res, next) => {
  try {
    await Passenger.update(req.params.id, req.body);
    res.redirect('/passengers');
  } catch (err) { next(err); }
});

// delete
router.post('/:id/delete', async (req, res, next) => {
  try {
    await Passenger.remove(req.params.id);
    res.redirect('/passengers');
  } catch (err) { next(err); }
});

module.exports = router;
