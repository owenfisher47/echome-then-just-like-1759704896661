import { Board, Cell, Ship, ShipTemplate } from '../types/game';

export const BOARD_SIZE = 10;

export const SHIP_TEMPLATES: ShipTemplate[] = [
  { id: 'carrier', name: 'Carrier', size: 5 },
  { id: 'battleship', name: 'Battleship', size: 4 },
  { id: 'cruiser', name: 'Cruiser', size: 3 },
  { id: 'submarine', name: 'Submarine', size: 3 },
  { id: 'destroyer', name: 'Destroyer', size: 2 },
];

export const createEmptyBoard = (): Board => {
  return Array(BOARD_SIZE).fill(null).map(() =>
    Array(BOARD_SIZE).fill(null).map((): Cell => ({
      state: 'water',
      hasShip: false,
      isHit: false,
    }))
  );
};

export const canPlaceShip = (
  board: Board,
  row: number,
  col: number,
  size: number,
  horizontal: boolean
): boolean => {
  // Check if ship fits within board boundaries
  if (horizontal) {
    if (col + size > BOARD_SIZE) return false;
  } else {
    if (row + size > BOARD_SIZE) return false;
  }

  // Check if all positions are available (no ships and no adjacent ships)
  for (let i = 0; i < size; i++) {
    const currentRow = horizontal ? row : row + i;
    const currentCol = horizontal ? col + i : col;

    // Check current position
    if (board[currentRow][currentCol].hasShip) return false;

    // Check adjacent positions
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const adjRow = currentRow + dr;
        const adjCol = currentCol + dc;

        if (
          adjRow >= 0 &&
          adjRow < BOARD_SIZE &&
          adjCol >= 0 &&
          adjCol < BOARD_SIZE
        ) {
          if (board[adjRow][adjCol].hasShip) return false;
        }
      }
    }
  }

  return true;
};

export const placeShip = (
  board: Board,
  ship: ShipTemplate,
  row: number,
  col: number,
  horizontal: boolean
): { newBoard: Board; newShip: Ship } => {
  const newBoard = board.map(row => row.map(cell => ({ ...cell })));
  const positions = [];

  for (let i = 0; i < ship.size; i++) {
    const currentRow = horizontal ? row : row + i;
    const currentCol = horizontal ? col + i : col;

    newBoard[currentRow][currentCol] = {
      state: 'ship',
      hasShip: true,
      isHit: false,
      shipId: ship.id,
    };

    positions.push({ row: currentRow, col: currentCol });
  }

  const newShip: Ship = {
    id: ship.id,
    name: ship.name,
    size: ship.size,
    positions,
    isSunk: false,
  };

  return { newBoard, newShip };
};

export const placeShipsRandomly = (): { board: Board; ships: Ship[] } => {
  let board = createEmptyBoard();
  const ships: Ship[] = [];

  for (const shipTemplate of SHIP_TEMPLATES) {
    let placed = false;
    let attempts = 0;

    while (!placed && attempts < 100) {
      const horizontal = Math.random() < 0.5;
      const maxRow = horizontal ? BOARD_SIZE : BOARD_SIZE - shipTemplate.size;
      const maxCol = horizontal ? BOARD_SIZE - shipTemplate.size : BOARD_SIZE;
      const row = Math.floor(Math.random() * maxRow);
      const col = Math.floor(Math.random() * maxCol);

      if (canPlaceShip(board, row, col, shipTemplate.size, horizontal)) {
        const { newBoard, newShip } = placeShip(board, shipTemplate, row, col, horizontal);
        board = newBoard;
        ships.push(newShip);
        placed = true;
      }

      attempts++;
    }
  }

  return { board, ships };
};

export const attack = (
  board: Board,
  ships: Ship[],
  row: number,
  col: number
): { newBoard: Board; newShips: Ship[]; hit: boolean; sunk: boolean } => {
  const newBoard = board.map(row => row.map(cell => ({ ...cell })));
  const newShips = ships.map(ship => ({ ...ship, positions: [...ship.positions] }));
  
  const cell = newBoard[row][col];
  
  if (cell.isHit) {
    return { newBoard, newShips, hit: false, sunk: false };
  }

  cell.isHit = true;

  if (cell.hasShip) {
    cell.state = 'hit';
    
    // Find the ship that was hit
    const hitShip = newShips.find(ship => ship.id === cell.shipId);
    
    if (hitShip) {
      // Check if ship is sunk
      const allPositionsHit = hitShip.positions.every(pos => 
        newBoard[pos.row][pos.col].isHit
      );

      if (allPositionsHit) {
        hitShip.isSunk = true;
        
        // Mark all ship positions as sunk
        hitShip.positions.forEach(pos => {
          newBoard[pos.row][pos.col].state = 'sunk';
        });

        return { newBoard, newShips, hit: true, sunk: true };
      }
    }

    return { newBoard, newShips, hit: true, sunk: false };
  } else {
    cell.state = 'miss';
    return { newBoard, newShips, hit: false, sunk: false };
  }
};

export const getRandomTarget = (board: Board): { row: number; col: number } | null => {
  const availableTargets = [];
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (!board[row][col].isHit) {
        availableTargets.push({ row, col });
      }
    }
  }

  if (availableTargets.length === 0) return null;

  return availableTargets[Math.floor(Math.random() * availableTargets.length)];
};

export const checkWinCondition = (ships: Ship[]): boolean => {
  return ships.every(ship => ship.isSunk);
};