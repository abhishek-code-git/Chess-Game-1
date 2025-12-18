import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Trophy, 
  Target, 
  TrendingUp, 
  Coins,
  Crown,
  Swords,
  Wallet
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { profile, isLoading: profileLoading } = useProfile();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24 pb-12">
          <div className="max-w-4xl mx-auto space-y-6">
            <Skeleton className="h-32 w-full" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const winRate = profile.total_games > 0 
    ? ((profile.wins / profile.total_games) * 100).toFixed(1)
    : '0';

  const stats = [
    { 
      icon: Swords, 
      label: 'Games Played', 
      value: profile.total_games,
      color: 'text-blue-400'
    },
    { 
      icon: Trophy, 
      label: 'Wins', 
      value: profile.wins,
      color: 'text-green-400'
    },
    { 
      icon: Target, 
      label: 'Losses', 
      value: profile.losses,
      color: 'text-red-400'
    },
    { 
      icon: TrendingUp, 
      label: 'Win Rate', 
      value: `${winRate}%`,
      color: 'text-purple-400'
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Dashboard - Your Chess Statistics & Earnings"
        description="View your chess game statistics, points earned, wallet balance, and quick play options. Track your progress on ChessMaster."
        canonical="https://chessmaster.app/dashboard"
      />
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Welcome Card */}
          <Card className="glass-card p-6 md:p-8 animate-slide-up">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-20 h-20 rounded-full gold-gradient flex items-center justify-center">
                <Crown className="h-10 w-10 text-primary-foreground" />
              </div>
              <div className="text-center md:text-left flex-1">
                <h1 className="font-heading text-2xl md:text-3xl mb-1">
                  Welcome, <span className="text-gradient-gold">{profile.username || 'Player'}</span>
                </h1>
                <p className="text-muted-foreground">
                  Ready to dominate the board?
                </p>
              </div>
              <Button 
                onClick={() => navigate('/play/computer')}
                className="gold-gradient text-primary-foreground"
              >
                <Swords className="mr-2 h-4 w-4" />
                Play Now
              </Button>
            </div>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map(({ icon: Icon, label, value, color }) => (
              <Card key={label} className="glass-card p-4 text-center">
                <Icon className={`h-6 w-6 mx-auto mb-2 ${color}`} />
                <div className="font-heading text-2xl">{value}</div>
                <div className="text-sm text-muted-foreground">{label}</div>
              </Card>
            ))}
          </div>

          {/* Points & Wallet Section */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="glass-card p-6">
              <div className="flex items-center gap-4 mb-4">
                <Coins className="h-8 w-8 text-primary" />
                <div>
                  <h2 className="font-heading text-xl">Points</h2>
                  <p className="text-sm text-muted-foreground">
                    Earn 1000 points = ₹10
                  </p>
                </div>
              </div>
              <div className="text-4xl font-heading text-gradient-gold mb-4">
                {profile.points}
              </div>
              <div className="w-full bg-muted rounded-full h-3 mb-2">
                <div 
                  className="gold-gradient h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(profile.points % 1000) / 10}%` }}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                {1000 - (profile.points % 1000)} points to next ₹10
              </p>
            </Card>

            <Card className="glass-card p-6">
              <div className="flex items-center gap-4 mb-4">
                <Wallet className="h-8 w-8 text-green-400" />
                <div>
                  <h2 className="font-heading text-xl">Wallet</h2>
                  <p className="text-sm text-muted-foreground">
                    Your earnings
                  </p>
                </div>
              </div>
              <div className="text-4xl font-heading text-green-400 mb-4">
                ₹{Number(profile.wallet_balance).toFixed(2)}
              </div>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => navigate('/wallet')}
              >
                Manage Wallet
              </Button>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="glass-card p-6">
            <h2 className="font-heading text-xl mb-4">Quick Play</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2"
                onClick={() => navigate('/play/computer')}
              >
                <Crown className="h-6 w-6" />
                vs Computer
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2"
                onClick={() => navigate('/play/local')}
              >
                <Swords className="h-6 w-6" />
                Local Game
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2"
                onClick={() => navigate('/leaderboard')}
              >
                <Trophy className="h-6 w-6" />
                Leaderboard
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
