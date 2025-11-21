const express = require('express');
const router = express.Router();
const Pilot = require('../models/loco_pilot');

router.get('/', async (req, res, next) => {
  try {
    const pilots = await Pilot.all();
    res.render('loco_pilots/index', { pilots });
  } catch (err) { next(err); }
});

router.get('/new', (req, res) => {
  res.render('loco_pilots/new', { pilot: {} });
});

router.post('/', async (req, res, next) => {
  try {
    await Pilot.create(req.body);
    res.redirect('/loco_pilots');
  } catch (err) { next(err); }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const pilot = await Pilot.findById(req.params.id);
    if (!pilot) return res.status(404).send('Not found');
    res.render('loco_pilots/edit', { pilot });
  } catch (err) { next(err); }
});

router.post('/:id', async (req, res, next) => {
  try {
    await Pilot.update(req.params.id, req.body);
    res.redirect('/loco_pilots');
  } catch (err) { next(err); }
});

router.post('/:id/delete', async (req, res, next) => {
  try {
    await Pilot.remove(req.params.id);
    res.redirect('/loco_pilots');
  } catch (err) { next(err); }
});

module.exports = router;
