import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTrip, updateTrip } from '../services/api';
import { Trip } from '../types';
import { X, Sparkles, MapPin, DollarSign } from 'lucide-react';

interface NewTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  tripToEdit?: Trip | null;
}

export const NewTripModal: React.FC<NewTripModalProps> = ({
  isOpen,
  onClose,
  tripToEdit,
}) => {
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [daysCount, setDaysCount] = useState(5);
  const [budgetTotal, setBudgetTotal] = useState(2500);
  const [travelerType, setTravelerType] = useState('Pareja');
  const [travelersCount, setTravelersCount] = useState(2);
  const [coverImage, setCoverImage] = useState(
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80'
  );

  useEffect(() => {
    if (tripToEdit) {
      setTitle(tripToEdit.title);
      setDestination(tripToEdit.destination);
      setStartDate(tripToEdit.startDate || '');
      setEndDate(tripToEdit.endDate || '');
      setDaysCount(tripToEdit.daysCount);
      setBudgetTotal(tripToEdit.budgetTotal);
      setTravelerType(tripToEdit.travelerType);
      setTravelersCount(tripToEdit.travelersCount);
      setCoverImage(
        tripToEdit.coverImage ||
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80'
      );
    } else {
      setTitle('');
      setDestination('');
      setStartDate('');
      setEndDate('');
      setDaysCount(5);
      setBudgetTotal(2500);
      setTravelerType('Pareja');
      setTravelersCount(2);
      setCoverImage(
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80'
      );
    }
  }, [tripToEdit, isOpen]);

  const createMutation = useMutation({
    mutationFn: createTrip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      onClose();
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateTrip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['trip'] });
      onClose();
    },
  });

  if (!isOpen) return null;

  const formatDateLabel = (dateStr: string, includeYear: boolean = false) => {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d.getTime())) return dateStr;
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    const formatted = `${d.getDate()} de ${months[d.getMonth()]}`;
    return includeYear ? `${formatted}, ${d.getFullYear()}` : formatted;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !destination) return;

    if (tripToEdit) {
      updateMutation.mutate({
        ...tripToEdit,
        title,
        destination,
        startDate: formatDateLabel(startDate) || tripToEdit.startDate,
        endDate: formatDateLabel(endDate, true) || tripToEdit.endDate,
        daysCount: Number(daysCount),
        coverImage,
        travelersCount: Number(travelersCount),
        travelerType,
        budgetTotal: Number(budgetTotal),
      });
    } else {
      createMutation.mutate({
        title,
        destination,
        startDate: formatDateLabel(startDate) || '15 de Mayo',
        endDate: formatDateLabel(endDate, true) || '22 de Mayo, 2026',
        daysCount: Number(daysCount),
        coverImage,
        status: 'upcoming',
        travelersCount: Number(travelersCount),
        travelerType,
        budgetTotal: Number(budgetTotal),
        currency: '€',
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-[#fbf9f5] border border-[#c2c9b8] rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#eae8e4] text-[#42493c] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-[#ff9e7c]/20 text-[#a43c12] rounded-2xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1b1c1a]">
              {tripToEdit ? 'Editar Viaje' : 'Planificar Nuevo Viaje'}
            </h2>
            <p className="text-sm text-[#77574d]">
              {tripToEdit
                ? 'Modifica los detalles de tu aventura'
                : 'Define tu próxima aventura con VacaVibes'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">
              Nombre del Viaje
            </label>
            <input
              type="text"
              required
              placeholder="ej. Escapada a Santorini"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#3d6922] focus:ring-1 focus:ring-[#3d6922]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">
              Destino
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#77574d] absolute left-3.5 top-3" />
              <input
                type="text"
                required
                placeholder="ej. Santorini, Grecia"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#3d6922] focus:ring-1 focus:ring-[#3d6922]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">
                Fecha de Inicio
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => {
                    const start = e.target.value;
                    setStartDate(start);
                    if (start && endDate) {
                      const diffTime = Math.abs(new Date(endDate + 'T00:00:00').getTime() - new Date(start + 'T00:00:00').getTime());
                      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
                      if (!isNaN(diffDays) && diffDays > 0) setDaysCount(diffDays);
                    }
                  }}
                  className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3d6922] cursor-pointer"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">
                Fecha de Fin
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => {
                    const end = e.target.value;
                    setEndDate(end);
                    if (startDate && end) {
                      const diffTime = Math.abs(new Date(end + 'T00:00:00').getTime() - new Date(startDate + 'T00:00:00').getTime());
                      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
                      if (!isNaN(diffDays) && diffDays > 0) setDaysCount(diffDays);
                    }
                  }}
                  className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3d6922] cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">
                Presupuesto Estimado (€)
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-[#77574d] absolute left-3.5 top-3" />
                <input
                  type="number"
                  value={budgetTotal}
                  onChange={(e) => setBudgetTotal(Number(e.target.value))}
                  className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-[#3d6922]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">
                Tipo de Viajero
              </label>
              <select
                value={travelerType}
                onChange={(e) => setTravelerType(e.target.value)}
                className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#3d6922]"
              >
                <option value="Pareja">Pareja</option>
                <option value="Solo">Solo</option>
                <option value="Amigos">Amigos</option>
                <option value="Familia">Familia</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">
              URL Imagen de Portada (Opcional)
            </label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-4 py-2.5 text-xs text-[#42493c] focus:outline-none focus:border-[#3d6922]"
            />
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-full border border-[#c2c9b8] text-sm font-bold text-[#77574d] hover:bg-[#eae8e4] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 py-3 px-4 bg-[#3d6922] hover:bg-[#2f531a] text-white rounded-full text-sm font-bold shadow-md transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isPending
                ? 'Guardando...'
                : tripToEdit
                ? 'Guardar Cambios'
                : 'Crear Viaje'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
