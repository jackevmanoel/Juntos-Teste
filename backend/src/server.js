const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { createApp } = require('./app');
const { createDatabase } = require('./db/database');
const { JuntosGateway } = require('./gateways/JuntosGateway');

const port = Number(process.env.PORT || 3000);
const db = createDatabase(process.env.DATABASE_PATH || './data/payments.sqlite');
const gateway = new JuntosGateway({
  baseUrl: process.env.GATEWAY_BASE_URL,
  token: process.env.GATEWAY_TOKEN,
});
const app = createApp({ db, gateway, webhookSecret: process.env.WEBHOOK_SECRET });

app.listen(port, () => {
  console.info(`API listening on port ${port}`);
});
