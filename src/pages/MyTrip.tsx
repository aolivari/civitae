import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchTripById,
  fetchItinerary,
  toggleItineraryItem,
  addItineraryItem,
  updateItineraryItem,
  deleteItineraryItem
} from '../services/api';
import { Trip, ItineraryItem, ItineraryCategory } from '../types';
import {
  Calendar,
  MapPin,
  Clock,
  Plus,
  CheckCircle2,
  Circle,
  Plane,
  Hotel,
  Utensils,
  Camera,
  Car,
  CloudSun,
  Sparkles,
  Info,
  DollarSign,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export const MyTrip: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedDay, setSelectedDay] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItineraryItem | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const scrollDays = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -250 : 250;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Form states
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('12:00 PM');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<ItineraryCategory>('activity');
  const [cost, setCost] = useState(50);
  const [description, setDescription] = useState('');

  const { data: trip } = useQuery<Trip | undefined>({
    queryKey: ['trip', 'trip-1'],
    queryFn: () => fetchTripById('trip-1'),
  });

  const { data: itineraryItems, isLoading } = useQuery<ItineraryItem[]>({
    queryKey: ['itinerary', 'trip-1'],
    queryFn: () => fetchItinerary('trip-1'),
  });

  const toggleMutation = useMutation({
    mutationFn: toggleItineraryItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['itinerary', 'trip-1'] });
    },
  });

  const addMutation = useMutation({
    mutationFn: addItineraryItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['itinerary'] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['trip'] });
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      setIsAddOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateItineraryItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['itinerary'] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['trip'] });
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      setIsAddOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteItineraryItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['itinerary'] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['trip'] });
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
    },
  });

  const resetForm = () => {
    setEditingItem(null);
    setTitle('');
    setTime('12:00 PM');
    setLocation('');
    setCategory('activity');
    setCost(50);
    setDescription('');
  };

  const handleStartCreate = () => {
    resetForm();
    setIsAddOpen(true);
  };

  const handleStartEdit = (item: ItineraryItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setTime(item.time);
    setLocation(item.location || '');
    setCategory(item.category);
    setCost(item.cost || 0);
    setDescription(item.description || '');
    setIsAddOpen(true);
  };

  const dayItems: ItineraryItem[] = (itineraryItems || []).filter(
    (item: ItineraryItem) => item.dayNumber === selectedDay
  );

  const getCategoryBadge = (cat: ItineraryCategory) => {
    switch (cat) {
      case 'flight':
        return { label: 'Vuelo', bg: 'bg-[#77574d]/15 text-[#77574d]', icon: Plane };
      case 'lodging':
        return { label: 'Alojamiento', bg: 'bg-[#3d6922]/15 text-[#3d6922]', icon: Hotel };
      case 'food':
        return { label: 'Gastronomía', bg: 'bg-[#a43c12]/15 text-[#a43c12]', icon: Utensils };
      case 'transport':
        return { label: 'Transporte', bg: 'bg-[#77574d]/15 text-[#77574d]', icon: Car };
      default:
        return { label: 'Actividad', bg: 'bg-[#93c572]/20 text-[#27520b]', icon: Camera };
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    if (editingItem) {
      updateMutation.mutate({
        ...editingItem,
        title,
        time: time || '12:00 PM',
        location,
        category,
        cost: Number(cost),
        description,
      });
    } else {
      addMutation.mutate({
        tripId: trip?.id || 'trip-1',
        dayNumber: selectedDay,
        time: time || '12:00 PM',
        title,
        description,
        location,
        category,
        cost: Number(cost),
        completed: false,
      });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#c2c9b8]/30 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-[#93c572]/25 text-[#27520b] rounded-full text-xs font-bold">
              En Planificación
            </span>
            <span className="text-xs text-[#77574d] font-semibold flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#3d6922]" />
              {trip?.startDate ? `${trip.startDate} - ${trip.endDate} (${trip.daysCount} Días)` : '15 de Mayo - 22 de Mayo (7 Días)'}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#1b1c1a] font-bold">
            {trip?.title || 'Escapada en la Costa Amalfitana'}
          </h1>
          <p className="flex items-center gap-1.5 text-sm font-semibold text-[#77574d] mt-1">
            <MapPin className="w-4 h-4 text-[#3d6922]" />
            {trip?.destination || 'Positano, Italia'}
          </p>
        </div>

        <button
          onClick={handleStartCreate}
          className="py-3 px-6 bg-[#3d6922] hover:bg-[#2f531a] text-white rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Añadir Actividad</span>
        </button>
      </div>

      {/* Day Selector Tabs with Scroll Arrows */}
      <div className="relative flex items-center gap-2">
        <button
          onClick={() => scrollDays('left')}
          className="p-2.5 bg-[#93c572]/20 hover:bg-[#93c572]/40 text-[#27520b] border border-[#93c572]/40 rounded-full shadow-xs shrink-0 cursor-pointer transition-all active:scale-90"
          title="Días anteriores"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          ref={scrollRef}
          className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none scroll-smooth flex-1"
        >
          {Array.from({ length: trip?.daysCount || 7 }, (_, i) => i + 1).map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                selectedDay === day
                  ? 'bg-[#3d6922] text-white shadow-md scale-105'
                  : 'bg-white border border-[#c2c9b8]/50 text-[#42493c] hover:bg-[#f5f3ef]'
              }`}
            >
              Día {day}
            </button>
          ))}
        </div>

        <button
          onClick={() => scrollDays('right')}
          className="p-2.5 bg-[#93c572]/20 hover:bg-[#93c572]/40 text-[#27520b] border border-[#93c572]/40 rounded-full shadow-xs shrink-0 cursor-pointer transition-all active:scale-90"
          title="Días siguientes"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Main Split View: Timeline vs Side Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Dotted Timeline */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#1b1c1a]">
              Itinerario del Día {selectedDay}
            </h3>
            <span className="text-xs text-[#77574d] font-semibold">
              {dayItems.length} actividades programadas
            </span>
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-[#77574d] animate-pulse">
              Cargando actividades del día...
            </div>
          ) : dayItems.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-dashed border-[#c2c9b8] text-center space-y-3">
              <Sparkles className="w-8 h-8 text-[#93c572] mx-auto" />
              <p className="font-display text-lg font-bold text-[#1b1c1a]">¡Día libre en el itinerario!</p>
              <p className="text-xs text-[#77574d]">Añade actividades, reservas de restaurante o excursiones.</p>
              <button
                onClick={handleStartCreate}
                className="py-2.5 px-5 bg-[#93c572] text-[#27520b] font-bold text-xs rounded-full inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar actividad</span>
              </button>
            </div>
          ) : (
            <div className="relative pl-6 space-y-6">
              {/* Dotted Vertical Connector Line */}
              <div className="timeline-connector absolute left-2.5 top-3 bottom-3" />

              {dayItems.map((item) => {
                const badge = getCategoryBadge(item.category);
                const BadgeIcon = badge.icon;

                return (
                  <div
                    key={item.id}
                    className={`relative bg-white rounded-3xl p-5 border transition-all shadow-xs hover:shadow-md ${
                      item.completed
                        ? 'border-[#93c572]/50 bg-[#f5f3ef]/40 opacity-80'
                        : 'border-[#c2c9b8]/40'
                    }`}
                  >
                    {/* Dotted Node Bullet */}
                    <button
                      onClick={() => toggleMutation.mutate(item.id)}
                      className="absolute -left-6 top-6 bg-white rounded-full p-0.5 shadow-sm text-[#3d6922] transition-transform active:scale-90 cursor-pointer"
                    >
                      {item.completed ? (
                        <CheckCircle2 className="w-5 h-5 fill-[#93c572] text-white" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#77574d]" />
                      )}
                    </button>

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 ${badge.bg}`}
                          >
                            <BadgeIcon className="w-3.5 h-3.5" />
                            {badge.label}
                          </span>
                          <span className="text-xs font-bold text-[#77574d] flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#3d6922]" />
                            {item.time}
                          </span>
                        </div>

                        <h4
                          className={`font-display text-lg font-bold text-[#1b1c1a] ${
                            item.completed ? 'line-through text-[#77574d]' : ''
                          }`}
                        >
                          {item.title}
                        </h4>

                        {item.description && (
                          <p className="text-xs text-[#42493c] leading-relaxed">
                            {item.description}
                          </p>
                        )}

                        {item.location && (
                          <p className="flex items-center gap-1 text-[11px] font-semibold text-[#77574d]">
                            <MapPin className="w-3 h-3 text-[#3d6922]" />
                            {item.location}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-start">
                        {item.cost ? (
                          <span className="text-sm font-bold text-[#3d6922] bg-[#93c572]/15 px-3 py-1 rounded-full shrink-0">
                            €{item.cost}
                          </span>
                        ) : null}

                        {/* Action Edit & Delete Buttons */}
                        <div className="flex items-center gap-1 border-l border-[#c2c9b8]/40 pl-2">
                          <button
                            onClick={() => handleStartEdit(item)}
                            title="Editar actividad"
                            className="p-1.5 text-[#77574d] hover:text-[#3d6922] hover:bg-[#eae8e4] rounded-full transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('¿Estás seguro de eliminar esta actividad?')) {
                                deleteMutation.mutate(item.id);
                              }
                            }}
                            title="Eliminar actividad"
                            className="p-1.5 text-[#77574d] hover:text-red-600 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column Widgets */}
        <div className="lg:col-span-4 space-y-6">
          {/* Weather Widget */}
          <div className="bg-gradient-to-br from-[#93c572]/20 to-[#ff9e7c]/20 p-6 rounded-3xl border border-[#c2c9b8]/40 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#3d6922]">
                <CloudSun className="w-6 h-6" />
                <span className="font-display font-bold text-sm">Clima en Positano</span>
              </div>
              <span className="text-xs font-bold text-[#77574d]">Mayo 2026</span>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <span className="text-3xl font-display font-bold text-[#1b1c1a]">24°C</span>
                <p className="text-xs text-[#77574d] font-semibold">Soleado & Templado</p>
              </div>
              <div className="text-right text-xs text-[#42493c] space-y-1">
                <p>Humedad: 62%</p>
                <p>Viento: 12 km/h</p>
                <p>UV Index: 6 (Alto)</p>
              </div>
            </div>
          </div>

          {/* Destination Highlights Card */}
          <div className="bg-white p-6 rounded-3xl border border-[#c2c9b8]/40 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-[#a43c12]">
              <Info className="w-5 h-5" />
              <h4 className="font-display font-bold text-base text-[#1b1c1a]">Tips del Concierge</h4>
            </div>
            <ul className="text-xs text-[#42493c] space-y-2.5 list-disc list-inside">
              <li>Lleva calzado cómodo para las escaleras de Positano.</li>
              <li>Reserva los ferrys con 24h de antelación en temporada alta.</li>
              <li>Prueba la delicia al Limone en la Pasticceria Pansa.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Add / Edit Item Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-[#fbf9f5] border border-[#c2c9b8] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => {
                setIsAddOpen(false);
                resetForm();
              }}
              className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-[#eae8e4] text-[#42493c]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display text-xl font-bold text-[#1b1c1a] mb-4">
              {editingItem ? 'Editar Actividad' : `Agregar Actividad - Día ${selectedDay}`}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">Título</label>
                <input
                  type="text"
                  required
                  placeholder="ej. Almuerzo en Trattoria"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#3d6922]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">Hora</label>
                  <input
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#3d6922]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ItineraryCategory)}
                    className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#3d6922]"
                  >
                    <option value="activity">Actividad</option>
                    <option value="food">Gastronomía</option>
                    <option value="lodging">Alojamiento</option>
                    <option value="flight">Vuelo</option>
                    <option value="transport">Transporte</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">Ubicación</label>
                <input
                  type="text"
                  placeholder="ej. Marina Grande, Positano"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#3d6922]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">Costo Estimado (€)</label>
                <input
                  type="number"
                  value={cost}
                  onChange={(e) => setCost(Number(e.target.value))}
                  className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#3d6922]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">Notas / Detalles</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#f5f3ef] border border-[#c2c9b8] rounded-2xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#3d6922]"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddOpen(false);
                    resetForm();
                  }}
                  className="flex-1 py-3 rounded-full border border-[#c2c9b8] text-xs font-bold text-[#77574d] hover:bg-[#eae8e4] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={addMutation.isPending || updateMutation.isPending}
                  className="flex-1 py-3 bg-[#3d6922] hover:bg-[#2f531a] text-white rounded-full text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  {addMutation.isPending || updateMutation.isPending
                    ? 'Guardando...'
                    : editingItem
                    ? 'Actualizar'
                    : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
