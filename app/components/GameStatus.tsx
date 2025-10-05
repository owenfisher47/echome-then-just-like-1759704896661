'use client';

import React from 'react';
import { Ship } from '../types/game';

interface GameStatusProps {
  currentPlayer: 'player' | 'computer';
  winner: 'player' | 'computer' | null;
  message: string;
  playerShips: Ship[];
  computerShips: Ship[];
  onRestart: () => void;
}

const GameStatus: React.FC<GameStatusProps> = ({
  currentPlayer,
  winner,
  message,
  playerShips,
  computerShips,
  onRestart,
}) => {
  const getShipStatus = (ships: Ship[]) => {
    const total = ships.length;
    const sunk = ships.filter(ship => ship.isSunk).length;
    return { total, sunk, remaining: total - sunk };
  };

  const playerStatus = getShipStatus(playerShips);
  const computerStatus = getShipStatus(computerShips);

  return (
    <div className="bg-white rounded-lg p-6 shadow-lg">
      <h2 className="text-2xl font-bold text-center mb-4">
        {winner ? `🎉 ${winner === 'player' ? 'You Win!' : 'Computer Wins!'} 🎉` : 'Battle in Progress'}
      </h2>
      
      <div className="text-center mb-4">
        <p className="text-lg font-semibold">{message}</p>
        {!winner && (
          <p className="text-sm text-gray-600 mt-1">
            Current Turn: {currentPlayer === 'player' ? 'Your Turn' : 'Computer\'s Turn'}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center">
          <h3 className="font-bold text-blue-600 mb-2">Your Fleet</h3>
          <p className="text-sm">Ships Remaining: {playerStatus.remaining}</p>
          <p className="text-sm">Ships Sunk: {playerStatus.sunk}</p>
        </div>
        
        <div className="text-center">
          <h3 className="font-bold text-red-600 mb-2">Enemy Fleet</h3>
          <p className="text-sm">Ships Remaining: {computerStatus.remaining}</p>
          <p className="text-sm">Ships Sunk: {computerStatus.sunk}</p>
        </div>
      </div>

      <div className="space-y-2">
        <div>
          <h4 className="font-semibold text-sm text-blue-600">Your Ships:</h4>
          <div className="flex flex-wrap gap-1">
            {playerShips.map(ship => (
              <span
                key={ship.id}
                className={`text-xs px-2 py-1 rounded ${
                  ship.isSunk ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'
                }`}
              >
                {ship.name} {ship.isSunk ? '☠️' : '🚢'}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-sm text-red-600">Enemy Ships:</h4>
          <div className="flex flex-wrap gap-1">
            {computerShips.map(ship => (
              <span
                key={ship.id}
                className={`text-xs px-2 py-1 rounded ${
                  ship.isSunk ? 'bg-red-200 text-red-800' : 'bg-gray-200 text-gray-800'
                }`}
              >
                {ship.isSunk ? `${ship.name} ☠️` : '❓'}
              </span>
            ))}
          </div>
        </div>
      </div>

      <button
        className="w-full mt-4 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded transition-colors"
        onClick={onRestart}
      >
        New Game
      </button>
    </div>
  );
};

export default GameStatus;