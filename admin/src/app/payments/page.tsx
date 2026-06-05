'use client';

import { useState } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { api } from '@/lib/api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CreditCard, CheckCircle, AlertCircle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const schema = z.object({
  contractId: z.string().uuid('ID inválido'),
  petId: z.string().uuid('ID inválido'),
  amount: z.coerce.number().positive('Valor deve ser positivo'),
  paymentDate: z.string().min(1, 'Obrigatório'),
  referenceMonth: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function PaymentsPage() {
  const [success, setSuccess] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { paymentDate: new Date().toISOString().split('T')[0] },
  });

  const amount = watch('amount') || 0;
  const available = Math.floor(amount * 0.8);
  const reserve = Math.floor(amount) - available;

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError('');
    setSuccess(null);
    try {
      const res = await api.post<{ data: any }>('/points/payments', data);
      setSuccess(res.data);
      reset();
    } catch (err: any) {
      setError(err.message ?? 'Erro ao confirmar pagamento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Confirmar Pagamento</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Registre um pagamento realizado externamente e gere os pontos automaticamente
          </p>
        </div>

        {/* Success */}
        {success && (
          <div className="card-premium p-5 border-success/30 bg-success/5">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-success">Pagamento confirmado!</p>
                <p className="text-sm text-slate-600 mt-1">
                  <strong>{success.availablePoints}</strong> pontos adicionados ao saldo disponível<br />
                  <strong>{success.reservePoints}</strong> pontos ao fundo de reserva<br />
                  <strong>Total gerado: {success.pointsGenerated}</strong> pontos
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-4 rounded-xl bg-danger/10 text-danger text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="card-premium p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">ID do Contrato *</label>
                <input
                  {...register('contractId')}
                  placeholder="uuid do contrato"
                  className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono"
                />
                {errors.contractId && <p className="text-xs text-danger mt-1">{errors.contractId.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">ID do Pet *</label>
                <input
                  {...register('petId')}
                  placeholder="uuid do pet"
                  className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono"
                />
                {errors.petId && <p className="text-xs text-danger mt-1">{errors.petId.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Valor pago (R$) *</label>
                <input
                  {...register('amount')}
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0,00"
                  className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
                {errors.amount && <p className="text-xs text-danger mt-1">{errors.amount.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Data do pagamento *</label>
                <input
                  {...register('paymentDate')}
                  type="date"
                  className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Mês de referência</label>
              <input
                {...register('referenceMonth')}
                placeholder="Ex: Janeiro/2025"
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Observações</label>
              <textarea
                {...register('notes')}
                rows={3}
                placeholder="Informações adicionais sobre este pagamento..."
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              />
            </div>

            {/* Preview */}
            {amount > 0 && (
              <div className="rounded-xl bg-muted/60 border border-border p-4">
                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">Preview de pontos</p>
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{Math.floor(amount)}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Total gerado</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-success">{available}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Disponível (80%)</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gold">{reserve}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Reserva (20%)</p>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-brand text-white font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-60 shadow-lg shadow-primary/20"
            >
              <CreditCard className="w-4 h-4" />
              {loading ? 'Confirmando...' : 'Confirmar Pagamento e Gerar Pontos'}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
