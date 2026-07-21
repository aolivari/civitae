import React from 'react';
import { Compass, Sparkles, MapPin, Star } from 'lucide-react';

export const Explore: React.FC = () => {
  const destinations = [
    { title: 'Kioto, Japón', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80', tag: 'Cultura & Templos', rating: '4.9' },
    { title: 'Santorini, Grecia', image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=600&q=80', tag: 'Atardeceres & Mar', rating: '4.8' },
    { title: 'Reikiavik, Islandia', image: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=600&q=80', tag: 'Auroras Boreales', rating: '5.0' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#c2c9b8]/30 shadow-xs">
        <span className="px-3 py-1 bg-[#93c572]/20 text-[#27520b] rounded-full text-xs font-bold">
          Exploración & Inspiración
        </span>
        <h1 className="font-display text-3xl sm:text-4xl text-[#1b1c1a] font-bold mt-2">
          Descubre Nuevos Destinos
        </h1>
        <p className="text-sm text-[#77574d]">
          Inspírate con itinerarios curados para tu próxima escapada VacaVibes.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {destinations.map((d) => (
          <div key={d.title} className="bg-white rounded-3xl overflow-hidden border border-[#c2c9b8]/40 shadow-xs hover:shadow-md transition-all">
            <div className="relative h-48">
              <img src={d.image} alt={d.title} className="w-full h-full object-cover" />
              <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-bold text-[#1b1c1a] flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-[#ff9e7c] text-[#a43c12]" />
                {d.rating}
              </div>
            </div>
            <div className="p-5">
              <span className="text-[11px] font-bold text-[#3d6922] uppercase tracking-wider">{d.tag}</span>
              <h3 className="font-display text-lg font-bold text-[#1b1c1a] mt-1">{d.title}</h3>
              <p className="text-xs text-[#77574d] mt-2">Guías visuales con recomendaciones de restaurantes y hoteles boutique.</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
