const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const routes = require('./routes');
const errorHandler = require('./middlewares/error.middleware');
const webhookRoutes = require('./modules/webhook/webhookRoutes')

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use('/api/v1', routes);
app.use("/api/webhooks/razorpay", webhookRoutes);
app.use(errorHandler);

module.exports = app;