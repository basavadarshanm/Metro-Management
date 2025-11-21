const express = require('express');
const router = express.Router();
const Ticket = require('../models/ticket');
const Passenger = require('../models/passenger');
const Train = require('../models/train');
const Station = require('../models/station');
const Smartcard = require('../models/smartcard');

// Booking flow: show booking form
router.get('/book', async (req, res, next) => {
  try {
    const passengers = await Passenger.all();
    const trains = await Train.all();
    const stations = await Station.all();
    res.render('tickets/book', { 
      passengers, 
      trains, 
      stations, 
      result: null, 
      error: null,
      isLoggedIn: !!req.session.userId
    });
  } catch (err) { next(err); }
});

// Process booking: create (or find) passenger by mobile, compute fare, create ticket
router.post('/book', async (req, res, next) => {
  try {
    let { mobile, name, start_station, end_station, train_id, date_time } = req.body;
    
    // If user is logged in, use their session data
    if (req.session.userId) {
      mobile = req.session.mobile;
      const passenger = await Passenger.findById(req.session.userId);
      name = `${passenger.First_Name} ${passenger.Last_Name || ''}`.trim();
    }
    
    // Input validation
    if (!mobile || !name || !start_station || !end_station || !train_id) {
      const passengers = await Passenger.all();
      const trains = await Train.all();
      const stations = await Station.all();
      return res.render('tickets/book', { 
        passengers, 
        trains, 
        stations, 
        result: null, 
        error: 'All fields except date/time are required',
        isLoggedIn: !!req.session.userId
      });
    }
    
    // Validate mobile number format
    if (!/^[0-9]{10}$/.test(mobile)) {
      const passengers = await Passenger.all();
      const trains = await Train.all();
      const stations = await Station.all();
      return res.render('tickets/book', { 
        passengers, 
        trains, 
        stations, 
        result: null, 
        error: 'Mobile number must be exactly 10 digits',
        isLoggedIn: !!req.session.userId
      });
    }
    
    // Validate stations are different
    if (start_station === end_station) {
      const passengers = await Passenger.all();
      const trains = await Train.all();
      const stations = await Station.all();
      return res.render('tickets/book', { 
        passengers, 
        trains, 
        stations, 
        result: null, 
        error: 'Start and destination stations must be different',
        isLoggedIn: !!req.session.userId
      });
    }
    
    // find passenger by mobile, or create
    let passenger = null;
    if (req.session.userId) {
      passenger = await Passenger.findById(req.session.userId);
    } else {
      if (mobile) passenger = await Passenger.findByMobile(mobile);
      if (!passenger) {
        const nameParts = (name || '').trim().split(/\s+/);
        const first = nameParts[0] || 'Guest';
        const last = nameParts.slice(1).join(' ') || '';
        const newId = await Passenger.create({ First_Name: first, Last_Name: last, Age: null });
        await Passenger.addMobile(newId, mobile);
        passenger = await Passenger.findById(newId);
      }
    }

    // compute fare: simple calculation based on station index distance
    const stations = await Station.all();
    const idx = id => stations.findIndex(s => String(s.Station_ID) === String(id));
    const i1 = idx(start_station);
    const i2 = idx(end_station);
    const no_of_stations = Math.max(1, Math.abs(i1 - i2) + 1);
    let fare = 0;
    if (no_of_stations <= 3) fare = no_of_stations * 10;
    else fare = no_of_stations * 8;

    // create ticket (we ignore payment step as requested)
    const ticketDateTime = date_time || new Date().toISOString().slice(0,19).replace('T',' ');
    const ticketId = await Ticket.create({ 
      Date_Time: ticketDateTime, 
      Fare: fare, 
      Source_Station_ID: start_station, 
      Destination_Station_ID: end_station, 
      Passenger_ID: passenger.Passenger_ID, 
      Train_ID: train_id 
    });

    res.render('tickets/book', { 
      passengers: [], 
      trains: await Train.all(), 
      stations, 
      result: { ticketId, fare }, 
      error: null,
      isLoggedIn: !!req.session.userId
    });
  } catch (err) { 
    console.error('Booking error:', err);
    const passengers = await Passenger.all();
    const trains = await Train.all();
    const stations = await Station.all();
    res.render('tickets/book', { 
      passengers, 
      trains, 
      stations, 
      result: null, 
      error: 'An error occurred during booking. Please try again.',
      isLoggedIn: !!req.session.userId
    });
  }
});

// History: show form to input mobile and view tickets for that passenger
router.get('/history', async (req, res, next) => {
  try {
    // If user is logged in, show their tickets directly
    if (req.session.userId) {
      const [rows] = await require('../db').query(`
        SELECT 
          t.*,
          s1.Name as Source_Station_Name,
          s2.Name as Destination_Station_Name,
          tr.Train_Name
        FROM Ticket t
        LEFT JOIN Station s1 ON t.Source_Station_ID = s1.Station_ID
        LEFT JOIN Station s2 ON t.Destination_Station_ID = s2.Station_ID
        LEFT JOIN Train tr ON t.Train_ID = tr.Train_ID
        WHERE t.Passenger_ID = ? 
        ORDER BY t.Date_Time DESC
      `, [req.session.userId]);
      return res.render('tickets/history', { 
        tickets: rows, 
        mobile: req.session.mobile,
        isLoggedIn: true
      });
    }
    
    // Not logged in, show mobile input form
    res.render('tickets/history', { 
      tickets: null, 
      mobile: null,
      isLoggedIn: false
    });
  } catch (err) {
    console.error('History error:', err);
    res.render('tickets/history', { 
      tickets: null, 
      mobile: null,
      isLoggedIn: false,
      error: 'An error occurred while fetching history'
    });
  }
});

router.post('/history', async (req, res, next) => {
  try {
    const { mobile } = req.body;
    
    // Validate mobile number
    if (!mobile) {
      return res.render('tickets/history', { 
        tickets: null, 
        mobile: null,
        isLoggedIn: false
      });
    }
    
    if (!/^[0-9]{10}$/.test(mobile)) {
      return res.render('tickets/history', { 
        tickets: [], 
        mobile,
        isLoggedIn: false,
        error: 'Please enter a valid 10-digit mobile number'
      });
    }
    
    const passenger = await Passenger.findByMobile(mobile);
    if (!passenger) {
      return res.render('tickets/history', { 
        tickets: [], 
        mobile,
        isLoggedIn: false
      });
    }
    
    const [rows] = await require('../db').query(`
      SELECT 
        t.*,
        s1.Name as Source_Station_Name,
        s2.Name as Destination_Station_Name,
        tr.Train_Name
      FROM Ticket t
      LEFT JOIN Station s1 ON t.Source_Station_ID = s1.Station_ID
      LEFT JOIN Station s2 ON t.Destination_Station_ID = s2.Station_ID
      LEFT JOIN Train tr ON t.Train_ID = tr.Train_ID
      WHERE t.Passenger_ID = ? 
      ORDER BY t.Date_Time DESC
    `, [passenger.Passenger_ID]);
    
    res.render('tickets/history', { 
      tickets: rows, 
      mobile,
      isLoggedIn: false
    });
  } catch (err) { 
    console.error('History error:', err);
    res.render('tickets/history', { 
      tickets: null, 
      mobile: req.body.mobile || null,
      isLoggedIn: false,
      error: 'An error occurred while fetching history'
    });
  }
});


router.get('/', async (req, res, next) => {
  try {
    const tickets = await Ticket.all();
    res.render('tickets/index', { tickets });
  } catch (err) { next(err); }
});

router.get('/new', async (req, res, next) => {
  try {
    const passengers = await Passenger.all();
    const trains = await Train.all();
    const stations = await Station.all();
    res.render('tickets/new', { ticket: {}, passengers, trains, stations });
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    await Ticket.create(req.body);
    res.redirect('/tickets');
  } catch (err) { next(err); }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).send('Not found');
    const passengers = await Passenger.all();
    const trains = await Train.all();
    const stations = await Station.all();
    res.render('tickets/edit', { ticket, passengers, trains, stations });
  } catch (err) { next(err); }
});

router.post('/:id', async (req, res, next) => {
  try {
    await Ticket.update(req.params.id, req.body);
    res.redirect('/tickets');
  } catch (err) { next(err); }
});

router.post('/:id/delete', async (req, res, next) => {
  try {
    await Ticket.remove(req.params.id);
    res.redirect('/tickets');
  } catch (err) { next(err); }
});

module.exports = router;
