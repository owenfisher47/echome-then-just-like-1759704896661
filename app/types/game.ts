export type CellState = 'water' | 'ship' | 'hit' | 'miss' | 'sunk';

export interface Cell {
  state: CellState;
  hasShip: boolean;
  isHit: boolean;
  shipId?: string;
}

export type Board = Cell[][];

export interface Ship {
  id: string;
  name: string;
  size: number;
  positions: Array<{ row: number; col: number }>;
  isSunk: boolean;
}

export type GamePhase = 'setup' | 'playing' | 'gameOver';

export interface GameState {
  phase: GamePhase;
  currentPlayer: 'player' | 'computer';
  playerBoard: Board;
  computerBoard: Board;
  playerShips: Ship[];
  computerShips: Ship[];
  winner: 'player' | 'computer' | null;
  message: string;
}

export interface ShipTemplate {
  id: string;
  name: string;
  size: number;
}