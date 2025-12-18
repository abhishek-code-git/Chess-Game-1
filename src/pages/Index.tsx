import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { 
  Crown, 
  Users, 
  Bot, 
  Monitor,
  Trophy,
  Coins,
  Shield,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const gameModes = [
    {
      icon: Bot,
      title: 'Play vs Computer',
      description: 'Challenge our AI with adjustable difficulty levels',
      action: () => navigate('/play/computer'),
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Monitor,
      title: 'Local Game',
      description: 'Play with a friend on the same device',
      action: () => navigate('/play/local'),
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: Users,
      title: 'Online Match',
      description: 'Challenge players worldwide in real-time',
      action: () => navigate('/play/online'),
      color: 'from-purple-500 to-pink-500'
    }
  ];

  const features = [
    {
      icon: Trophy,
      title: 'Compete & Rank',
      description: 'Climb the leaderboard and prove your skills'
    },
    {
      icon: Coins,
      title: 'Earn Rewards',
      description: 'Win matches, earn points, convert to real money'
    },
    {
      icon: Shield,
      title: 'Secure & Fair',
      description: 'Anti-cheat protection and secure withdrawals'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Play Chess Online Free | Win Real Money | ChessMaster - #1 Chess Game"
        description="Play chess online for free against AI or friends. Earn points with every victory, climb the leaderboard, and convert points to real money. Join 10,000+ players today!"
        canonical="https://chessmasterss.vercel.app/"
      />
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto animate-slide-up">
            <div className="flex justify-center mb-6">
              <Crown className="h-20 w-20 text-primary animate-float" />
            </div>
            
            <h1 className="font-heading text-4xl md:text-6xl lg:text-7xl mb-6">
              <span className="text-gradient-gold">Master the Game</span>
              <br />
              <span className="text-foreground">Win Real Rewards</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Play chess against AI or challenge players worldwide. 
              Earn points with every victory and convert them to real money.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => navigate('/play/computer')}
                className="gold-gradient text-primary-foreground text-lg px-8 py-6 glow-gold animate-pulse-gold"
              >
                <Crown className="mr-2 h-5 w-5" />
                Play Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              
              {!user && (
                <Button 
                  size="lg" 
                  variant="outline"
                  onClick={() => navigate('/auth?mode=signup')}
                  className="text-lg px-8 py-6"
                >
                  Create Account
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Game Modes Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-3xl md:text-4xl text-center mb-12">
            Choose Your <span className="text-gradient-gold">Battle</span>
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {gameModes.map(({ icon: Icon, title, description, action, color }) => (
              <Card 
                key={title}
                className="glass-card p-6 cursor-pointer transition-all duration-300 hover:scale-105 hover:glow-gold"
                onClick={action}
              >
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4`}>
                  <Icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-heading text-xl mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm">{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-3xl md:text-4xl text-center mb-12">
            Why <span className="text-gradient-gold">ChessMaster</span>?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="text-center">
                <div className="w-20 h-20 rounded-full gold-gradient flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-10 w-10 text-primary-foreground" />
                </div>
                <h3 className="font-heading text-xl mb-2">{title}</h3>
                <p className="text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reward System Info */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <Card className="glass-card p-8 md:p-12 max-w-4xl mx-auto text-center">
            <Coins className="h-16 w-16 text-primary mx-auto mb-6 animate-float" />
            <h2 className="font-heading text-3xl md:text-4xl mb-4">
              Earn While You Play
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Win matches against the computer and earn 10 points per victory. 
              Collect 1000 points and convert them to ₹10 in your wallet. 
              Withdraw anytime!
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <div className="bg-muted px-6 py-3 rounded-lg">
                <div className="text-2xl font-heading text-primary">10</div>
                <div className="text-sm text-muted-foreground">Points per win</div>
              </div>
              <div className="bg-muted px-6 py-3 rounded-lg">
                <div className="text-2xl font-heading text-primary">1000</div>
                <div className="text-sm text-muted-foreground">Points = ₹10</div>
              </div>
              <div className="bg-muted px-6 py-3 rounded-lg">
                <div className="text-2xl font-heading text-primary">∞</div>
                <div className="text-sm text-muted-foreground">No earning limit</div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Index;
