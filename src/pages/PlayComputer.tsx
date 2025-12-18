import React, { useState, useCallback, useEffect } from 'react';
import { Chess, Move, Square } from 'chess.js';
import { useNavigate } from 'react-router-dom';
import ChessBoard from '@/components/ChessBoard';
import GameStatus from '@/components/GameStatus';
import GameControls from '@/components/GameControls';
import MoveHistory from '@/components/MoveHistory';
import GameOverModal from '@/components/GameOverModal';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { getBestMove } from '@/lib/chess-ai';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Bot, Crown, Swords } from 'lucide-react';

type Difficulty = 'easy' | 'medium' | 'hard';
type PlayerColor = 'w' | 'b' | 'random';

const PlayComputer: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile, updateStats } = useProfile();
  const { toast } = useToast();

  const [gameStarted, setGameStarted] = useState(false);
  const [game, setGame] = useState(new Chess());
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');
  const [selectedColor, setSelectedColor] = useState<PlayerColor>('w');
  const [isThinking, setIsThinking] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [animatingMove, setAnimatingMove] = useState<{ from: Square; to: Square } | null>(null);
  const [resigned, setResigned] = useState<'w' | 'b' | null>(null);
  const [showGameOver, setShowGameOver] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);

  const startGame = () => {
    const newGame = new Chess();
    let color: 'w' | 'b' = selectedColor === 'random' 
      ? (Math.random() > 0.5 ? 'w' : 'b') 
      : selectedColor;
    
    setPlayerColor(color);
    setGame(newGame);
    setGameStarted(true);
    setGameEnded(false);
    setAnimatingMove(null);
    setResigned(null);
    setShowGameOver(false);
    setPointsEarned(0);

    // If player is black, make computer move first
    if (color === 'b') {
      setTimeout(() => makeComputerMove(newGame), 500);
    }
  };

  const makeComputerMove = useCallback((currentGame: Chess) => {
    if (currentGame.isGameOver()) return;
    
    setIsThinking(true);
    
    // Calculate thinking time based on difficulty
    const thinkingTime = difficulty === 'easy' ? 400 : difficulty === 'medium' ? 700 : 1000;
    
    setTimeout(() => {
      const bestMove = getBestMove(currentGame, difficulty);
      if (bestMove) {
        // Start animation
        setAnimatingMove({ from: bestMove.from as Square, to: bestMove.to as Square });
        
        // Wait for animation, then make the actual move
        setTimeout(() => {
          currentGame.move(bestMove);
          setGame(new Chess(currentGame.fen()));
          setAnimatingMove(null);
          setIsThinking(false);
        }, 350);
      } else {
        setIsThinking(false);
      }
    }, thinkingTime + Math.random() * 300);
  }, [difficulty]);

  const handlePlayerMove = useCallback((move: Move) => {
    // ChessBoard already applied the move via game.move(), just sync state
    const newGame = new Chess(game.fen());
    setGame(newGame);
    
    // Check if game is over after player's move
    if (!newGame.isGameOver()) {
      setTimeout(() => makeComputerMove(newGame), 300);
    }
  }, [game, makeComputerMove]);

  // Handle game end
  useEffect(() => {
    if ((game.isGameOver() || resigned) && !gameEnded && gameStarted) {
      setGameEnded(true);
      
      const isPlayerWhite = playerColor === 'w';
      const isCheckmate = game.isCheckmate();
      const isDraw = game.isDraw();
      
      let earnedPoints = 0;
      
      if (resigned === playerColor) {
        // Player resigned - loss
        if (user && profile) {
          updateStats.mutate({ won: false, pointsEarned: 0 });
        }
      } else if (resigned) {
        // Computer resigned (not implemented but for completeness)
        earnedPoints = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 15;
        if (user && profile) {
          updateStats.mutate({ won: true, pointsEarned: earnedPoints });
        }
      } else if (isDraw) {
        earnedPoints = 5;
        if (user && profile) {
          updateStats.mutate({ won: false, draw: true, pointsEarned: earnedPoints });
        }
      } else if (isCheckmate) {
        const whiteWins = game.turn() === 'b';
        const playerWon = (isPlayerWhite && whiteWins) || (!isPlayerWhite && !whiteWins);
        
        if (playerWon) {
          earnedPoints = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 15;
          if (user && profile) {
            updateStats.mutate({ won: true, pointsEarned: earnedPoints });
          }
        } else {
          if (user && profile) {
            updateStats.mutate({ won: false, pointsEarned: 0 });
          }
        }
      }
      
      setPointsEarned(earnedPoints);
      setTimeout(() => setShowGameOver(true), 500);
    }
  }, [game, gameEnded, gameStarted, playerColor, difficulty, user, profile, updateStats, resigned]);

  const handleUndo = () => {
    // Undo both player and computer moves
    game.undo();
    game.undo();
    setGame(new Chess(game.fen()));
  };

  const handleResign = () => {
    setResigned(playerColor);
  };

  const handleNewGame = () => {
    setGameStarted(false);
    setGameEnded(false);
    setGame(new Chess());
    setAnimatingMove(null);
    setResigned(null);
    setShowGameOver(false);
    setPointsEarned(0);
  };

  const handlePlayAgain = () => {
    setShowGameOver(false);
    startGame();
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-background">
        <SEO 
          title="Play Chess vs Computer - AI Chess Game"
          description="Challenge our chess AI with adjustable difficulty levels. Play as white or black, earn points for victories, and improve your skills!"
          canonical="https://chessmaster.app/play/computer"
        />
        <Navbar />
        <div className="container mx-auto px-4 pt-24 pb-12">
          <div className="max-w-md mx-auto">
            <Card className="glass-card p-8 animate-slide-up">
              <div className="text-center mb-8">
                <Bot className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="font-heading text-3xl mb-2">Play vs Computer</h1>
                <p className="text-muted-foreground">
                  Challenge our AI and earn points!
                </p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label>Difficulty</Label>
                  <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy (5 points)</SelectItem>
                      <SelectItem value="medium">Medium (10 points)</SelectItem>
                      <SelectItem value="hard">Hard (15 points)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Play as</Label>
                  <Select value={selectedColor} onValueChange={(v) => setSelectedColor(v as PlayerColor)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="w">White</SelectItem>
                      <SelectItem value="b">Black</SelectItem>
                      <SelectItem value="random">Random</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={startGame}
                  className="w-full gold-gradient text-primary-foreground text-lg py-6"
                >
                  <Swords className="mr-2 h-5 w-5" />
                  Start Game
                </Button>

                {!user && (
                  <p className="text-center text-sm text-muted-foreground">
                    <button 
                      onClick={() => navigate('/auth')}
                      className="text-primary hover:underline"
                    >
                      Sign in
                    </button>
                    {' '}to earn and save points!
                  </p>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Play Chess vs Computer - AI Chess Game"
        description="Challenge our chess AI with adjustable difficulty levels. Play as white or black, earn points for victories!"
        canonical="https://chessmaster.app/play/computer"
      />
      <Navbar />
      <div className="container mx-auto px-4 pt-20 pb-12">
        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          {/* Board */}
          <div className="w-full max-w-lg lg:max-w-xl">
            {isThinking && (
              <div className="text-center mb-2 text-muted-foreground animate-pulse">
                <Bot className="inline mr-2 h-4 w-4" />
                Computer is thinking...
              </div>
            )}
            <ChessBoard
              game={game}
              onMove={handlePlayerMove}
              playerColor={playerColor}
              disabled={game.turn() !== playerColor || game.isGameOver() || isThinking}
              animatingMove={animatingMove}
            />
          </div>

          {/* Sidebar */}
          <div className="w-full lg:w-80 space-y-4">
            <GameStatus
              game={game}
              playerColor={playerColor}
              difficulty={difficulty}
              gameMode="vs_computer"
            />
            
            <GameControls
              onNewGame={handleNewGame}
              onResign={handleResign}
              onUndo={handleUndo}
              onGoHome={() => navigate('/')}
              canUndo={game.history().length >= 2}
              isGameOver={game.isGameOver()}
            />
            
            <MoveHistory history={game.history()} />

            {user && profile && (
              <Card className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Your Points</span>
                  <span className="font-heading text-xl text-primary">
                    <Crown className="inline mr-1 h-4 w-4" />
                    {profile.points}
                  </span>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      <GameOverModal
        game={game}
        isOpen={showGameOver}
        playerColor={playerColor}
        gameMode="vs_computer"
        resigned={resigned}
        onPlayAgain={handlePlayAgain}
        pointsEarned={pointsEarned}
      />
    </div>
  );
};

export default PlayComputer;
