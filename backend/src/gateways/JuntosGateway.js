const { PaymentGateway } = require('./PaymentGateway');

class GatewayError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

class JuntosGateway extends PaymentGateway {
  constructor({ baseUrl, token }) {
    super();
    if (!baseUrl || !token) {
      throw new Error('GATEWAY_BASE_URL and GATEWAY_TOKEN must be configured.');
    }

    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.token = token;
  }

  async request(path, options = {}) {
    let response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });
    } catch {
      throw new GatewayError('Não foi possível conectar ao gateway.');
    }

    if (!response.ok) {
      throw new GatewayError(`O gateway respondeu com status ${response.status}.`);
    }

    try {
      return await response.json();
    } catch {
      throw new GatewayError('O gateway retornou uma resposta inválida.');
    }
  }

  async createPayment(input) {
    const result = await this.request('/payments', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    const externalId = result.external_id || result.id || result.payment_id;
    if (typeof externalId !== 'string' || externalId.length === 0) {
      throw new GatewayError('A resposta do gateway não contém o identificador do pagamento.');
    }
    const status = result.status || 'pending';
    if (!['pending', 'approved', 'failed', 'cancelled'].includes(status)) {
      throw new GatewayError('O gateway retornou um status de pagamento não suportado.');
    }

    return {
      external_id: externalId,
      status,
    };
  }

  async getPayment(id) {
    return this.request(`/payments/${encodeURIComponent(id)}`, { method: 'GET' });
  }
}

module.exports = { JuntosGateway, GatewayError };
