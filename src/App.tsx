import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Sidebar } from './components/Sidebar';
import { NewTripModal } from './components/NewTripModal';
import { Home } from './pages/Home';
import { MyTrip } from './pages/MyTrip';
import { Budget } from './pages/Budget';
import { Explore } from './pages/Explore';
import { Packing } from './pages/Packing';
import { AuthProvider } from './context/AuthContext';
import { Login } from './pages/Login';
import { Menu } from 'lucide-react';

import { Trip } from './types';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export const AppContent: React.FC = () => {
  const [isNewTripOpen, setIsNewTripOpen] = useState(false);
  const [tripToEdit, setTripToEdit] = useState<Trip | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleOpenNewTripModal = () => {
    setTripToEdit(null);
    setIsNewTripOpen(true);
  };

  const handleEditTrip = (trip: Trip) => {
    setTripToEdit(trip);
    setIsNewTripOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-[#fbf9f5] relative">
      {/* Sidebar Component */}
      <Sidebar
        onOpenNewTripModal={handleOpenNewTripModal}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
      />

      {/* Main App Content View */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header Bar */}
        <header className="md:hidden flex items-center justify-between p-4 bg-[#f5f3ef] border-b border-[#c2c9b8]/30 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-xl text-[#3d6922]">VacaVibes</span>
          </div>
          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-2 rounded-full hover:bg-black/5 text-[#42493c]"
          >
            <Menu className="w-6 h-6" />
          </button>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-10">
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  onOpenNewTripModal={handleOpenNewTripModal}
                  onEditTrip={handleEditTrip}
                />
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/mytrip" element={<MyTrip />} />
            <Route path="/budget" element={<Budget />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/packing" element={<Packing />} />
          </Routes>
        </main>
      </div>

      {/* New / Edit Trip Modal */}
      <NewTripModal
        isOpen={isNewTripOpen}
        onClose={() => {
          setIsNewTripOpen(false);
          setTripToEdit(null);
        }}
        tripToEdit={tripToEdit}
      />
    </div>
  );
};

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
