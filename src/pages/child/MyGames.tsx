import React, { useEffect, useState } from 'react';
import { useDemo } from '../../context/DemoContext';
import { api } from '../../services/api';
import { Game } from '../../types';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { MobileNav } from '../../components/layout/MobileNav';
import { DemoBanner } from '../../components/common/DemoBanner';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { GameCard } from '../../components/cards/GameCard';
import { Gamepad2 } from 'lucide-react';

export const MyGames: React.FC = () => {
  const { refreshKey, triggerRefresh } = useDemo();
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    async function loadGames() {
      try {
        const res = await api.getGames();
        setGames(res);
      } catch (err) {
        console.error('Error loading games:', err);
      } finally {
        setLoading(false);
      }
    }
    loadGames();
  }, [refreshKey]);

  if (loading && games.length === 0) {
    return (
      <div className="min-h-screen bg-navy-bg">
        <DemoBanner />
        <LoadingSpinner message="Loading your Game Library..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-bg flex flex-col">
      <DemoBanner />

      <div className="flex flex-1">
        <div className="hidden lg:block shrink-0">
          <Sidebar />
        </div>

        <MobileNav isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <div className="flex-1 flex flex-col min-w-0">
          <Header title="My Game Library" onOpenMobile={() => setMobileOpen(true)} />

          <main className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-icy-DEFAULT" />
              <h3 className="text-base font-extrabold text-silver-light">Installed Games</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {games.map(game => (
                <GameCard key={game.id} game={game} onStatusChange={triggerRefresh} />
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
