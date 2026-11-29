const { randomUUID } = require('node:crypto');
const { AppError } = require('../middleware/errorHandler');

const PAYMENT_COLUMNS = `
  id, external_id, amount, currency, method, description, customer_email,
  status, gateway, created_at, updated_at
`;

class PaymentService {
  constructor({ db, gateway }) {
    this.db = db;
    this.gateway = gateway;
  }

  async create(input) {
    const gatewayPayment = await this.gateway.createPayment(input);
    const now = new Date().toISOString();
    const payment = {
      id: randomUUID(),
      external_id: gatewayPayment.external_id,
      amount: input.amount,
      currency: input.currency,
      method: input.method,
      description: input.description,
      customer_email: input.customer_email,
      status: gatewayPayment.status,
      gateway: 'juntos',
      created_at: now,
      updated_at: now,
    };

    this.db.prepare(`
      INSERT INTO payments (${PAYMENT_COLUMNS})
      VALUES (@id, @external_id, @amount, @currency, @method, @description,
        @customer_email, @status, @gateway, @created_at, @updated_at)
    `).run(payment);

    return payment;
  }

  list() {
    return this.db.prepare(`SELECT ${PAYMENT_COLUMNS} FROM payments ORDER BY created_at DESC`).all();
  }

  getById(id) {
    const payment = this.db.prepare(`SELECT ${PAYMENT_COLUMNS} FROM payments WHERE id = ?`).get(id);
    if (!payment) {
      throw new AppError(404, 'Pagamento não encontrado.');
    }
    return payment;
  }

  updateStatus(externalId, status) {
    const result = this.db.prepare(`
      UPDATE payments SET status = ?, updated_at = ?
      WHERE external_id = ? AND gateway = 'juntos'
    `).run(status, new Date().toISOString(), externalId);

    if (result.changes === 0) {
      throw new AppError(404, 'Pagamento não encontrado.');
    }
    return this.db.prepare(`SELECT ${PAYMENT_COLUMNS} FROM payments WHERE external_id = ?`).get(externalId);
  }
}

module.exports = { PaymentService };
