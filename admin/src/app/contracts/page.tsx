'use client';

import { useEffect, useState, useCallback } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { api } from '@/lib/api';
import { formatDate, getStatusClass, getStatusLabel } from '@/lib/utils';
import { Search, FileText, ChevronLeft, ChevronRight, RefreshCw, XCircle, Eye } from 'lucide-react';
import Link from 'next/link';
import { useDebounce } from '@/hooks/useDebounce';

const STATUS_OPTIONS = ['', 'ACTIVE', 'EXPIRED', 'CANCELLED', 'PENDING_RENEWAL'];
const STATUS_LABELS: Record<string, string> = {
  '': 'Todos', ACTIVE: 'Ativos', EXPIRED: 'Expirados',
  CANCELLED: 'Cancelados', PENDING_RENEWAL: 'Renovação',
};

export default function ContractsPage() {
  const [contracts, setContracts] = useState<any[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const debouncedSearch = useDebounce(search, 400);

  const fetchContracts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (status) params.set('status', status);
      if (debouncedSearch) params.set('search', debouncedSearch);
      const res = await api.get<{ data: any[]; meta: typeof meta }>(`/contracts?${params}`);
      setContracts(res.data);
      setMeta(res.meta);
    } finally { setLoading(false); }
  }, [page, status, debouncedSearch]);

  useEffect(() => { fetchContracts(); }, [fetchContracts]);
  useEffect(() => { setPage(1); }, [debouncedSearch, status]);

  const handleRenew = async (id: string) => {
    setActionId(id);
    try {
      await api.post(`/contracts/${id}/renew`, {});
      fetchContracts();
    } finally { setActionId(null); }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Confirmar cancelamento do contrato?')) return;
    setActionId(id);
    try {
      await api.post(`/contracts/${id}/cancel`, { reason: 'Cancelado pelo administrador' });
      fetchContracts();
    } finally { setActionId(null); }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Contratos</h1>
            <p className="text-sm text-muted-foreground mt-1">{meta.total} contratos no total</p>
          </div>
          <Link href="/contracts/new" className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-brand text-white text-sm font-semibold shadow-lg shadow-primary/20 hover:opacity-90">
            <FileText className="w-4 h-4" />
            Novo Contrato
          </Link>
        </div>

        {/* Filters */}
        <div className="card-premium p-4 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por número, cliente ou pet..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-border bg-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${status === s ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:text-slate-700'}`}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="card-premium overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="w-6 h-6 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
          ) : (
            <table className="table-premium">
              <thead>
                <tr>
                  <th>Nº Contrato</th>
                  <th>Cliente</th>
                  <th>Pet</th>
                  <th>Plano</th>
                  <th>Início</th>
                  <th>Término</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className="font-mono text-xs text-slate-600 bg-muted px-2 py-1 rounded">{c.contractNumber}</span>
                    </td>
                    <td>
                      <p className="font-medium text-slate-900">{c.client?.name}</p>
                      <p className="text-xs text-muted-foreground">{c.client?.email}</p>
                    </td>
                    <td>
                      <span className="text-sm text-slate-700">{c.pet?.name}</span>
                    </td>
                    <td className="text-xs text-slate-600">{c.plan?.name}</td>
                    <td className="text-xs text-slate-600">{formatDate(c.startDate)}</td>
                    <td className="text-xs text-slate-600">{formatDate(c.endDate)}</td>
                    <td><span className={getStatusClass(c.status)}>{getStatusLabel(c.status)}</span></td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Link href={`/contracts/${c.id}`} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors">
                          <Eye className="w-4 h-4" />
                        </Link>
                        {['ACTIVE', 'EXPIRED', 'PENDING_RENEWAL'].includes(c.status) && (
                          <button
                            onClick={() => handleRenew(c.id)}
                            disabled={actionId === c.id}
                            title="Renovar contrato"
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-success hover:bg-success/5 transition-colors disabled:opacity-50"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        )}
                        {c.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleCancel(c.id)}
                            disabled={actionId === c.id}
                            title="Cancelar contrato"
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-danger hover:bg-danger/5 transition-colors disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {meta.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-border/50 flex items-center justify-between">
              <p className="text-xs text-muted-foreground">{(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} de {meta.total}</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg border border-border hover:bg-muted disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-medium">{page} / {meta.totalPages}</span>
                <button onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))} disabled={page === meta.totalPages} className="p-1.5 rounded-lg border border-border hover:bg-muted disabled:opacity-40">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
