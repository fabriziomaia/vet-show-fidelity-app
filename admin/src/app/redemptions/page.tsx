'use client';

import { useEffect, useState, useCallback } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { api } from '@/lib/api';
import { formatDate, getStatusClass, getStatusLabel, formatPoints } from '@/lib/utils';
import { Gift, CheckCircle, XCircle, CheckCheck } from 'lucide-react';

interface Redemption {
  id: string;
  petId: string;
  pointsUsed: number;
  status: string;
  requestedAt: string;
  notes?: string;
  pet: { name: string; species: string; client: { name: string } };
  service: { name: string; category: { name: string } };
}

export default function RedemptionsPage() {
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchRedemptions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter) params.set('status', statusFilter);
      const res = await api.get<{ data: Redemption[] }>(`/redemptions?${params}`);
      setRedemptions(res.data);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchRedemptions(); }, [fetchRedemptions]);

  const handleReview = async (id: string, action: 'APPROVE' | 'REJECT') => {
    setActionLoading(id);
    try {
      await api.post(`/redemptions/${id}/review`, { action });
      fetchRedemptions();
    } finally {
      setActionLoading(null);
    }
  };

  const handleComplete = async (id: string) => {
    setActionLoading(id);
    try {
      await api.post(`/redemptions/${id}/complete`, {});
      fetchRedemptions();
    } finally {
      setActionLoading(null);
    }
  };

  const STATUS_TABS = ['', 'PENDING', 'APPROVED', 'COMPLETED', 'REJECTED'];
  const STATUS_LABELS: Record<string, string> = { '': 'Todos', PENDING: 'Pendentes', APPROVED: 'Aprovados', COMPLETED: 'Concluídos', REJECTED: 'Recusados' };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Resgates</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerenciar solicitações de utilização de pontos</p>
        </div>

        {/* Status Filter Tabs */}
        <div className="card-premium p-1.5 flex gap-1">
          {STATUS_TABS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter === s
                  ? 'bg-gradient-brand text-white shadow-sm'
                  : 'text-muted-foreground hover:text-slate-700 hover:bg-muted'
              }`}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="card-premium overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="w-6 h-6 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
          ) : redemptions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
              <Gift className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm">Nenhum resgate encontrado</p>
            </div>
          ) : (
            <table className="table-premium">
              <thead>
                <tr>
                  <th>Cliente / Pet</th>
                  <th>Serviço</th>
                  <th>Pontos</th>
                  <th>Solicitado em</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {redemptions.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div>
                        <p className="font-medium text-slate-900">{r.pet?.client?.name}</p>
                        <p className="text-xs text-muted-foreground">🐾 {r.pet?.name}</p>
                      </div>
                    </td>
                    <td>
                      <div>
                        <p className="text-sm text-slate-700">{r.service?.name}</p>
                        <p className="text-xs text-muted-foreground">{r.service?.category?.name}</p>
                      </div>
                    </td>
                    <td>
                      <span className="font-semibold text-primary">{formatPoints(r.pointsUsed)}</span>
                    </td>
                    <td className="text-xs text-slate-600">{formatDate(r.requestedAt)}</td>
                    <td><span className={getStatusClass(r.status)}>{getStatusLabel(r.status)}</span></td>
                    <td>
                      <div className="flex items-center gap-2">
                        {r.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleReview(r.id, 'APPROVE')}
                              disabled={actionLoading === r.id}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-success/10 text-success hover:bg-success/20 transition-colors disabled:opacity-50"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              Aprovar
                            </button>
                            <button
                              onClick={() => handleReview(r.id, 'REJECT')}
                              disabled={actionLoading === r.id}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-danger/10 text-danger hover:bg-danger/20 transition-colors disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Recusar
                            </button>
                          </>
                        )}
                        {r.status === 'APPROVED' && (
                          <button
                            onClick={() => handleComplete(r.id)}
                            disabled={actionLoading === r.id}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            Concluir
                          </button>
                        )}
                        {['COMPLETED', 'REJECTED'].includes(r.status) && (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
