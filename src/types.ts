// Direction enum for snake movement
export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
}

// Position interface for coordinates
export interface Position {
  x: number;
  y: number;
}

// Game state enum
export enum GameState {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
}

// Game configuration interface
export interface GameConfig {
  canvasWidth: number;
  canvasHeight: number;
  gridSize: number;
  initialSpeed: number;
  speedIncrement: number;
}

// Snake segment interface
export interface SnakeSegment extends Position {}

// Food interface
export interface Food extends Position {
  type: 'normal' | 'bonus';
  points: number;
}

// Game statistics
export interface GameStats {
  score: number;
  highScore: number;
  foodEaten: number;
}

// Key mapping type
export type KeyMap = {
  [key: string]: Direction;
};
