const request = require('supertest');
const { createApp } = require('../src/app');
const { createDatabase } = require('../src/db/database');

describe('payments API', () => {
  let app;
  let db;
  let gateway;

  beforeEach(() => {
    db = createDatabase(':memory:');
    gateway = {
      createPayment: jest.fn().mockResolvedValue({ external_id: 'sandbox-123', status: 'pending' }),
      getPayment: jest.fn(),
    };
    app = createApp({ db, gateway, webhookSecret: 'test-secret' });
  });

  afterEach(() => db.close());

  test('validates and creates a payment through the gateway', async () => {
    const response = await request(app).post('/payments').send({
      amount: 125.5,
      method: 'pix',
      description: 'Pedido 1',
      customer_email: 'cliente@example.com',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.external_id).toBe('sandbox-123');
    expect(response.body.data.currency).toBe('BRL');
    expect(gateway.createPayment).toHaveBeenCalledWith(expect.objectContaining({ amount: 125.5 }));

    const history = await request(app).get('/payments');
    expect(history.body.data).toHaveLength(1);
  });

  test('rejects invalid payment input', async () => {
    const response = await request(app).post('/payments').send({ amount: -1 });
    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('Dados de pagamento inválidos.');
    expect(gateway.createPayment).not.toHaveBeenCalled();
  });

  test('authenticates webhook and updates payment status', async () => {
    const created = await request(app).post('/payments').send({
      amount: 25,
      method: 'card',
      description: 'Pedido',
      customer_email: 'cliente@example.com',
    });
    const payload = { external_id: 'sandbox-123', status: 'approved' };

    const denied = await request(app).post('/webhooks/juntos').send(payload);
    expect(denied.status).toBe(401);

    const updated = await request(app)
      .post('/webhooks/juntos')
      .set('x-webhook-secret', 'test-secret')
      .send(payload);
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('approved');

    const fetched = await request(app).get(`/payments/${created.body.data.id}`);
    expect(fetched.body.data.status).toBe('approved');
  });
});
