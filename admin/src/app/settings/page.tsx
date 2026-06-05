'use client';

import AdminLayout from '@/components/layout/AdminLayout';
import { useAuthStore } from '@/stores/auth.store';
import { Settings, User, Shield, Bell, Database } from 'lucide-react';

function Section({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="card-premium overflow-hidden">
      <div className="px-6 py-4 border-b border-border/50 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10"><Icon className="w-4 h-4 text-primary" /></div>
        <h3 className="font-semibold text-slate-900">{title}</h3>
      </div>
      <div className="p-6 space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      <input
        defaultValue={value}
        className="w-full px-4 py-2.5 rounded-xl border border-border bg-muted/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
      />
      {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
    </div>
  );
}

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Configurações</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie as configurações do sistema</p>
        </div>

        <Section title="Minha Conta" icon={User}>
          <Field label="Nome completo" value={user?.name ?? ''} />
          <Field label="Email" value={user?.email ?? ''} />
          <Field label="Cargo" value={user?.role ?? ''} hint="Apenas o Super Admin pode alterar permissões." />
          <button className="px-4 py-2.5 rounded-xl bg-gradient-brand text-white text-sm font-semibold hover:opacity-90">
            Salvar Alterações
          </button>
        </Section>

        <Section title="Regras do Programa" icon={Shield}>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Pontos por R$ 1,00" value="1" hint="1 real = 1 ponto" />
            <Field label="% Disponível" value="80%" hint="Do total gerado" />
            <Field label="% Fundo de Reserva" value="20%" hint="Do total gerado" />
            <Field label="Bônus de Renovação" value="5%" hint="Sobre o fundo de reserva" />
            <Field label="Desconto Fidelidade" value="20%" hint="Em serviços elegíveis" />
            <Field label="Vigência do Contrato" value="12 meses" hint="Duração padrão" />
          </div>
          <div className="p-3 rounded-lg bg-warning/10 text-warning text-xs">
            ⚠️ Alterações nas regras de pontos afetam novos contratos. Contratos existentes mantêm as regras vigentes.
          </div>
        </Section>

        <Section title="Notificações" icon={Bell}>
          {[
            { label: 'Alertar sobre contratos próximos ao vencimento', days: '30 dias antes' },
            { label: 'Notificar clientes sobre novos pontos', days: 'Em tempo real' },
            { label: 'Lembrete de renovação', days: '15 dias antes' },
          ].map(({ label, days }) => (
            <div key={label} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
              <div>
                <p className="text-sm font-medium text-slate-900">{label}</p>
                <p className="text-xs text-muted-foreground">{days}</p>
              </div>
              <div className="w-10 h-6 bg-success rounded-full relative cursor-pointer">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
              </div>
            </div>
          ))}
        </Section>

        <Section title="Sistema" icon={Database}>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/60">
              <span className="text-sm text-slate-700">Versão da API</span>
              <span className="text-xs font-mono bg-white px-2 py-1 rounded border">v1.0.0</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/60">
              <span className="text-sm text-slate-700">Banco de Dados</span>
              <span className="badge-active">Conectado</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/60">
              <span className="text-sm text-slate-700">Ambiente</span>
              <span className="text-xs font-mono bg-white px-2 py-1 rounded border">production</span>
            </div>
          </div>
        </Section>
      </div>
    </AdminLayout>
  );
}
