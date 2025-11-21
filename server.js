require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
const engine = require('ejs-mate');

// support ejs layout() directive in views
const ejsMate = require('ejs-mate');

const { requireAuth } = require('./middleware/auth');
const authRouter = require('./routes/auth');
const passengersRouter = require('./routes/passengers');
const stationsRouter = require('./routes/stations');
const routesRouter = require('./routes/routes');
const trainsRouter = require('./routes/trains');
const locoPilotsRouter = require('./routes/loco_pilots');
const smartcardsRouter = require('./routes/smartcards');
const ticketsRouter = require('./routes/tickets');
const rechargeRouter = require('./routes/recharge');

const app = express();
const PORT = process.env.PORT || 3000;

app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'metro-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  }
}));

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Make session data available to all views
app.use((req, res, next) => {
  res.locals.user = req.session.userId ? {
    id: req.session.userId,
    name: req.session.userName,
    mobile: req.session.mobile
  } : null;
  next();
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).render('error', { 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err : {} 
  });
});

app.get('/', (req, res) => {
  if (!req.session.userId) {
    return res.redirect('/auth/login');
  }
  res.render('index');
});

app.use('/auth', authRouter);
app.use('/passengers', requireAuth, passengersRouter);
app.use('/stations', requireAuth, stationsRouter);
app.use('/routes', requireAuth, routesRouter);
app.use('/trains', requireAuth, trainsRouter);
app.use('/loco_pilots', requireAuth, locoPilotsRouter);
app.use('/smartcards', requireAuth, smartcardsRouter);
app.use('/tickets', requireAuth, ticketsRouter);
app.use('/recharge', requireAuth, rechargeRouter);

app.listen(PORT, () => {
  console.log(`Metro Management web running on http://localhost:${PORT}`);
});
