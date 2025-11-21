const express = require('express');
const router = express.Router();
const Train = require('../models/train');
const RouteModel = require('../models/route');

router.get('/', async (req, res, next) => {
  try {
    const trains = await Train.all();
    res.render('trains/index', { trains });
  } catch (err) { next(err); }
});

router.get('/:id/view', async (req, res, next) => {
  try {
    const trainDetails = await Train.getDetailedInfo(req.params.id);
    if (!trainDetails) return res.status(404).send('Train not found');
    res.render('trains/view', { train: trainDetails });
  } catch (err) { next(err); }
});

router.get('/new', async (req, res, next) => {
  try {
    const routes = await RouteModel.all();
    res.render('trains/new', { train: {}, routes });
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    await Train.create(req.body);
    res.redirect('/trains');
  } catch (err) { next(err); }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const train = await Train.findById(req.params.id);
    if (!train) return res.status(404).send('Not found');
    const routes = await RouteModel.all();
    res.render('trains/edit', { train, routes });
  } catch (err) { next(err); }
});

router.post('/:id', async (req, res, next) => {
  try {
    await Train.update(req.params.id, req.body);
    res.redirect('/trains');
  } catch (err) { next(err); }
});

router.post('/:id/delete', async (req, res, next) => {
  try {
    await Train.remove(req.params.id);
    res.redirect('/trains');
  } catch (err) { next(err); }
});

module.exports = router;
