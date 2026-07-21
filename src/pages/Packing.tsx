import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchPackingList, togglePackingItem, addPackingItem } from '../services/api';
import { PackingItem } from '../types';
import { CheckSquare, Square, Plus, Sparkles, Luggage } from 'lucide-react';

export const Packing: React.FC = () => {
  const queryClient = useQueryClient();
  const [newItemName, setNewItemName] = useState('');
  const [category, setCategory] = useState('Ropa');

  const { data: items, isLoading } = useQuery<PackingItem[]>({
    queryKey: ['packing', 'trip-1'],
    queryFn: () => fetchPackingList('trip-1'),
  });

  const toggleMutation = useMutation({
    mutationFn: togglePackingItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packing', 'trip-1'] });
    },
  });

  const addMutation = useMutation({
    mutationFn: addPackingItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packing', 'trip-1'] });
      setNewItemName('');
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName) return;
    addMutation.mutate({
      tripId: 'trip-1',
      name: newItemName,
      category,
    });
  };

  const packingItems: PackingItem[] = items || [];
  const packedCount = packingItems.filter((i: PackingItem) => i.packed).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#c2c9b8]/30 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 bg-[#ff9e7c]/20 text-[#842800] rounded-full text-xs font-bold">
            Organizador Coqueto
          </span>
          <h1 className="font-display text-3xl sm:text-4xl text-[#1b1c1a] font-bold mt-2">
            Lista de Equipaje
          </h1>
          <p className="text-sm text-[#77574d]">
            Asegúrate de llevar todo para tu viaje a Positano.
          </p>
        </div>

        <div className="bg-[#f5f3ef] px-5 py-3 rounded-2xl border border-[#c2c9b8]/40 text-center">
          <p className="text-xs font-bold text-[#77574d]">Empacado</p>
          <p className="font-display text-2xl font-bold text-[#3d6922]">
            {packedCount} / {packingItems.length}
          </p>
        </div>
      </div>

      {/* Add item inline */}
      <form onSubmit={handleAdd} className="bg-white p-4 rounded-3xl border border-[#c2c9b8]/40 flex gap-3">
        <input
          type="text"
          placeholder="Añadir elemento al equipaje..."
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          className="flex-1 bg-[#f5f3ef] border border-transparent focus:border-[#3d6922] rounded-full px-4 py-2.5 text-sm focus:outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-[#f5f3ef] border border-transparent rounded-full px-3 py-2.5 text-xs font-bold text-[#42493c]"
        >
          <option value="Ropa">Ropa</option>
          <option value="Documentos">Documentos</option>
          <option value="Aseo">Aseo</option>
          <option value="Tech">Tech</option>
          <option value="Accesorios">Accesorios</option>
        </select>
        <button
          type="submit"
          className="py-2.5 px-5 bg-[#3d6922] text-white rounded-full text-xs font-bold flex items-center gap-1 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Añadir</span>
        </button>
      </form>

      {/* Items list */}
      <div className="bg-white p-6 rounded-3xl border border-[#c2c9b8]/30 shadow-xs space-y-3">
        {isLoading ? (
          <div className="py-8 text-center text-[#77574d]">Cargando lista...</div>
        ) : (
          packingItems.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleMutation.mutate(item.id)}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f5f3ef]/50 hover:bg-[#f5f3ef] transition-colors cursor-pointer border border-[#c2c9b8]/20"
            >
              <div className="flex items-center gap-3">
                {item.packed ? (
                  <CheckSquare className="w-5 h-5 text-[#3d6922]" />
                ) : (
                  <Square className="w-5 h-5 text-[#77574d]" />
                )}
                <span
                  className={`text-sm font-semibold ${
                    item.packed ? 'line-through text-[#77574d]' : 'text-[#1b1c1a]'
                  }`}
                >
                  {item.name}
                </span>
              </div>

              <span className="text-[11px] font-bold px-2.5 py-1 bg-white rounded-full border border-[#c2c9b8]/30 text-[#77574d]">
                {item.category}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
