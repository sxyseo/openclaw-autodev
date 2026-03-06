import {
  Direction,
  Position,
  GameState,
  GameConfig,
  Food,
  GameStats,
  KeyMap,
} from './types';
import { Renderer } from './renderer';

export class Game {
  private snake: Position[] = [];
  private direction: Direction = Direction.RIGHT;
  private nextDirection: Direction = Direction.RIGHT;
  private food: Food | null = null;
  private state: GameState = GameState.IDLE;
  private config: GameConfig;
  private renderer: Renderer;
  private stats: GameStats;
  private lastUpdateTime: number = 0;
  private gameSpeed: number;
  private animationFrameId: number | null = null;

  // Key mapping for direction control
  private readonly keyMap: KeyMap = {
    ArrowUp: Direction.UP,
    ArrowDown: Direction.DOWN,
    ArrowLeft: Direction.LEFT,
    ArrowRight: Direction.RIGHT,
  };

  // Opposite directions (can't reverse)
  private readonly oppositeDirections: Record<Direction, Direction> = {
    [Direction.UP]: Direction.DOWN,
    [Direction.DOWN]: Direction.UP,
    [Direction.LEFT]: Direction.RIGHT,
    [Direction.RIGHT]: Direction.LEFT,
  };

  constructor(canvas: HTMLCanvasElement, config?: Partial<GameConfig>) {
    // Default configuration
    this.config = {
      canvasWidth: config?.canvasWidth || 400,
      canvasHeight: config?.canvasHeight || 400,
      gridSize: config?.gridSize || 20,
      initialSpeed: config?.initialSpeed || 100,
      speedIncrement: config?.speedIncrement || 2,
    };

    this.gameSpeed = this.config.initialSpeed;

    // Initialize renderer
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2D context from canvas');
    }
    this.renderer = new Renderer(ctx, this.config);

    // Initialize stats
    this.stats = {
      score: 0,
      highScore: this.loadHighScore(),
      foodEaten: 0,
    };

    // Initialize game
    this.init();

    // Setup event listeners
    this.setupEventListeners();

    // Draw initial screen
    this.renderer.drawStartScreen();

    // Update UI
    this.updateUI();
  }

  // Initialize/reset game state
  private init(): void {
    // Calculate center position
    const centerX = Math.floor(this.config.canvasWidth / this.config.gridSize / 2);
    const centerY = Math.floor(this.config.canvasHeight / this.config.gridSize / 2);

    // Initialize snake in the center
    this.snake = [
      { x: centerX, y: centerY },
      { x: centerX - 1, y: centerY },
      { x: centerX - 2, y: centerY },
    ];

    // Reset direction
    this.direction = Direction.RIGHT;
    this.nextDirection = Direction.RIGHT;

    // Reset speed
    this.gameSpeed = this.config.initialSpeed;

    // Reset stats
    this.stats.score = 0;
    this.stats.foodEaten = 0;

    // Generate initial food
    this.generateFood();
  }

  // Setup keyboard event listeners
  private setupEventListeners(): void {
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
  }

  // Handle keyboard input
  private handleKeyDown(event: KeyboardEvent): void {
    // Handle direction keys
    if (event.key in this.keyMap) {
      event.preventDefault();
      const newDirection = this.keyMap[event.key];

      // Start game if idle
      if (this.state === GameState.IDLE) {
        this.start();
      }

      // Update direction (prevent reversing)
      if (
        this.state === GameState.PLAYING &&
        this.oppositeDirections[this.direction] !== newDirection
      ) {
        this.nextDirection = newDirection;
      }
    }

    // Handle pause
    if (event.key === ' ') {
      event.preventDefault();
      if (this.state === GameState.PLAYING) {
        this.pause();
      } else if (this.state === GameState.PAUSED) {
        this.resume();
      }
    }

    // Handle restart
    if (event.key === 'r' || event.key === 'R') {
      event.preventDefault();
      this.restart();
    }
  }

  // Start the game
  private start(): void {
    this.state = GameState.PLAYING;
    this.lastUpdateTime = performance.now();
    this.gameLoop();
  }

  // Pause the game
  private pause(): void {
    this.state = GameState.PAUSED;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.renderer.drawPause();
  }

  // Resume the game
  private resume(): void {
    this.state = GameState.PLAYING;
    this.lastUpdateTime = performance.now();
    this.gameLoop();
  }

  // Restart the game
  private restart(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.state = GameState.IDLE;
    this.init();
    this.updateUI();
    this.renderer.drawStartScreen();
  }

  // Game over
  private gameOver(): void {
    this.state = GameState.GAME_OVER;

    // Update high score
    if (this.stats.score > this.stats.highScore) {
      this.stats.highScore = this.stats.score;
      this.saveHighScore(this.stats.highScore);
    }

    this.updateUI();
    this.renderer.drawGameOver(this.stats.score);
  }

  // Main game loop
  private gameLoop(): void {
    if (this.state !== GameState.PLAYING) return;

    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastUpdateTime;

    if (deltaTime >= this.gameSpeed) {
      this.lastUpdateTime = currentTime;
      this.update();
    }

    this.render();
    this.animationFrameId = requestAnimationFrame(() => this.gameLoop());
  }

  // Update game state
  private update(): void {
    // Update direction
    this.direction = this.nextDirection;

    // Calculate new head position
    const head = { ...this.snake[0] };

    switch (this.direction) {
      case Direction.UP:
        head.y -= 1;
        break;
      case Direction.DOWN:
        head.y += 1;
        break;
      case Direction.LEFT:
        head.x -= 1;
        break;
      case Direction.RIGHT:
        head.x += 1;
        break;
    }

    // Check wall collision
    const gridWidth = this.config.canvasWidth / this.config.gridSize;
    const gridHeight = this.config.canvasHeight / this.config.gridSize;

    if (head.x < 0 || head.x >= gridWidth || head.y < 0 || head.y >= gridHeight) {
      this.gameOver();
      return;
    }

    // Check self collision
    if (this.checkSelfCollision(head)) {
      this.gameOver();
      return;
    }

    // Add new head
    this.snake.unshift(head);

    // Check food collision
    if (this.food && head.x === this.food.x && head.y === this.food.y) {
      this.eatFood();
    } else {
      // Remove tail if no food eaten
      this.snake.pop();
    }
  }

  // Check collision with self
  private checkSelfCollision(head: Position): boolean {
    return this.snake.some(
      (segment) => segment.x === head.x && segment.y === head.y
    );
  }

  // Eat food
  private eatFood(): void {
    if (!this.food) return;

    // Update score
    this.stats.score += this.food.points;
    this.stats.foodEaten++;

    // Increase speed
    this.gameSpeed = Math.max(50, this.gameSpeed - this.config.speedIncrement);

    // Generate new food
    this.generateFood();

    // Update UI
    this.updateUI();
  }

  // Generate food at random position
  private generateFood(): void {
    const gridWidth = this.config.canvasWidth / this.config.gridSize;
    const gridHeight = this.config.canvasHeight / this.config.gridSize;

    let position: Position;
    let attempts = 0;
    const maxAttempts = 100;

    do {
      position = {
        x: Math.floor(Math.random() * gridWidth),
        y: Math.floor(Math.random() * gridHeight),
      };
      attempts++;
    } while (
      this.isPositionOccupied(position) &&
      attempts < maxAttempts
    );

    // Determine food type (10% chance for bonus)
    const isBonus = Math.random() < 0.1;

    this.food = {
      ...position,
      type: isBonus ? 'bonus' : 'normal',
      points: isBonus ? 3 : 1,
    };
  }

  // Check if position is occupied by snake
  private isPositionOccupied(position: Position): boolean {
    return this.snake.some(
      (segment) => segment.x === position.x && segment.y === position.y
    );
  }

  // Render the game
  private render(): void {
    this.renderer.clear();

    if (this.food) {
      this.renderer.drawFood(this.food);
    }

    this.renderer.drawSnake(this.snake);
  }

  // Update UI elements
  private updateUI(): void {
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');

    if (scoreElement) {
      scoreElement.textContent = this.stats.score.toString();
    }

    if (highScoreElement) {
      highScoreElement.textContent = this.stats.highScore.toString();
    }
  }

  // Load high score from localStorage
  private loadHighScore(): number {
    const saved = localStorage.getItem('snakeHighScore');
    return saved ? parseInt(saved, 10) : 0;
  }

  // Save high score to localStorage
  private saveHighScore(score: number): void {
    localStorage.setItem('snakeHighScore', score.toString());
  }

  // Cleanup
  public destroy(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    document.removeEventListener('keydown', this.handleKeyDown.bind(this));
  }
}
