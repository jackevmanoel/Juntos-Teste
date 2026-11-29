const express = require('express');
const { timingSafeEqual } = require('node:crypto');
const { webhookSchema } = require('../schemas/paymentSchemas');
const { AppError } = require('../middleware/errorHandler');

function secretsMatch(received, expected) {
  if (typeof received !== 'string' || typeof expected !== 'string') return false;
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  return receivedBuffer.length === expectedBuffer.length
    && timingSafeEqual(receivedBuffer, expectedBuffer);
}

function createWebhooksRouter(paymentService, webhookSecret) {
  const router = express.Router();

  router.post('/juntos', (req, res, next) => {
    if (!secretsMatch(req.get('x-webhook-secret'), webhookSecret)) {
      return next(new AppError(401, 'Webhook não autorizado.'));
    }

    const parsed = webhookSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new AppError(400, 'Payload de webhook inválido.', parsed.error.flatten()));
    }

    try {
      const payment = paymentService.updateStatus(parsed.data.external_id, parsed.data.status);
      return res.json({ data: payment });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createWebhooksRouter };
