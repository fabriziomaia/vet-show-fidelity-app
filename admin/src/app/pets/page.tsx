'use client';

import { useEffect, useState, useCallback } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { api } from '@/lib/api';
import { getSpeciesEmoji, formatDate } from '@/lib/utils';
import { Search, Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';

const SIZE_LABELS: Record<string, string> = { MINI: 'Mini', SMALL: 'Pequeno', MEDIUM: 'Médio', LARGE: 'Grande', GIANT: 'Gigante' };
const SPECIES_LABELS: Record<string, string> = { DOG: 'Cão', CAT: 'Gato', BIRD: 'Pássaro', RABBIT: 'Coelho', RODENT: 'Roedor', REPTILE: 'Réptil', OTHER: 'Outro' };

export default function PetsPage() {
  const [pets, setPets] = useState<any[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const debouncedSearch = useDebounce(search, 400);

  const fetchPets = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (debouncedSearch) params.set('search', debouncedSearch);
      const res = await api.get<{ data: any[]; meta: typeof meta }>(`/pets?${params}`);
      setPets(res.data);
      setMeta(res.meta);
    } finally { setLoading(false); }
  }, [page, debouncedSearch]);

  useEffect(() => { fetchPets(); }, [fetchPets]);
  useEffect(() => { setPage(1); }, [debouncedSearch]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pets</h1>
          <p className="text-sm text-muted-foreground mt-1">{meta.total} pets cadastrados</p>
        </div>

        <div className="card-premium p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, raça ou tutor..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-border bg-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>

        <div className="card-premium overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="w-6 h-6 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
          ) : pets.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
              <Heart className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm">Nenhum pet encontrado</p>
            </div>
          ) : (
            <table className="table-premium">
              <thead>
                <tr>
                  <th>Pet</th>
                  <th>Tutor</th>
                  <th>Espécie / Raça</th>
                  <th>Porte</th>
                  <th>Fundo de Reserva</th>
                  <th>Cadastrado em</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pets.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-xl">
                          {getSpeciesEmoji(p.species)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{p.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">{p.id.slice(0, 8)}…</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-sm font-medium text-slate-900">{p.client?.name}</p>
                      <p className="text-xs text-muted-foreground">{p.client?.email}</p>
                    </td>
                    <td>
                      <p className="text-sm text-slate-700">{SPECIES_LABELS[p.species] ?? p.species}</p>
                      <p className="text-xs text-muted-foreground">{p.breed ?? '—'}</p>
                    </td>
                    <td className="text-sm text-slate-600">{SIZE_LABELS[p.size] ?? '—'}</td>
                    <td>
                      <span className="text-sm font-semibold text-yellow-600">
                        {(p.reserveFund?.totalReserve ?? 0).toLocaleString('pt-BR')} pts
                      </span>
                    </td>
                    <td className="text-xs text-slate-600">{formatDate(p.createdAt)}</td>
                    <td>
                      <span className={p.isActive ? 'badge-active' : 'badge-cancelled'}>
                        {p.isActive ? 'Ativo' : 'Inativo'}
                      </span>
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
