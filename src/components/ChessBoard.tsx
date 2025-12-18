import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Chess, Square, Move } from 'chess.js';
import { PIECE_COMPONENTS, getPieceCode } from '@/lib/chess-pieces';
import { cn } from '@/lib/utils';
import { useChessSound } from '@/hooks/useChessSound';

interface ChessBoardProps {
  game: Chess;
  onMove: (move: Move) => void;
  playerColor?: 'w' | 'b';
  disabled?: boolean;
  flipBoard?: boolean;
  animatingMove?: { from: Square; to: Square } | null;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

const ChessBoard: React.FC<ChessBoardProps> = ({ 
  game, 
  onMove, 
  playerColor = 'w',
  disabled = false,
  flipBoard = true,
  animatingMove = null
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Square[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [animating, setAnimating] = useState<{ from: Square; to: Square; piece: any } | null>(null);
  const { playSound } = useChessSound();
  const boardRef = useRef<HTMLDivElement>(null);

  const isFlipped = flipBoard && playerColor === 'b';
  const displayFiles = isFlipped ? [...FILES].reverse() : FILES;
  const displayRanks = isFlipped ? [...RANKS].reverse() : RANKS;

  // Handle external animation (AI moves)
  useEffect(() => {
    if (animatingMove) {
      const piece = game.get(animatingMove.from);
      if (piece) {
        setAnimating({ ...animatingMove, piece });
      }
    } else {
      setAnimating(null);
    }
  }, [animatingMove, game]);

  const getSquarePosition = (square: Square) => {
    const file = square[0];
    const rank = square[1];
    const fileIndex = isFlipped ? 7 - FILES.indexOf(file) : FILES.indexOf(file);
    const rankIndex = isFlipped ? 7 - RANKS.indexOf(rank) : RANKS.indexOf(rank);
    return { x: fileIndex * 12.5, y: rankIndex * 12.5 };
  };

  const handleSquareClick = useCallback((square: Square) => {
    if (disabled) return;
    
    const piece = game.get(square);
    const isCurrentPlayerTurn = game.turn() === playerColor;
    
    if (selectedSquare) {
      // Try to make a move
      if (legalMoves.includes(square)) {
        try {
          // Check for promotion
          const movingPiece = game.get(selectedSquare);
          let promotion: 'q' | 'r' | 'b' | 'n' | undefined;
          
          if (movingPiece?.type === 'p') {
            const targetRank = square[1];
            if ((movingPiece.color === 'w' && targetRank === '8') || 
                (movingPiece.color === 'b' && targetRank === '1')) {
              promotion = 'q'; // Auto-promote to queen
            }
          }
          
          const move = game.move({
            from: selectedSquare,
            to: square,
            promotion
          });
          
          if (move) {
            setLastMove({ from: selectedSquare, to: square });
            
            // Play appropriate sound
            if (game.isCheck()) {
              playSound('check');
            } else if (move.captured) {
              playSound('capture');
            } else if (move.flags.includes('k') || move.flags.includes('q')) {
              playSound('castle');
            } else {
              playSound('move');
            }
            
            onMove(move);
          }
        } catch (e) {
          console.log('Invalid move');
        }
      }
      setSelectedSquare(null);
      setLegalMoves([]);
    } else if (piece && piece.color === game.turn() && isCurrentPlayerTurn) {
      // Select piece
      setSelectedSquare(square);
      const moves = game.moves({ square, verbose: true });
      setLegalMoves(moves.map(m => m.to as Square));
    }
  }, [game, selectedSquare, legalMoves, onMove, playerColor, disabled, playSound]);

  const isSquareLight = (file: string, rank: string): boolean => {
    const fileIndex = FILES.indexOf(file);
    const rankIndex = RANKS.indexOf(rank);
    return (fileIndex + rankIndex) % 2 === 0;
  };

  const getSquareClasses = (square: Square, isLight: boolean): string => {
    const isSelected = selectedSquare === square;
    const isLegalMove = legalMoves.includes(square);
    const isLastMoveSquare = lastMove?.from === square || lastMove?.to === square;
    const piece = game.get(square);
    const isInCheck = piece?.type === 'k' && game.inCheck() && piece.color === game.turn();

    return cn(
      'relative aspect-square flex items-center justify-center transition-all duration-200',
      isLight ? 'bg-chess-light' : 'bg-chess-dark',
      isSelected && 'ring-4 ring-chess-selected ring-inset',
      isLastMoveSquare && 'bg-opacity-80',
      isInCheck && 'bg-chess-check',
      !disabled && 'cursor-pointer hover:brightness-110'
    );
  };

  // Update lastMove when external animation completes
  useEffect(() => {
    if (animatingMove) {
      const timer = setTimeout(() => {
        setLastMove(animatingMove);
        playSound('move');
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [animatingMove, playSound]);

  return (
    <div className="relative">
      {/* Board frame */}
      <div className="p-2 md:p-4 rounded-lg bg-gradient-to-br from-wood-light to-wood-dark shadow-2xl">
        {/* Coordinate labels - top */}
        <div className="flex mb-1">
          <div className="w-5 md:w-6" />
          {displayFiles.map(file => (
            <div key={file} className="flex-1 text-center text-xs md:text-sm font-heading text-foreground/70">
              {file}
            </div>
          ))}
          <div className="w-5 md:w-6" />
        </div>

        <div className="flex">
          {/* Coordinate labels - left */}
          <div className="flex flex-col justify-around w-5 md:w-6">
            {displayRanks.map(rank => (
              <div key={rank} className="text-center text-xs md:text-sm font-heading text-foreground/70">
                {rank}
              </div>
            ))}
          </div>

          {/* Board */}
          <div ref={boardRef} className="relative grid grid-cols-8 gap-0 rounded overflow-hidden shadow-inner flex-1 aspect-square">
            {displayRanks.map(rank => 
              displayFiles.map(file => {
                const square = `${file}${rank}` as Square;
                const piece = game.get(square);
                const isLight = isSquareLight(file, rank);
                const isLegalMove = legalMoves.includes(square);
                const hasPiece = piece !== null;
                const isAnimatingFrom = animating?.from === square;

                return (
                  <div
                    key={square}
                    className={getSquareClasses(square, isLight)}
                    onClick={() => handleSquareClick(square)}
                  >
                    {/* Legal move indicator */}
                    {isLegalMove && (
                      <div className={cn(
                        'absolute inset-0 flex items-center justify-center z-10',
                        hasPiece ? 'pointer-events-none' : ''
                      )}>
                        {hasPiece ? (
                          <div className="absolute inset-0 border-4 border-chess-highlight/60 rounded-full" />
                        ) : (
                          <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-chess-highlight/50" />
                        )}
                      </div>
                    )}
                    
                    {/* Piece - hide if animating from this square */}
                    {piece && !isAnimatingFrom && (
                      <div className="chess-piece w-[80%] h-[80%] drop-shadow-lg z-20 transition-transform duration-150 hover:scale-105">
                        {React.createElement(PIECE_COMPONENTS[getPieceCode(piece)])}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Animating piece overlay */}
            {animating && (
              <div 
                className="absolute z-30 w-[12.5%] h-[12.5%] pointer-events-none transition-all duration-300 ease-out"
                style={{
                  left: `${getSquarePosition(animating.to).x}%`,
                  top: `${getSquarePosition(animating.to).y}%`,
                  animation: 'pieceSlide 0.3s ease-out forwards'
                }}
              >
                <div className="chess-piece w-[80%] h-[80%] m-[10%] drop-shadow-lg">
                  {React.createElement(PIECE_COMPONENTS[getPieceCode(animating.piece)])}
                </div>
              </div>
            )}
          </div>

          {/* Coordinate labels - right */}
          <div className="flex flex-col justify-around w-5 md:w-6">
            {displayRanks.map(rank => (
              <div key={rank} className="text-center text-xs md:text-sm font-heading text-foreground/70">
                {rank}
              </div>
            ))}
          </div>
        </div>

        {/* Coordinate labels - bottom */}
        <div className="flex mt-1">
          <div className="w-5 md:w-6" />
          {displayFiles.map(file => (
            <div key={file} className="flex-1 text-center text-xs md:text-sm font-heading text-foreground/70">
              {file}
            </div>
          ))}
          <div className="w-5 md:w-6" />
        </div>
      </div>
    </div>
  );
};

export default ChessBoard;
