const express = require('express');
const { PaymentService } = require('./services/paymentService');
const { createPaymentsRouter } = require('./routes/payments');
const { createWebhooksRouter } = require('./routes/webhooks');
const { errorHandler } = require('./middleware/errorHandler');

function createApp({ db, gateway, webhookSecret }) {
  const app = express();
  const paymentService = new PaymentService({ db, gateway });

  app.use(express.json({ limit: '32kb' }));
  app.use('/payments', createPaymentsRouter(paymentService));
  app.use('/webhooks', createWebhooksRouter(paymentService, webhookSecret));
  app.use((req, res) => {
    res.status(404).json({ error: { message: 'Rota não encontrada.' } });
  });
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
