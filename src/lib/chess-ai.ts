import { Chess, Move } from 'chess.js';

// Simple chess AI using minimax with alpha-beta pruning
// Piece values for evaluation
const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000
};

// Position bonuses for pieces (simplified)
const PAWN_TABLE = [
  0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5,  5, 10, 25, 25, 10,  5,  5,
  0,  0,  0, 20, 20,  0,  0,  0,
  5, -5,-10,  0,  0,-10, -5,  5,
  5, 10, 10,-20,-20, 10, 10,  5,
  0,  0,  0,  0,  0,  0,  0,  0
];

const KNIGHT_TABLE = [
  -50,-40,-30,-30,-30,-30,-40,-50,
  -40,-20,  0,  0,  0,  0,-20,-40,
  -30,  0, 10, 15, 15, 10,  0,-30,
  -30,  5, 15, 20, 20, 15,  5,-30,
  -30,  0, 15, 20, 20, 15,  0,-30,
  -30,  5, 10, 15, 15, 10,  5,-30,
  -40,-20,  0,  5,  5,  0,-20,-40,
  -50,-40,-30,-30,-30,-30,-40,-50
];

function getPositionBonus(piece: string, index: number, isWhite: boolean): number {
  const table = piece === 'p' ? PAWN_TABLE : piece === 'n' ? KNIGHT_TABLE : [];
  if (table.length === 0) return 0;
  
  const adjustedIndex = isWhite ? 63 - index : index;
  return table[adjustedIndex] || 0;
}

function evaluateBoard(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -Infinity : Infinity;
  }
  
  if (game.isDraw()) return 0;

  let score = 0;
  const board = game.board();
  
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const piece = board[i][j];
      if (piece) {
        const value = PIECE_VALUES[piece.type];
        const positionBonus = getPositionBonus(piece.type, i * 8 + j, piece.color === 'w');
        const totalValue = value + positionBonus;
        
        if (piece.color === 'w') {
          score += totalValue;
        } else {
          score -= totalValue;
        }
      }
    }
  }
  
  return score;
}

function minimax(
  game: Chess, 
  depth: number, 
  alpha: number, 
  beta: number, 
  maximizingPlayer: boolean
): number {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game);
  }

  const moves = game.moves({ verbose: true });
  
  if (maximizingPlayer) {
    let maxEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evaluation = minimax(game, depth - 1, alpha, beta, false);
      game.undo();
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const evaluation = minimax(game, depth - 1, alpha, beta, true);
      game.undo();
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

// Bishop position table
const BISHOP_TABLE = [
  -20,-10,-10,-10,-10,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10,  5,  5, 10, 10,  5,  5,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10, 10, 10, 10, 10, 10, 10,-10,
  -10,  5,  0,  0,  0,  0,  5,-10,
  -20,-10,-10,-10,-10,-10,-10,-20
];

// Rook position table
const ROOK_TABLE = [
   0,  0,  0,  0,  0,  0,  0,  0,
   5, 10, 10, 10, 10, 10, 10,  5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
   0,  0,  0,  5,  5,  0,  0,  0
];

// Queen position table
const QUEEN_TABLE = [
  -20,-10,-10, -5, -5,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5,  5,  5,  5,  0,-10,
   -5,  0,  5,  5,  5,  5,  0, -5,
    0,  0,  5,  5,  5,  5,  0, -5,
  -10,  5,  5,  5,  5,  5,  0,-10,
  -10,  0,  5,  0,  0,  0,  0,-10,
  -20,-10,-10, -5, -5,-10,-10,-20
];

// King middle game position table
const KING_TABLE = [
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -20,-30,-30,-40,-40,-30,-30,-20,
  -10,-20,-20,-20,-20,-20,-20,-10,
   20, 20,  0,  0,  0,  0, 20, 20,
   20, 30, 10,  0,  0, 10, 30, 20
];

function getEnhancedPositionBonus(piece: string, index: number, isWhite: boolean): number {
  let table: number[] = [];
  switch (piece) {
    case 'p': table = PAWN_TABLE; break;
    case 'n': table = KNIGHT_TABLE; break;
    case 'b': table = BISHOP_TABLE; break;
    case 'r': table = ROOK_TABLE; break;
    case 'q': table = QUEEN_TABLE; break;
    case 'k': table = KING_TABLE; break;
    default: return 0;
  }
  
  const adjustedIndex = isWhite ? 63 - index : index;
  return table[adjustedIndex] || 0;
}

function evaluateBoardEnhanced(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -100000 : 100000;
  }
  
  if (game.isDraw()) return 0;

  let score = 0;
  const board = game.board();
  
  // Material and position evaluation
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const piece = board[i][j];
      if (piece) {
        const value = PIECE_VALUES[piece.type];
        const positionBonus = getEnhancedPositionBonus(piece.type, i * 8 + j, piece.color === 'w');
        const totalValue = value + positionBonus;
        
        if (piece.color === 'w') {
          score += totalValue;
        } else {
          score -= totalValue;
        }
      }
    }
  }
  
  // Mobility bonus
  const mobilityBonus = game.moves().length * 5;
  score += game.turn() === 'w' ? mobilityBonus : -mobilityBonus;
  
  // Check bonus
  if (game.inCheck()) {
    score += game.turn() === 'w' ? -30 : 30;
  }
  
  return score;
}

function minimaxEnhanced(
  game: Chess, 
  depth: number, 
  alpha: number, 
  beta: number, 
  maximizingPlayer: boolean
): number {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoardEnhanced(game);
  }

  const moves = game.moves({ verbose: true });
  
  // Move ordering - prioritize captures and checks
  moves.sort((a, b) => {
    let scoreA = 0, scoreB = 0;
    if (a.captured) scoreA += PIECE_VALUES[a.captured] * 10;
    if (b.captured) scoreB += PIECE_VALUES[b.captured] * 10;
    if (a.san.includes('+')) scoreA += 50;
    if (b.san.includes('+')) scoreB += 50;
    return scoreB - scoreA;
  });
  
  if (maximizingPlayer) {
    let maxEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evaluation = minimaxEnhanced(game, depth - 1, alpha, beta, false);
      game.undo();
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const evaluation = minimaxEnhanced(game, depth - 1, alpha, beta, true);
      game.undo();
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function getBestMove(game: Chess, difficulty: 'easy' | 'medium' | 'hard'): Move | null {
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;

  // Much deeper search depths for harder AI
  const depths: Record<string, number> = {
    easy: 2,
    medium: 4,
    hard: 5
  };

  const depth = depths[difficulty];
  const isMaximizing = game.turn() === 'w';
  
  let bestMove: Move | null = null;
  let bestValue = isMaximizing ? -Infinity : Infinity;

  // Easy mode: 20% chance of random move
  if (difficulty === 'easy' && Math.random() < 0.2) {
    // Pick a random move that isn't terrible
    const safeMoves = moves.filter(m => {
      game.move(m);
      const val = evaluateBoardEnhanced(game);
      game.undo();
      // Don't make obviously losing moves
      return isMaximizing ? val > -500 : val < 500;
    });
    if (safeMoves.length > 0) {
      return safeMoves[Math.floor(Math.random() * safeMoves.length)];
    }
  }

  // Sort moves for better pruning
  moves.sort((a, b) => {
    let scoreA = 0, scoreB = 0;
    if (a.captured) scoreA += PIECE_VALUES[a.captured] * 10;
    if (b.captured) scoreB += PIECE_VALUES[b.captured] * 10;
    return isMaximizing ? scoreB - scoreA : scoreA - scoreB;
  });

  for (const move of moves) {
    game.move(move);
    const value = minimaxEnhanced(game, depth - 1, -Infinity, Infinity, !isMaximizing);
    game.undo();

    if (isMaximizing ? value > bestValue : value < bestValue) {
      bestValue = value;
      bestMove = move;
    }
  }

  // Medium mode: 10% chance to pick from top 3 moves instead of best
  if (difficulty === 'medium' && Math.random() < 0.1) {
    const rankedMoves: { move: Move; value: number }[] = [];
    for (const move of moves.slice(0, 10)) {
      game.move(move);
      const val = minimaxEnhanced(game, depth - 1, -Infinity, Infinity, !isMaximizing);
      game.undo();
      rankedMoves.push({ move, value: val });
    }
    rankedMoves.sort((a, b) => isMaximizing ? b.value - a.value : a.value - b.value);
    const topMoves = rankedMoves.slice(0, 3);
    if (topMoves.length > 1) {
      return topMoves[Math.floor(Math.random() * topMoves.length)].move;
    }
  }

  return bestMove;
}
