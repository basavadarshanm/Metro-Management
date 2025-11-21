const express = require('express');
const router = express.Router();
const Passenger = require('../models/passenger');
const { redirectIfAuthenticated } = require('../middleware/auth');

// Show login page
router.get('/login', redirectIfAuthenticated, (req, res) => {
  res.render('auth/login', { error: null });
});

// Process login (mobile-only, no password in schema)
router.post('/login', async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile) {
      return res.render('auth/login', { error: 'Please provide your mobile number' });
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
      return res.render('auth/login', { error: 'Please enter a valid 10-digit mobile number' });
    }

    const passenger = await Passenger.findByMobile(mobile);

    if (!passenger) {
      return res.render('auth/login', { error: 'Mobile number not found. Please register first.' });
    }

    req.session.userId = passenger.Passenger_ID;
    req.session.userName = `${passenger.First_Name} ${passenger.Last_Name || ''}`.trim();
    req.session.mobile = mobile;

    res.redirect('/');
  } catch (err) {
    console.error('Login error:', err);
    res.render('auth/login', { error: 'An error occurred during login. Please try again.' });
  }
});

// Show register page
router.get('/register', redirectIfAuthenticated, (req, res) => {
  res.render('auth/register', { error: null, success: null });
});

// Process registration
router.post('/register', async (req, res) => {
  try {
    const { mobile, first_name, last_name, age } = req.body;

    if (!mobile || !first_name) {
      return res.render('auth/register', {
        error: 'Please fill in all required fields',
        success: null
      });
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
      return res.render('auth/register', {
        error: 'Please enter a valid 10-digit mobile number',
        success: null
      });
    }

    const existingPassenger = await Passenger.findByMobile(mobile);

    let passengerId;

    if (existingPassenger) {
      await Passenger.update(existingPassenger.Passenger_ID, {
        First_Name: first_name,
        Last_Name: last_name || '',
        Age: age || null
      });
      passengerId = existingPassenger.Passenger_ID;
    } else {
      passengerId = await Passenger.create({
        First_Name: first_name,
        Last_Name: last_name || '',
        Age: age || null
      });

      await Passenger.addMobile(passengerId, mobile);
    }

    req.session.userId = passengerId;
    req.session.userName = `${first_name} ${last_name || ''}`.trim();
    req.session.mobile = mobile;

    res.redirect('/');
  } catch (err) {
    console.error('Registration error:', err);
    res.render('auth/register', {
      error: 'An error occurred during registration. Please try again.',
      success: null
    });
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/');
  });
});

module.exports = router;
