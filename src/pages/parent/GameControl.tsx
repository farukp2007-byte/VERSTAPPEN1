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
import { Gamepad2, ShieldAlert, Sparkles } from 'lucide-react';

export const GameControl: React.FC = () => {
  const { refreshKey } = useDemo();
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
        <LoadingSpinner message="Fetching Game Control states..." />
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
          <Header
            title="Game Access & Control Center"
            onOpenMobile={() => setMobileOpen(true)}
          />

          <main className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
            {/* Banner */}
            <div className="glass-card rounded-2xl p-6 border border-steel-500/30">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-5 h-5 text-icy-DEFAULT" />
                <h3 className="text-lg font-bold text-silver-light">Parental Application Controls</h3>
              </div>
              <p className="text-xs text-silver-muted font-medium">
                Manually lock or unlock individual games. Locked games cannot be played by children unless approved via permission request or active schedule.
              </p>
            </div>

            {/* Game Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {games.map(game => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
