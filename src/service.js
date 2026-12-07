const express = require('express');
const { authRouter, setAuthUser } = require('./routes/authRouter.js');
const orderRouter = require('./routes/orderRouter.js');
const franchiseRouter = require('./routes/franchiseRouter.js');
const userRouter = require('./routes/userRouter.js');
const version = require('./version.json');
const metrics = require('./metrics.js');
const logger = require('./logger.js');
const requestContext = require('./requestContext.js');
const { StatusCodeError } = require('./endpointHelper.js');

const app = express();
app.use(metrics.requestTracker);
app.use(express.json());
app.use(setAuthUser);
app.use(requestContext.middleware);
app.use(logger.httpLogger);
const allowedOrigins = [
  'https://pizza.pizza-tgjones.click',
  'http://localhost:5173',
];
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

const apiRouter = express.Router();
app.use('/api', apiRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/user', userRouter);
apiRouter.use('/order', orderRouter);
apiRouter.use('/franchise', franchiseRouter);

apiRouter.use('/docs', (req, res) => {
  res.json({
    version: version.version,
    endpoints: [...authRouter.docs, ...userRouter.docs, ...orderRouter.docs, ...franchiseRouter.docs],
  });
});

app.get('/', (req, res) => {
  res.json({
    message: 'welcome to JWT Pizza',
    version: version.version,
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    message: 'unknown endpoint',
  });
});

// Default error handler for all exceptions and errors.
app.use((err, req, res, next) => {
  // StatusCodeError is the deliberate "expected failure" path (bad login, forbidden,
  // etc.) - those already show up with their real status code in the HTTP log.
  // Only log genuinely unanticipated errors here.
  if (!(err instanceof StatusCodeError)) {
    logger.unhandledError(err);
  }
  res.status(err.statusCode ?? 500).json({ message: err.message });
  next();
});

module.exports = app;
