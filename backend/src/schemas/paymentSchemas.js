const { z } = require('zod');

const paymentInputSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().trim().length(3).transform((value) => value.toUpperCase()).default('BRL'),
  method: z.enum(['pix', 'card', 'boleto']),
  description: z.string().trim().min(1).max(500),
  customer_email: z.string().trim().email(),
});

const webhookSchema = z.object({
  external_id: z.string().trim().min(1),
  status: z.enum(['pending', 'approved', 'failed', 'cancelled']),
});

module.exports = { paymentInputSchema, webhookSchema };
