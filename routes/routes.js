const express = require('express');
const router = express.Router();
const RouteModel = require('../models/route');
const Station = require('../models/station');

router.get('/', async (req, res, next) => {
  try {
    const routes = await RouteModel.all();
    res.render('routes/index', { routes });
  } catch (err) { next(err); }
});

router.get('/new', async (req, res, next) => {
  try {
    const stations = await Station.all();
    res.render('routes/new', { route: {}, stations });
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    await RouteModel.create(req.body);
    res.redirect('/routes');
  } catch (err) { next(err); }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const route = await RouteModel.findById(req.params.id);
    if (!route) return res.status(404).send('Not found');
    const stations = await Station.all();
    res.render('routes/edit', { route, stations });
  } catch (err) { next(err); }
});

router.post('/:id', async (req, res, next) => {
  try {
    await RouteModel.update(req.params.id, req.body);
    res.redirect('/routes');
  } catch (err) { next(err); }
});

router.post('/:id/delete', async (req, res, next) => {
  try {
    await RouteModel.remove(req.params.id);
    res.redirect('/routes');
  } catch (err) { next(err); }
});

module.exports = router;
