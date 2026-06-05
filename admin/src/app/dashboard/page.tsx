'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { api } from '@/lib/api';
import { formatCurrency, formatPoints, getStatusClass, getStatusLabel } from '@/lib/utils';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend,
} from 'recharts';
import {
  Users, Heart, FileText, TrendingUp, Gift, AlertTriangle,
  ArrowUpRight, ArrowDownRight, DollarSign, Star,
} from 'lucide-react';

interface DashboardMetrics {
  overview: {
    activeClients: number;
    totalPets: number;
    activeContracts: number;
    pendingRenewals: number;
    pendingRedemptions: number;
    reserveTotal: number;
    totalPointsGenerated: number;
    totalPointsRedeemed: number;
  };
  thisMonth: { points: number; revenue: number };
  lastMonth: { points: number; revenue: number };
  charts: {
    pointsTrend: { month: string; points: number }[];
    revenueTrend: { month: string; revenue: number }[];
    contractsByStatus: { status: string; _count: number }[];
  };
}

function MetricCard({
  title, value, subtitle, icon: Icon, trend, color = 'blue',
}: {
  title: string; value: string; subtitle?: string; icon: any; trend?: { value: number; positive: boolean }; color?: 'blue' | 'gold' | 'green' | 'orange';
}) {
  const colors = {
    blue: 'bg-primary/10 text-primary',
    gold: 'bg-gold/10 text-yellow-600',
    green: 'bg-success/10 text-success',
    orange: 'bg-warning/10 text-warning',
  };

  return (
    <div className="metric-card">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-xl ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trend.positive ? 'text-success' : 'text-danger'}`}>
            {trend.positive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            {Math.abs(trend.value).toFixed(1)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-muted-foreground mt-1">{title}</p>
      {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
    </div>
  );
}

const CHART_COLORS = ['#1E3A8A', '#D4AF37', '#16A34A', '#F59E0B'];

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [activity, setActivity] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<{ data: DashboardMetrics }>('/dashboard/metrics'),
      api.get<{ data: any }>('/dashboard/activity'),
    ]).then(([m, a]) => {
      setMetrics(m.data);
      setActivity(a.data);
    }).finally(() => setLoading(false));
  }, []);

  const revenueTrend = metrics
    ? ((metrics.thisMonth.revenue - metrics.lastMonth.revenue) / (metrics.lastMonth.revenue || 1)) * 100
    : 0;
  const pointsTrend = metrics
    ? ((metrics.thisMonth.points - metrics.lastMonth.points) / (metrics.lastMonth.points || 1)) * 100
    : 0;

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
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Visão geral do programa de fidelidade</p>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Clientes ativos"
            value={String(metrics?.overview.activeClients ?? 0)}
            icon={Users}
            color="blue"
          />
          <MetricCard
            title="Pets cadastrados"
            value={String(metrics?.overview.totalPets ?? 0)}
            icon={Heart}
            color="gold"
          />
          <MetricCard
            title="Contratos ativos"
            value={String(metrics?.overview.activeContracts ?? 0)}
            subtitle={`${metrics?.overview.pendingRenewals ?? 0} renovações pendentes`}
            icon={FileText}
            color="green"
          />
          <MetricCard
            title="Resgates pendentes"
            value={String(metrics?.overview.pendingRedemptions ?? 0)}
            icon={Gift}
            color="orange"
          />
        </div>

        {/* Financial Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard
            title="Receita este mês"
            value={formatCurrency(metrics?.thisMonth.revenue ?? 0)}
            subtitle={`vs. ${formatCurrency(metrics?.lastMonth.revenue ?? 0)} mês anterior`}
            icon={DollarSign}
            color="blue"
            trend={{ value: revenueTrend, positive: revenueTrend >= 0 }}
          />
          <MetricCard
            title="Pontos gerados este mês"
            value={formatPoints(metrics?.thisMonth.points ?? 0)}
            subtitle={`vs. ${formatPoints(metrics?.lastMonth.points ?? 0)} mês anterior`}
            icon={TrendingUp}
            color="gold"
            trend={{ value: pointsTrend, positive: pointsTrend >= 0 }}
          />
          <MetricCard
            title="Fundo de reserva total"
            value={formatPoints(metrics?.overview.reserveTotal ?? 0)}
            subtitle="Saldo acumulado em fundo"
            icon={Star}
            color="green"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Trend */}
          <div className="card-premium p-6 lg:col-span-2">
            <h3 className="font-semibold text-slate-900 mb-1">Receita Mensal</h3>
            <p className="text-xs text-muted-foreground mb-5">Últimos 6 meses</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={metrics?.charts.revenueTrend}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E3A8A" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#1E3A8A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: any) => [formatCurrency(v), 'Receita']} contentStyle={{ border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="revenue" stroke="#1E3A8A" strokeWidth={2} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Contracts by Status */}
          <div className="card-premium p-6">
            <h3 className="font-semibold text-slate-900 mb-1">Contratos por Status</h3>
            <p className="text-xs text-muted-foreground mb-5">Distribuição atual</p>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={metrics?.charts.contractsByStatus.map((c) => ({ name: getStatusLabel(c.status), value: c._count }))}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {metrics?.charts.contractsByStatus.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12px' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Points Trend */}
        <div className="card-premium p-6">
          <h3 className="font-semibold text-slate-900 mb-1">Pontos Gerados</h3>
          <p className="text-xs text-muted-foreground mb-5">Últimos 6 meses</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={metrics?.charts.pointsTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: any) => [formatPoints(v), 'Pontos']} contentStyle={{ border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '12px' }} />
              <Bar dataKey="points" radius={[6, 6, 0, 0]}>
                {metrics?.charts.pointsTrend.map((_, i) => (
                  <Cell key={i} fill={i === (metrics?.charts.pointsTrend.length ?? 0) - 1 ? '#D4AF37' : '#1E3A8A'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Payments */}
          <div className="card-premium">
            <div className="px-6 py-4 border-b border-border/50">
              <h3 className="font-semibold text-slate-900">Pagamentos Recentes</h3>
            </div>
            <div className="divide-y divide-border/50">
              {activity?.recentPayments?.map((p: any) => (
                <div key={p.id} className="px-6 py-3 flex items-center justify-between hover:bg-muted/30 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{p.contract?.client?.name}</p>
                    <p className="text-xs text-muted-foreground">{p.pet?.name} · {new Date(p.confirmedAt).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-success">{formatCurrency(Number(p.amount))}</p>
                    <p className="text-xs text-muted-foreground">+{p.pointsAvailable} pts</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Redemptions */}
          <div className="card-premium">
            <div className="px-6 py-4 border-b border-border/50">
              <h3 className="font-semibold text-slate-900">Resgates Recentes</h3>
            </div>
            <div className="divide-y divide-border/50">
              {activity?.recentRedemptions?.map((r: any) => (
                <div key={r.id} className="px-6 py-3 flex items-center justify-between hover:bg-muted/30 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{r.pet?.client?.name}</p>
                    <p className="text-xs text-muted-foreground">{r.service?.name}</p>
                  </div>
                  <div className="text-right">
                    <span className={getStatusClass(r.status)}>{getStatusLabel(r.status)}</span>
                    <p className="text-xs text-muted-foreground mt-1">{r.pointsUsed} pts</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
