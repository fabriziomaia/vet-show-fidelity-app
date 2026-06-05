'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { api } from '@/lib/api';
import { formatCurrency, formatPoints } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { BarChart3, TrendingUp, DollarSign, Star } from 'lucide-react';

export default function ReportsPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: any }>('/dashboard/metrics')
      .then((res) => setMetrics(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Relatórios</h1>
          <p className="text-sm text-muted-foreground mt-1">Análise de desempenho do programa de fidelidade</p>
        </div>

        {/* KPI Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total de Pontos Gerados', value: formatPoints(metrics?.overview.totalPointsGenerated ?? 0), icon: TrendingUp, color: 'text-primary' },
            { label: 'Total de Pontos Resgatados', value: formatPoints(metrics?.overview.totalPointsRedeemed ?? 0), icon: Star, color: 'text-gold' },
            { label: 'Fundo de Reserva Total', value: formatPoints(metrics?.overview.reserveTotal ?? 0), icon: Star, color: 'text-yellow-600' },
            { label: 'Renovações Pendentes', value: String(metrics?.overview.pendingRenewals ?? 0), icon: BarChart3, color: 'text-warning' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="metric-card">
              <Icon className={`w-5 h-5 mb-3 ${color}`} />
              <p className={`text-xl font-bold ${color}`}>{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Revenue Trend */}
        <div className="card-premium p-6">
          <h3 className="font-semibold text-slate-900 mb-1">Receita Mensal (6 meses)</h3>
          <p className="text-xs text-muted-foreground mb-5">Total de pagamentos confirmados por mês</p>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={metrics?.charts?.revenueTrend}>
              <defs>
                <linearGradient id="areaRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1E3A8A" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#1E3A8A" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => [formatCurrency(v), 'Receita']} contentStyle={{ border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12px' }} />
              <Area type="monotone" dataKey="revenue" stroke="#1E3A8A" strokeWidth={2.5} fill="url(#areaRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Points Generated */}
        <div className="card-premium p-6">
          <h3 className="font-semibold text-slate-900 mb-1">Pontos Gerados por Mês</h3>
          <p className="text-xs text-muted-foreground mb-5">Últimos 6 meses</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={metrics?.charts?.pointsTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: any) => [formatPoints(v), 'Pontos']} contentStyle={{ border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12px' }} />
              <Bar dataKey="points" fill="#D4AF37" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AdminLayout>
  );
}
