const express = require('express');
const { paymentInputSchema } = require('../schemas/paymentSchemas');
const { AppError } = require('../middleware/errorHandler');

function createPaymentsRouter(paymentService) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    const parsed = paymentInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new AppError(400, 'Dados de pagamento inválidos.', parsed.error.flatten()));
    }

    try {
      const payment = await paymentService.create(parsed.data);
      return res.status(201).json({ data: payment });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/', (req, res) => {
    res.json({ data: paymentService.list() });
  });

  router.get('/:id', (req, res, next) => {
    try {
      res.json({ data: paymentService.getById(req.params.id) });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = { createPaymentsRouter };
