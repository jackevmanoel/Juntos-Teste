import { useEffect, useState } from 'react';

const emptyForm = {
  amount: '',
  description: '',
  customer_email: '',
  method: 'pix',
};

async function api(path, options) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message || 'Não foi possível concluir a operação.');
  return body.data;
}

function formatAmount(amount, currency) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(amount);
}

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [payments, setPayments] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadPayments() {
    try {
      setPayments(await api('/payments'));
    } catch (err) {
      setError(err.message);
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    loadPayments();
  }, []);

  useEffect(() => {
    if (!selectedId) return undefined;
    let active = true;
    const refresh = async () => {
      try {
        const payment = await api(`/payments/${selectedId}`);
        if (active) setSelectedPayment(payment);
      } catch (err) {
        if (active) setError(err.message);
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [selectedId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payment = await api('/payments', {
        method: 'POST',
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      setForm(emptyForm);
      setSelectedId(payment.id);
      setSelectedPayment(payment);
      await loadPayments();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function choosePayment(payment) {
    setSelectedId(payment.id);
    setSelectedPayment(payment);
    setError('');
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div className="brand-mark" aria-hidden="true">G</div>
        <div>
          <p className="eyebrow">JUNTOS · SANDBOX</p>
          <h1>Gerador de cobranças</h1>
          <p className="subtitle">Crie e acompanhe pagamentos em um só lugar.</p>
        </div>
      </header>

      {error && <div className="alert" role="alert">{error}</div>}

      <div className="dashboard">
        <section className="panel form-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">NOVA COBRANÇA</p>
              <h2>Detalhes do pagamento</h2>
            </div>
            <span className="sandbox-pill">Sandbox</span>
          </div>

          <form onSubmit={handleSubmit}>
            <label>
              Valor (BRL)
              <div className="amount-input">
                <span>R$</span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0,00"
                  value={form.amount}
                  onChange={(event) => setForm({ ...form, amount: event.target.value })}
                  required
                />
              </div>
            </label>
            <label>
              Descrição
              <input
                type="text"
                maxLength="500"
                placeholder="Ex.: Pedido #1042"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                required
              />
            </label>
            <label>
              E-mail do cliente
              <input
                type="email"
                placeholder="cliente@exemplo.com"
                value={form.customer_email}
                onChange={(event) => setForm({ ...form, customer_email: event.target.value })}
                required
              />
            </label>
            <label>
              Método de pagamento
              <select value={form.method} onChange={(event) => setForm({ ...form, method: event.target.value })}>
                <option value="pix">Pix</option>
                <option value="card">Cartão</option>
                <option value="boleto">Boleto</option>
              </select>
            </label>
            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" /> Criando cobrança…</> : 'Criar cobrança'}
            </button>
          </form>
        </section>

        <section className="panel status-panel" aria-live="polite">
          <div className="section-heading">
            <div>
              <p className="eyebrow">ACOMPANHAMENTO</p>
              <h2>Status do pagamento</h2>
            </div>
            {selectedPayment && <span className={`status-badge ${selectedPayment.status}`}>{selectedPayment.status}</span>}
          </div>
          {selectedPayment ? (
            <div className="payment-summary">
              <div className="status-icon">{selectedPayment.status === 'approved' ? '✓' : '↻'}</div>
              <strong className="payment-amount">{formatAmount(selectedPayment.amount, selectedPayment.currency)}</strong>
              <span className="muted">{selectedPayment.description}</span>
              <span className="muted">Atualizado automaticamente a cada 5 segundos</span>
              <code>{selectedPayment.external_id}</code>
            </div>
          ) : (
            <div className="empty-status">
              <div className="empty-icon">↗</div>
              <strong>Nenhum pagamento selecionado</strong>
              <span>Crie uma cobrança ou escolha um item do histórico.</span>
            </div>
          )}
        </section>

        <section className="panel history-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">ATIVIDADE</p>
              <h2>Histórico de cobranças</h2>
            </div>
            <button className="text-button" type="button" onClick={loadPayments} disabled={historyLoading}>
              Atualizar
            </button>
          </div>
          {historyLoading ? (
            <p className="muted loading-line"><span className="spinner" /> Carregando histórico…</p>
          ) : payments.length ? (
            <div className="payment-list">
              {payments.map((payment) => (
                <button
                  className={`payment-row ${payment.id === selectedId ? 'selected' : ''}`}
                  key={payment.id}
                  type="button"
                  onClick={() => choosePayment(payment)}
                >
                  <span className="payment-description">
                    <strong>{payment.description}</strong>
                    <small>{payment.customer_email} · {new Date(payment.created_at).toLocaleString('pt-BR')}</small>
                  </span>
                  <span className="payment-row-meta">
                    <strong>{formatAmount(payment.amount, payment.currency)}</strong>
                    <small className={`status-text ${payment.status}`}>{payment.status}</small>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-history">Suas cobranças aparecerão aqui.</div>
          )}
        </section>
      </div>
      <footer>Ambiente de testes · Nenhuma cobrança real será processada</footer>
    </main>
  );
}
