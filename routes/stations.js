const express = require('express');
const router = express.Router();
const Station = require('../models/station');

// list
router.get('/', async (req, res, next) => {
  try {
    const stations = await Station.all();
    res.render('stations/index', { stations });
  } catch (err) { next(err); }
});

// new
router.get('/new', (req, res) => {
  res.render('stations/new', { station: {} });
});

// create
router.post('/', async (req, res, next) => {
  try {
    await Station.create(req.body);
    res.redirect('/stations');
  } catch (err) { next(err); }
});

// edit
router.get('/:id/edit', async (req, res, next) => {
  try {
    const station = await Station.findById(req.params.id);
    if (!station) return res.status(404).send('Not found');
    res.render('stations/edit', { station });
  } catch (err) { next(err); }
});

// update
router.post('/:id', async (req, res, next) => {
  try {
    await Station.update(req.params.id, req.body);
    res.redirect('/stations');
  } catch (err) { next(err); }
});

// delete
router.post('/:id/delete', async (req, res, next) => {
  try {
    await Station.remove(req.params.id);
    res.redirect('/stations');
  } catch (err) { next(err); }
});

module.exports = router;
