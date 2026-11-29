class PaymentGateway {
  async createPayment(input) {
    throw new Error('PaymentGateway.createPayment must be implemented.');
  }

  async getPayment(id) {
    throw new Error('PaymentGateway.getPayment must be implemented.');
  }
}

module.exports = { PaymentGateway };
