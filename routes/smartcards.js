const express = require('express');
const router = express.Router();
const Smartcard = require('../models/smartcard');
const Passenger = require('../models/passenger');

router.get('/', async (req, res, next) => {
  try {
    const cards = await Smartcard.all();
    res.render('smartcards/index', { cards });
  } catch (err) { next(err); }
});

router.get('/new', async (req, res, next) => {
  try {
    const passengers = await Passenger.all();
    res.render('smartcards/new', { card: {}, passengers });
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    await Smartcard.create(req.body);
    res.redirect('/smartcards');
  } catch (err) { next(err); }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const card = await Smartcard.findById(req.params.id);
    if (!card) return res.status(404).send('Not found');
    const passengers = await Passenger.all();
    res.render('smartcards/edit', { card, passengers });
  } catch (err) { next(err); }
});

router.post('/:id', async (req, res, next) => {
  try {
    await Smartcard.update(req.params.id, req.body);
    res.redirect('/smartcards');
  } catch (err) { next(err); }
});

router.post('/:id/delete', async (req, res, next) => {
  try {
    await Smartcard.remove(req.params.id);
    res.redirect('/smartcards');
  } catch (err) { next(err); }
});

module.exports = router;
