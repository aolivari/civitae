import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchExpenses, addExpense, fetchTripById } from '../services/api';
import { ExpenseCategory, Expense } from '../types';

import {
  CreditCard,
  TrendingUp,
  Plus,
  Hotel,
  Plane,
  Utensils,
  Compass,
  PieChart,
  CheckCircle,
  Receipt,
  DollarSign
} from 'lucide-react';

export const Budget: React.FC = () => {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form state
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Gastronomía & Restaurantes');
  const [amount, setAmount] = useState(75);
  const [paidBy, setPaidBy] = useState('Alex');

  const { data: trip } = useQuery({
    queryKey: ['trip', 'trip-1'],
    queryFn: () => fetchTripById('trip-1'),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['expenses', 'trip-1'],
    queryFn: () => fetchExpenses('trip-1'),
  });

  const mutation = useMutation({
    mutationFn: addExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses', 'trip-1'] });
      setIsAddOpen(false);
      setDescription('');
    },
  });

  const categories: ExpenseCategory[] = data?.categories || [];
  const expenses: Expense[] = data?.expenses || [];

  const totalSpent = categories.reduce((acc: number, c: ExpenseCategory) => acc + c.spent, 0);
  const totalAllocated = categories.reduce((acc: number, c: ExpenseCategory) => acc + c.allocated, 0);
  const totalBudget = trip?.budgetTotal || 3400;

  const getCategoryIcon = (name: string) => {
    switch (name) {
      case 'Hotel':
        return Hotel;
      case 'Plane':
        return Plane;
      case 'Utensils':
        return Utensils;
      default:
        return Compass;
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;
    mutation.mutate({
      tripId: 'trip-1',
      description,
      category,
      amount: Number(amount),
      date: '16 May',
      paidBy,
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#c2c9b8]/30 shadow-xs">
        <div>
          <span className="px-3 py-1 bg-[#ff9e7c]/20 text-[#842800] rounded-full text-xs font-bold">
            Control de Gastos
          </span>
          <h1 className="font-display text-3xl sm:text-4xl text-[#1b1c1a] font-bold mt-2">
            Presupuesto y Desglose
          </h1>
          <p className="text-sm text-[#77574d]">
            Gestiona los gastos de tu viaje a {trip?.destination || 'Positano'} en tiempo real.
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="py-3 px-6 bg-[#3d6922] hover:bg-[#2f531a] text-white rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Gasto</span>
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-[#c2c9b8]/40 shadow-xs space-y-2">
          <p className="text-xs font-bold text-[#77574d] uppercase tracking-wider">
            Presupuesto Total
          </p>
          <p className="font-display text-3xl font-bold text-[#1b1c1a]">
            €{totalBudget.toLocaleString()}
          </p>
          <p className="text-xs text-[#3d6922] font-semibold">Fondo inicial asignado</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-[#c2c9b8]/40 shadow-xs space-y-2">
          <p className="text-xs font-bold text-[#77574d] uppercase tracking-wider">
            Total Gastado
          </p>
          <p className="font-display text-3xl font-bold text-[#3d6922]">
            €{totalSpent.toLocaleString()}
          </p>

          {/* Progress bar */}
          <div className="w-full bg-[#f5f3ef] h-2 rounded-full overflow-hidden mt-2">
            <div
              className="bg-[#3d6922] h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (totalSpent / totalBudget) * 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-[#c2c9b8]/40 shadow-xs space-y-2">
          <p className="text-xs font-bold text-[#77574d] uppercase tracking-wider">
            Disponible
          </p>
          <p className="font-display text-3xl font-bold text-[#a43c12]">
            €{(totalBudget - totalSpent).toLocaleString()}
          </p>
          <p className="text-xs text-[#77574d] font-semibold">
            {Math.round(((totalBudget - totalSpent) / totalBudget) * 100)}% sin ejecutar
          </p>
        </div>
      </div>

      {/* Category Breakdown Progress */}
      <section className="bg-white p-6 sm:p-8 rounded-3xl border border-[#c2c9b8]/30 shadow-xs space-y-6">
        <div className="flex items-center gap-2">
          <PieChart className="w-5 h-5 text-[#3d6922]" />
          <h3 className="font-display text-xl font-bold text-[#1b1c1a]">
            Desglose por Categorías
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((cat) => {
            const Icon = getCategoryIcon(cat.iconName);
            const percentage = Math.round((cat.spent / cat.allocated) * 100);

            return (
              <div
                key={cat.category}
                className="p-4 rounded-2xl bg-[#f5f3ef] border border-[#c2c9b8]/30 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-xs"
                      style={{ backgroundColor: cat.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#1b1c1a]">{cat.category}</h4>
                      <p className="text-xs text-[#77574d]">
                        €{cat.spent} de €{cat.allocated} asignados
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-extrabold text-[#1b1c1a] px-2.5 py-1 bg-white rounded-full border border-[#c2c9b8]/40">
                    {percentage}%
                  </span>
                </div>

                <div className="w-full bg-white h-2.5 rounded-full overflow-hidden border border-[#c2c9b8]/20">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, percentage)}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Expenses History List */}
      <section className="bg-white p-6 sm:p-8 rounded-3xl border border-[#c2c9b8]/30 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#a43c12]" />
            <h3 className="font-display text-xl font-bold text-[#1b1c1a]">
              Historial de Gastos Registrados ({expenses.length})
            </h3>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="text-xs font-bold text-[#3d6922] hover:underline"
          >
            + Añadir ticket
          </button>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-[#77574d] animate-pulse">
            Cargando transacciones...
          </div>
        ) : (
          <div className="divide-y divide-[#f5f3ef]">
            {expenses.map((exp) => (
              <div key={exp.id} className="py-3.5 flex items-center justify-between gap-4 hover:bg-[#f5f3ef]/30 px-2 rounded-xl transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#ff9e7c]/20 text-[#842800] flex items-center justify-center text-xs font-bold">
                    €
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#1b1c1a]">{exp.description}</h4>
                    <p className="text-xs text-[#77574d]">
                      {exp.category} • Pagado por <span className="font-semibold text-[#1b1c1a]">{exp.paidBy}</span>
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-bold text-sm text-[#3d6922]">€{exp.amount}</p>
                  <p className="text-[11px] text-[#77574d]">{exp.date}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Add Expense Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-[#fbf9f5] border border-[#c2c9b8] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <h3 className="font-display text-xl font-bold text-[#1b1c1a] mb-4">
              Registrar Nuevo Gasto
            </h3>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#42493c] mb-1">Concepto / Descripción</label>
                <input
                  type="text"
                  required
                  placeholder="ej. Cena de mariscos La Sponda"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-4 py-2 text-sm focus:outline-none focus:border-[#3d6922]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#42493c] mb-1">Monto (€)</label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-4 py-2 text-sm focus:outline-none focus:border-[#3d6922]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#42493c] mb-1">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-3 py-2 text-sm focus:outline-none focus:border-[#3d6922]"
                  >
                    <option value="Alojamiento">Alojamiento</option>
                    <option value="Vuelos & Transporte">Vuelos & Transporte</option>
                    <option value="Gastronomía & Restaurantes">Gastronomía & Restaurantes</option>
                    <option value="Excursiones & Experiencias">Excursiones & Experiencias</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#42493c] mb-1">Pagado Por</label>
                <input
                  type="text"
                  value={paidBy}
                  onChange={(e) => setPaidBy(e.target.value)}
                  className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-4 py-2 text-sm focus:outline-none focus:border-[#3d6922]"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-[#c2c9b8] text-xs font-bold text-[#77574d]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="flex-1 py-2.5 bg-[#3d6922] text-white rounded-full text-xs font-bold shadow-md"
                >
                  {mutation.isPending ? 'Guardando...' : 'Guardar Gasto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
