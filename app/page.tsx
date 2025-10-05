'use client';

import React, { useState, useCallback, useEffect } from 'react';
import GameBoard from './components/GameBoard';
import ShipPlacement from './components/ShipPlacement';
import GameStatus from './components/GameStatus';
import { GameState, ShipTemplate } from './types/game';
import {
  createEmptyBoard,
  placeShipsRandomly,
  attack,
  getRandomTarget,
  checkWinCondition,
  SHIP_TEMPLATES,
} from './utils/gameLogic';

const BattleshipGame: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    phase: 'setup',
    currentPlayer: 'player',
    playerBoard: createEmptyBoard(),
    computerBoard: createEmptyBoard(),
    playerShips: [],
    computerShips: [],
    winner: null,
    message: 'Place your ships to begin the battle!',
  });

  const [remainingShipTemplates, setRemainingShipTemplates] = useState<ShipTemplate[]>([...SHIP_TEMPLATES]);

  // Initialize computer ships
  useEffect(() => {
    const { board, ships } = placeShipsRandomly();
    setGameState(prev => ({
      ...prev,
      computerBoard: board,
      computerShips: ships,
    }));
  }, []);

  const handleShipPlaced = useCallback((newBoard: any, newShip: any) => {
    setGameState(prev => ({
      ...prev,
      playerBoard: newBoard,
      playerShips: [...prev.playerShips, newShip],
    }));

    setRemainingShipTemplates(prev => 
      prev.filter(template => template.id !== newShip.id)
    );

    if (remainingShipTemplates.length === 1) {
      // All ships placed, start the game
      setGameState(prev => ({
        ...prev,
        phase: 'playing',
        message: 'All ships placed! Choose your target and fire!',
      }));
      setRemainingShipTemplates([]);
    }
  }, [remainingShipTemplates.length]);

  const handleRandomPlacement = useCallback(() => {
    const { board, ships } = placeShipsRandomly();
    setGameState(prev => ({
      ...prev,
      playerBoard: board,
      playerShips: ships,
      phase: 'playing',
      message: 'Ships placed randomly! Choose your target and fire!',
    }));
    setRemainingShipTemplates([]);
  }, []);

  const handlePlayerAttack = useCallback((row: number, col: number) => {
    if (gameState.phase !== 'playing' || gameState.currentPlayer !== 'player') {
      return;
    }

    const { newBoard, newShips, hit, sunk } = attack(
      gameState.computerBoard,
      gameState.computerShips,
      row,
      col
    );

    let message = hit ? (sunk ? 'Direct hit! Enemy ship sunk!' : 'Direct hit!') : 'Miss!';
    
    const allComputerShipsSunk = checkWinCondition(newShips);
    
    setGameState(prev => ({
      ...prev,
      computerBoard: newBoard,
      computerShips: newShips,
      currentPlayer: hit && !allComputerShipsSunk ? 'player' : 'computer',
      winner: allComputerShipsSunk ? 'player' : null,
      phase: allComputerShipsSunk ? 'gameOver' : 'playing',
      message: allComputerShipsSunk ? 'Congratulations! You sunk all enemy ships!' : message,
    }));

    // If it's not game over and player missed, computer attacks after a delay
    if (!hit && !allComputerShipsSunk) {
      setTimeout(() => {
        handleComputerAttack();
      }, 1000);
    }
  }, [gameState]);

  const handleComputerAttack = useCallback(() => {
    const target = getRandomTarget(gameState.playerBoard);
    if (!target) return;

    const { newBoard, newShips, hit, sunk } = attack(
      gameState.playerBoard,
      gameState.playerShips,
      target.row,
      target.col
    );

    let message = hit ? (sunk ? 'Your ship was sunk!' : 'Your ship was hit!') : 'Computer missed!';
    
    const allPlayerShipsSunk = checkWinCondition(newShips);

    setGameState(prev => ({
      ...prev,
      playerBoard: newBoard,
      playerShips: newShips,
      currentPlayer: hit && !allPlayerShipsSunk ? 'computer' : 'player',
      winner: allPlayerShipsSunk ? 'computer' : null,
      phase: allPlayerShipsSunk ? 'gameOver' : 'playing',
      message: allPlayerShipsSunk ? 'Game Over! All your ships were sunk!' : message,
    }));

    // If computer hit and game is not over, computer attacks again after a delay
    if (hit && !allPlayerShipsSunk) {
      setTimeout(() => {
        handleComputerAttack();
      }, 1000);
    }
  }, [gameState]);

  const handleRestart = useCallback(() => {
    const { board: computerBoard, ships: computerShips } = placeShipsRandomly();
    
    setGameState({
      phase: 'setup',
      currentPlayer: 'player',
      playerBoard: createEmptyBoard(),
      computerBoard,
      playerShips: [],
      computerShips,
      winner: null,
      message: 'Place your ships to begin the battle!',
    });
    
    setRemainingShipTemplates([...SHIP_TEMPLATES]);
  }, []);

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          ⚓ BATTLESHIP ⚓
        </h1>

        {gameState.phase === 'setup' ? (
          <div className="flex justify-center">
            <ShipPlacement
              board={gameState.playerBoard}
              ships={gameState.playerShips}
              remainingShips={remainingShipTemplates}
              onShipPlaced={handleShipPlaced}
              onRandomPlacement={handleRandomPlacement}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="flex justify-center">
              <GameBoard
                board={gameState.playerBoard}
                showShips={true}
                title="Your Fleet"
                disabled={true}
              />
            </div>

            <div className="flex justify-center">
              <GameStatus
                currentPlayer={gameState.currentPlayer}
                winner={gameState.winner}
                message={gameState.message}
                playerShips={gameState.playerShips}
                computerShips={gameState.computerShips}
                onRestart={handleRestart}
              />
            </div>

            <div className="flex justify-center">
              <GameBoard
                board={gameState.computerBoard}
                onCellClick={handlePlayerAttack}
                showShips={false}
                title="Enemy Waters"
                disabled={
                  gameState.currentPlayer !== 'player' || 
                  gameState.phase === 'gameOver'
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BattleshipGame;