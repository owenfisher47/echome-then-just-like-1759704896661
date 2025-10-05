'use client';

import React from 'react';
import { Board } from '../types/game';

interface GameBoardProps {
  board: Board;
  onCellClick?: (row: number, col: number) => void;
  showShips?: boolean;
  title: string;
  disabled?: boolean;
}

const GameBoard: React.FC<GameBoardProps> = ({
  board,
  onCellClick,
  showShips = true,
  title,
  disabled = false,
}) => {
  const getCellClassName = (row: number, col: number) => {
    const cell = board[row][col];
    let baseClass = 'w-8 h-8 border cursor-pointer transition-colors duration-200 flex items-center justify-center text-xs font-bold ';

    if (disabled) {
      baseClass += 'cursor-not-allowed ';
    }

    switch (cell.state) {
      case 'water':
        return baseClass + 'cell-water hover:bg-blue-400';
      case 'ship':
        return baseClass + (showShips ? 'cell-ship hover:bg-gray-600' : 'cell-water hover:bg-blue-400');
      case 'hit':
        return baseClass + 'cell-hit text-white';
      case 'miss':
        return baseClass + 'cell-miss text-gray-600';
      case 'sunk':
        return baseClass + 'cell-sunk text-white';
      default:
        return baseClass + 'cell-water';
    }
  };

  const getCellContent = (row: number, col: number) => {
    const cell = board[row][col];
    
    if (cell.state === 'hit') return '💥';
    if (cell.state === 'miss') return '💧';
    if (cell.state === 'sunk') return '☠️';
    
    return '';
  };

  const handleCellClick = (row: number, col: number) => {
    if (!disabled && onCellClick) {
      onCellClick(row, col);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-xl font-bold text-white mb-4">{title}</h3>
      <div className="grid grid-cols-10 gap-1 p-4 bg-blue-900 rounded-lg border-4 border-blue-800">
        {board.map((row, rowIndex) =>
          row.map((_, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={getCellClassName(rowIndex, colIndex)}
              onClick={() => handleCellClick(rowIndex, colIndex)}
            >
              {getCellContent(rowIndex, colIndex)}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default GameBoard;