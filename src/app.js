import express, { json, urlencoded } from 'express';

import cors from 'cors';
import logger from 'morgan';
import { all } from 'trim-request';
import { createServer } from 'http';
import createError from 'http-errors';
import useragent from 'express-useragent';
import fileUpload from 'express-fileupload';
import mongoSanitize from 'express-mongo-sanitize';
import { ValidationError } from 'express-validation';
import { noSniff, frameguard, hidePoweredBy } from 'helmet';

const app = express();

import Routes from './routes/index.js';
import ENV from './config/index.js';
import { socketListen } from './services/socket.js';

const { PORT, ALLOWED_ORIGINS } = ENV;

app.use(useragent.express());

import './db/connect.js';

app.use(noSniff());
app.use(frameguard({ action: 'deny', }));
app.use(hidePoweredBy());
app.use(fileUpload());

app.use(mongoSanitize());

app.use(cors());
app.use(logger('dev'));

app.use(function (req, res, next) {

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,Content-Type');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Strict-TransPORT-Security', 'max-age=2592000');
  res.setHeader('Content-Security-Policy', 'default-src "self"');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), midi=(),sync-xhr=(),accelerometer=(), gyroscope=(), magnetometer=(), camera=(), fullscreen=(self)');
  res.clearCookie('__cfduid');
  next();

});

app.use(function (req, res, next) {

  const origin = req.headers.origin;

  if (!ALLOWED_ORIGINS.includes(origin)) {
    return res.status(401).send('Unauthorized!');
  }

  next();
});

app.use(json());
app.use(urlencoded({ extended: true }));
app.use(all);

app.get('/api/v1/current-time', (_req, res) => {
  res.json({ status: true, data: Date.now() });
});

// Routes
app.use('/api/v1', Routes);

app.use('*', (_req, res, next) => {
  next(createError(404))
  res.end();
});

app.use((err, _req, res, _next) => {
  if (err instanceof ValidationError) {

    let [key] = Object.keys(err.details);
    if (!key) return;

    return res.status(200).json({
      status: false,
      statusCode: err.statusCode,
      message: err.details[key][0].message.replace(/"/g, ''),
      error: err.message
    })
  }

  return res.status(500).json(err.message || err);
})

let server = createServer(app);

server.listen(PORT, () => console.log(`Express server is running on port ${PORT} in the ${process.env.NODE_ENV} environment`));

socketListen(server);