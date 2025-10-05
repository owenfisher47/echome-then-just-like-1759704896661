'use client';

import React, { useState } from 'react';
import { Board, Ship, ShipTemplate } from '../types/game';
import { canPlaceShip, placeShip } from '../utils/gameLogic';

interface ShipPlacementProps {
  board: Board;
  ships: Ship[];
  remainingShips: ShipTemplate[];
  onShipPlaced: (newBoard: Board, newShip: Ship) => void;
  onRandomPlacement: () => void;
}

const ShipPlacement: React.FC<ShipPlacementProps> = ({
  board,
  ships,
  remainingShips,
  onShipPlaced,
  onRandomPlacement,
}) => {
  const [selectedShip, setSelectedShip] = useState<ShipTemplate | null>(
    remainingShips.length > 0 ? remainingShips[0] : null
  );
  const [isHorizontal, setIsHorizontal] = useState(true);
  const [hoveredCells, setHoveredCells] = useState<Array<{ row: number; col: number }>>([]);

  const handleCellHover = (row: number, col: number) => {
    if (!selectedShip) return;

    const cells = [];
    for (let i = 0; i < selectedShip.size; i++) {
      const currentRow = isHorizontal ? row : row + i;
      const currentCol = isHorizontal ? col + i : col;
      cells.push({ row: currentRow, col: currentCol });
    }

    if (canPlaceShip(board, row, col, selectedShip.size, isHorizontal)) {
      setHoveredCells(cells);
    } else {
      setHoveredCells([]);
    }
  };

  const handleCellClick = (row: number, col: number) => {
    if (!selectedShip) return;

    if (canPlaceShip(board, row, col, selectedShip.size, isHorizontal)) {
      const { newBoard, newShip } = placeShip(board, selectedShip, row, col, isHorizontal);
      onShipPlaced(newBoard, newShip);
      
      const nextShipIndex = remainingShips.findIndex(ship => ship.id === selectedShip.id) + 1;
      if (nextShipIndex < remainingShips.length) {
        setSelectedShip(remainingShips[nextShipIndex]);
      } else {
        setSelectedShip(null);
      }
      setHoveredCells([]);
    }
  };

  const getCellClassName = (row: number, col: number) => {
    const cell = board[row][col];
    let baseClass = 'w-8 h-8 border cursor-pointer transition-colors duration-200 ';

    const isHovered = hoveredCells.some(cell => cell.row === row && cell.col === col);
    
    if (cell.hasShip) {
      return baseClass + 'cell-ship';
    } else if (isHovered) {
      const canPlace = selectedShip && canPlaceShip(board, hoveredCells[0].row, hoveredCells[0].col, selectedShip.size, isHorizontal);
      return baseClass + (canPlace ? 'bg-green-400' : 'bg-red-400');
    } else {
      return baseClass + 'cell-water hover:bg-blue-400';
    }
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <h2 className="text-2xl font-bold text-white">Place Your Ships</h2>
      
      <div className="flex flex-wrap gap-4 justify-center">
        <div className="bg-white p-4 rounded-lg">
          <h4 className="font-bold mb-2">Ships to Place:</h4>
          <div className="space-y-2">
            {remainingShips.map((ship) => (
              <div
                key={ship.id}
                className={`p-2 rounded cursor-pointer transition-colors ${
                  selectedShip?.id === ship.id
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
                onClick={() => setSelectedShip(ship)}
              >
                {ship.name} (Size: {ship.size})
              </div>
            ))}
          </div>
        </div>

        {selectedShip && (
          <div className="bg-white p-4 rounded-lg">
            <h4 className="font-bold mb-2">Placing: {selectedShip.name}</h4>
            <div className="space-y-2">
              <button
                className={`w-full p-2 rounded transition-colors ${
                  isHorizontal
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
                onClick={() => setIsHorizontal(true)}
              >
                Horizontal
              </button>
              <button
                className={`w-full p-2 rounded transition-colors ${
                  !isHorizontal
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
                onClick={() => setIsHorizontal(false)}
              >
                Vertical
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded transition-colors"
        onClick={onRandomPlacement}
      >
        Random Placement
      </button>

      <div className="grid grid-cols-10 gap-1 p-4 bg-blue-900 rounded-lg border-4 border-blue-800">
        {board.map((row, rowIndex) =>
          row.map((_, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={getCellClassName(rowIndex, colIndex)}
              onClick={() => handleCellClick(rowIndex, colIndex)}
              onMouseEnter={() => handleCellHover(rowIndex, colIndex)}
              onMouseLeave={() => setHoveredCells([])}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default ShipPlacement;