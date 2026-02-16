require('dotenv').config();
const express = require('express');
const passport = require('passport');
const session = require('express-session');
const authGoogle = require('./auth/google');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const datasetRoutes = require('./routes/datasets');
const predictRoutes = require('./routes/predict');
const usersRouter = require('./routes/users');



const app = express();
app.use(cors());
app.use(express.json());


app.use(
  session({
    secret: process.env.SESSION_SECRET || 'keyboard cat',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 7 * 24 * 60 * 60 * 1000 }, // adjust secure:true for HTTPS
  })
);

// passport init + session
app.use(passport.initialize());
app.use(passport.session());

// load passport strategy
require('./auth/google')(passport); // if your strategy is exported as a function

// routes
app.use('/auth', require('./routes/auth'));
app.use(passport.initialize());
app.use(passport.session());
authGoogle(passport);




app.use('/api/users', usersRouter); // frontend will call /api/users/me
// serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// routes
app.use('/api/auth', authRoutes);
app.use('/api/datasets', datasetRoutes);
app.use('/api', predictRoutes);

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> app.listen(PORT, ()=> console.log(`Backend running on http://localhost:${PORT}`)))
  .catch(err => console.error('Mongo error', err));
