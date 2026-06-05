'use client';

import { useState } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { api } from '@/lib/api';
import { formatPoints } from '@/lib/utils';
import { TrendingUp, Search, AlertCircle } from 'lucide-react';

export default function PointsPage() {
  const [petId, setPetId] = useState('');
  const [balance, setBalance] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!petId.trim()) return;
    setLoading(true); setError('');
    try {
      const [balRes, histRes] = await Promise.all([
        api.get<{ data: any }>(`/points/balance/${petId.trim()}`),
        api.get<{ data: any[] }>(`/points/history/${petId.trim()}?limit=20`),
      ]);
      setBalance(balRes.data);
      setHistory(histRes.data);
    } catch (err: any) {
      setError(err.message ?? 'Pet não encontrado');
      setBalance(null); setHistory([]);
    } finally { setLoading(false); }
  };

  const TX_COLORS: Record<string, string> = {
    CREDIT_PAYMENT: 'text-success', CREDIT_CONTRIBUTION: 'text-success',
    CREDIT_RENEWAL_BONUS: 'text-yellow-600', CREDIT_ADMIN_ADJUSTMENT: 'text-success',
    DEBIT_REDEMPTION: 'text-danger', DEBIT_ADMIN_ADJUSTMENT: 'text-danger',
  };

  const TX_LABELS: Record<string, string> = {
    CREDIT_PAYMENT: 'Pagamento', CREDIT_CONTRIBUTION: 'Aporte Extra',
    CREDIT_RENEWAL_BONUS: 'Bônus Renovação', CREDIT_ADMIN_ADJUSTMENT: 'Ajuste Admin (Crédito)',
    DEBIT_REDEMPTION: 'Resgate', DEBIT_ADMIN_ADJUSTMENT: 'Ajuste Admin (Débito)',
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pontos por Pet</h1>
          <p className="text-sm text-muted-foreground mt-1">Consulte saldo e histórico de transações</p>
        </div>

        {/* Search */}
        <div className="card-premium p-6">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">ID do Pet</label>
          <div className="flex gap-3">
            <input
              value={petId}
              onChange={(e) => setPetId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Cole o UUID do pet aqui..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-brand text-white text-sm font-semibold disabled:opacity-60"
            >
              <Search className="w-4 h-4" />
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </div>
          {error && (
            <div className="flex items-center gap-2 mt-3 text-sm text-danger">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}
        </div>

        {/* Balance */}
        {balance && (
          <>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Saldo Disponível', value: balance.available, color: 'text-success' },
                { label: 'Fundo de Reserva', value: balance.reserve, color: 'text-yellow-600' },
                { label: 'Total Acumulado', value: balance.total, color: 'text-primary' },
              ].map(({ label, value, color }) => (
                <div key={label} className="metric-card text-center">
                  <TrendingUp className={`w-6 h-6 mx-auto mb-2 ${color}`} />
                  <p className={`text-2xl font-bold ${color}`}>{value.toLocaleString('pt-BR')}</p>
                  <p className="text-xs text-muted-foreground mt-1">{label}</p>
                </div>
              ))}
            </div>

            {/* Transaction History */}
            {history.length > 0 && (
              <div className="card-premium overflow-hidden">
                <div className="px-6 py-4 border-b border-border/50">
                  <h3 className="font-semibold text-slate-900">Histórico de Transações</h3>
                </div>
                <table className="table-premium">
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th>Descrição</th>
                      <th>Pontos</th>
                      <th>Saldo Após</th>
                      <th>Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((tx) => (
                      <tr key={tx.id}>
                        <td>
                          <span className={`text-xs font-semibold ${TX_COLORS[tx.type] ?? 'text-slate-600'}`}>
                            {TX_LABELS[tx.type] ?? tx.type}
                          </span>
                        </td>
                        <td className="text-sm text-slate-600">{tx.description}</td>
                        <td className={`text-sm font-bold ${TX_COLORS[tx.type] ?? ''}`}>
                          {tx.points > 0 ? '+' : ''}{tx.points.toLocaleString('pt-BR')}
                        </td>
                        <td className="text-sm font-semibold text-slate-900">{tx.balanceAfter.toLocaleString('pt-BR')} pts</td>
                        <td className="text-xs text-slate-500">{new Date(tx.createdAt).toLocaleDateString('pt-BR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
