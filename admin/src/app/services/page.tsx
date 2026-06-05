'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { api } from '@/lib/api';
import { Wrench, Plus, CheckCircle, XCircle } from 'lucide-react';

export default function ServicesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: any[] }>('/services/categories')
      .then((res) => setCategories(res.data))
      .finally(() => setLoading(false));
  }, []);

  const toggleService = async (serviceId: string, current: boolean) => {
    await api.put(`/services/${serviceId}`, { pointRedemptionOk: !current });
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        services: cat.services.map((s: any) =>
          s.id === serviceId ? { ...s, pointRedemptionOk: !current } : s,
        ),
      })),
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Serviços Elegíveis</h1>
            <p className="text-sm text-muted-foreground mt-1">Configure quais serviços participam do programa de fidelidade</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-brand text-white text-sm font-semibold shadow-lg shadow-primary/20 hover:opacity-90">
            <Plus className="w-4 h-4" />
            Novo Serviço
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-6 h-6 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-4">
            {categories.map((cat) => (
              <div key={cat.id} className="card-premium overflow-hidden">
                <div className="px-6 py-4 bg-muted/30 border-b border-border/50 flex items-center gap-3">
                  <Wrench className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-slate-900">{cat.name}</h3>
                  <span className="text-xs text-muted-foreground ml-auto">{cat.services?.length ?? 0} serviços</span>
                </div>
                <table className="table-premium">
                  <thead>
                    <tr>
                      <th>Serviço</th>
                      <th>Preço Base</th>
                      <th>Desconto Fidelidade (20%)</th>
                      <th>Resgate de Pontos</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cat.services?.map((svc: any) => (
                      <tr key={svc.id}>
                        <td className="font-medium text-slate-900">{svc.name}</td>
                        <td className="text-slate-600">
                          {svc.basePrice
                            ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(svc.basePrice))
                            : '—'}
                        </td>
                        <td>
                          {svc.loyaltyEligible
                            ? <span className="badge-active"><CheckCircle className="w-3 h-3" /> Elegível</span>
                            : <span className="badge-cancelled">Não elegível</span>}
                        </td>
                        <td>
                          {svc.pointRedemptionOk
                            ? <span className="badge-active"><CheckCircle className="w-3 h-3" /> Permitido</span>
                            : <span className="badge-expired"><XCircle className="w-3 h-3" /> Bloqueado</span>}
                        </td>
                        <td>
                          <button
                            onClick={() => toggleService(svc.id, svc.pointRedemptionOk)}
                            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                              svc.pointRedemptionOk
                                ? 'bg-danger/10 text-danger hover:bg-danger/20'
                                : 'bg-success/10 text-success hover:bg-success/20'
                            }`}
                          >
                            {svc.pointRedemptionOk ? 'Bloquear' : 'Permitir'} resgate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
