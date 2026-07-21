import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTrips, deleteTrip } from '../services/api';
import { Trip } from '../types';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  MapPin,
  Calendar,
  Users,
  Sun,
  ArrowRight,
  TrendingUp,
  Pencil,
  Trash2,
  Heart
} from 'lucide-react';

interface HomeProps {
  onOpenNewTripModal: () => void;
  onEditTrip: (trip: Trip) => void;
}

export const Home: React.FC<HomeProps> = ({ onOpenNewTripModal, onEditTrip }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: trips, isLoading } = useQuery<Trip[]>({
    queryKey: ['trips'],
    queryFn: fetchTrips,
  });

  const deleteTripMutation = useMutation({
    mutationFn: deleteTrip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    },
  });

  const filteredTrips: Trip[] = (trips || []).filter(
    (t: Trip) =>
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.destination.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const heroTrip: Trip | null = trips && trips.length > 0 ? trips[0] : null;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Welcome Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#93c572]/20 text-[#27520b] rounded-full text-xs font-bold mb-3 border border-[#93c572]/30">
            <Sun className="w-4 h-4 text-[#3d6922]" />
            <span>VacaVibes Dashboard</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl text-[#1b1c1a] font-bold leading-tight">
            ¡Hola, Aventurero! <br />
            <span className="text-[#3d6922] italic font-normal">¿A dónde vamos hoy?</span>
          </h1>
          <p className="text-base text-[#42493c] mt-2">
            Tus itinerarios visuales están listos para tu próxima gran escapada.
          </p>
        </div>

        {/* Search Bar & Actions */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#77574d] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar viajes o destinos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#f5f3ef] border border-[#c2c9b8]/50 focus:border-[#3d6922] rounded-full py-3 pl-11 pr-4 text-sm focus:outline-none transition-all shadow-xs"
            />
          </div>
          <button
            onClick={onOpenNewTripModal}
            className="py-3 px-5 bg-[#3d6922] hover:bg-[#2f531a] text-white rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo</span>
          </button>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="py-16 text-center text-[#77574d] font-semibold animate-pulse">
          Cargando tus aventuras...
        </div>
      )}

      {/* Hero Active Trip Banner */}
      {heroTrip && !searchTerm && (
        <section className="relative overflow-hidden rounded-3xl bg-white border border-[#c2c9b8]/30 shadow-[0px_4px_20px_rgba(93,64,55,0.08)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[360px]">
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between z-10">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1 bg-[#ff9e7c] text-[#842800] rounded-full text-xs font-extrabold uppercase tracking-wider">
                    Próximo Viaje
                  </span>
                  <span className="text-xs font-bold text-[#77574d] flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {heroTrip.startDate} - {heroTrip.endDate}
                  </span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl text-[#1b1c1a] font-bold">
                  {heroTrip.title}
                </h2>
                <p className="flex items-center gap-1.5 text-[#77574d] font-semibold mt-2">
                  <MapPin className="w-4 h-4 text-[#3d6922]" />
                  {heroTrip.destination}
                </p>
              </div>

              {/* Progress & Quick Stats */}
              <div className="mt-8 space-y-4">
                <div className="bg-[#f5f3ef] rounded-2xl p-4 flex items-center justify-between border border-[#c2c9b8]/30">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-[#93c572]/30 text-[#27520b] rounded-xl">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-[#77574d] font-semibold">Presupuesto Ejecutado</p>
                      <p className="text-sm font-bold text-[#1b1c1a]">
                        {heroTrip.currency}{heroTrip.budgetSpent} de {heroTrip.currency}{heroTrip.budgetTotal}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-[#3d6922] bg-[#93c572]/20 px-2.5 py-1 rounded-full">
                      63% Asignado
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-[#42493c] font-semibold">
                    <Users className="w-4 h-4 text-[#77574d]" />
                    <span>{heroTrip.travelersCount} viajeros ({heroTrip.travelerType})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onEditTrip(heroTrip)}
                      className="p-2 bg-[#f5f3ef] hover:bg-[#eae8e4] text-[#3d6922] rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs"
                      title="Editar viaje"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('¿Eliminar este viaje y todo su itinerario?')) {
                          deleteTripMutation.mutate(heroTrip.id);
                        }
                      }}
                      className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs"
                      title="Eliminar viaje"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => navigate('/mytrip')}
                      className="py-2.5 px-5 bg-[#3d6922] hover:bg-[#2f531a] text-white rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs hover:scale-[1.02] cursor-pointer"
                    >
                      <span>Ver Itinerario</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full">
              <img
                src={heroTrip.coverImage}
                alt={heroTrip.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent lg:hidden" />
              <button className="absolute top-4 right-4 p-2 bg-white/80 hover:bg-white backdrop-blur-xs rounded-full text-[#a43c12] shadow-sm transition-transform active:scale-90">
                <Heart className="w-5 h-5 fill-current" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Grid of All Trips */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-bold text-[#1b1c1a]">
            Todos Mis Viajes ({filteredTrips.length})
          </h3>
          <button
            onClick={onOpenNewTripModal}
            className="text-xs font-bold text-[#3d6922] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>+ Crear otro viaje</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map((trip: Trip) => (
            <div
              key={trip.id}
              className="group bg-white rounded-3xl border border-[#c2c9b8]/40 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col justify-between hover:-translate-y-1 relative"
            >
              <div onClick={() => navigate('/mytrip')} className="cursor-pointer">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={trip.coverImage}
                    alt={trip.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-xs rounded-full text-[11px] font-extrabold text-[#77574d] shadow-xs">
                    {trip.daysCount} días
                  </div>
                  <div className="absolute top-3 right-3 px-3 py-1 bg-[#3d6922]/90 text-white rounded-full text-[11px] font-bold">
                    {trip.travelerType}
                  </div>
                </div>

                <div className="p-5">
                  <h4 className="font-display text-xl font-bold text-[#1b1c1a] group-hover:text-[#3d6922] transition-colors">
                    {trip.title}
                  </h4>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#77574d] mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#3d6922]" />
                    {trip.destination}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-[#42493c] mt-2">
                    <Calendar className="w-3.5 h-3.5 text-[#77574d]" />
                    {trip.startDate} - {trip.endDate}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-[#f5f3ef]">
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#77574d] tracking-wider">
                    Presupuesto
                  </p>
                  <p className="text-sm font-bold text-[#3d6922]">
                    {trip.currency}{trip.budgetSpent} / {trip.currency}{trip.budgetTotal}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditTrip(trip);
                    }}
                    className="p-2 bg-[#f5f3ef] hover:bg-[#eae8e4] text-[#3d6922] rounded-full text-xs transition-colors cursor-pointer"
                    title="Editar viaje"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('¿Eliminar este viaje?')) {
                        deleteTripMutation.mutate(trip.id);
                      }
                    }}
                    className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-full text-xs transition-colors cursor-pointer"
                    title="Eliminar viaje"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div
                    onClick={() => navigate('/mytrip')}
                    className="w-8 h-8 rounded-full bg-[#f5f3ef] group-hover:bg-[#93c572] text-[#42493c] group-hover:text-[#27520b] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
