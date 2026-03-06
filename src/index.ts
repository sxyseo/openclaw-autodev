// Snake Game - TypeScript Implementation

interface Position {
  x: number;
  y: number;
}

enum Direction {
  Up = 'Up',
  Down = 'Down',
  Left = 'Left',
  Right = 'Right'
}

class SnakeGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private gridSize: number = 20;
  private tileCount: number;
  
  private snake: Position[] = [];
  private food: Position = { x: 0, y: 0 };
  private direction: Direction = Direction.Right;
  private nextDirection: Direction = Direction.Right;
  
  private score: number = 0;
  private highScore: number = 0;
  private gameLoop: number | null = null;
  private gameSpeed: number = 100;
  private isPaused: boolean = false;
  private isGameOver: boolean = false;
  
  private scoreElement: HTMLElement;
  private highScoreElement: HTMLElement;

  constructor() {
    this.canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d')!;
    this.tileCount = this.canvas.width / this.gridSize;
    
    this.scoreElement = document.getElementById('score')!;
    this.highScoreElement = document.getElementById('highScore')!;
    
    this.loadHighScore();
    this.init();
    this.setupEventListeners();
  }

  private init(): void {
    // Initialize snake in the middle
    const startX = Math.floor(this.tileCount / 2);
    const startY = Math.floor(this.tileCount / 2);
    
    this.snake = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY }
    ];
    
    this.direction = Direction.Right;
    this.nextDirection = Direction.Right;
    this.score = 0;
    this.isPaused = false;
    this.isGameOver = false;
    
    this.updateScoreDisplay();
    this.spawnFood();
  }

  private loadHighScore(): void {
    const saved = localStorage.getItem('snakeHighScore');
    if (saved) {
      this.highScore = parseInt(saved, 10);
      this.highScoreElement.textContent = this.highScore.toString();
    }
  }

  private saveHighScore(): void {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.highScoreElement.textContent = this.highScore.toString();
      localStorage.setItem('snakeHighScore', this.highScore.toString());
    }
  }

  private setupEventListeners(): void {
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      // Prevent default for game keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyR'].includes(e.code)) {
        e.preventDefault();
      }

      switch (e.code) {
        case 'ArrowUp':
          if (this.direction !== Direction.Down) {
            this.nextDirection = Direction.Up;
          }
          break;
        case 'ArrowDown':
          if (this.direction !== Direction.Up) {
            this.nextDirection = Direction.Down;
          }
          break;
        case 'ArrowLeft':
          if (this.direction !== Direction.Right) {
            this.nextDirection = Direction.Left;
          }
          break;
        case 'ArrowRight':
          if (this.direction !== Direction.Left) {
            this.nextDirection = Direction.Right;
          }
          break;
        case 'Space':
          this.togglePause();
          break;
        case 'KeyR':
          this.restart();
          break;
      }
    });
  }

  private togglePause(): void {
    if (this.isGameOver) return;
    
    this.isPaused = !this.isPaused;
    if (!this.isPaused && this.gameLoop === null) {
      this.startGameLoop();
    }
  }

  private restart(): void {
    if (this.gameLoop !== null) {
      cancelAnimationFrame(this.gameLoop);
      this.gameLoop = null;
    }
    this.init();
    this.startGameLoop();
  }

  private spawnFood(): void {
    let newFood: Position;
    let isOnSnake: boolean;
    
    do {
      newFood = {
        x: Math.floor(Math.random() * this.tileCount),
        y: Math.floor(Math.random() * this.tileCount)
      };
      
      isOnSnake = this.snake.some(
        segment => segment.x === newFood.x && segment.y === newFood.y
      );
    } while (isOnSnake);
    
    this.food = newFood;
  }

  private update(): void {
    if (this.isPaused || this.isGameOver) return;

    this.direction = this.nextDirection;
    
    // Calculate new head position
    const head = { ...this.snake[0] };
    
    switch (this.direction) {
      case Direction.Up:
        head.y--;
        break;
      case Direction.Down:
        head.y++;
        break;
      case Direction.Left:
        head.x--;
        break;
      case Direction.Right:
        head.x++;
        break;
    }

    // Check wall collision
    if (head.x < 0 || head.x >= this.tileCount || 
        head.y < 0 || head.y >= this.tileCount) {
      this.gameOver();
      return;
    }

    // Check self collision
    if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      this.gameOver();
      return;
    }

    // Add new head
    this.snake.unshift(head);

    // Check food collision
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10;
      this.updateScoreDisplay();
      this.saveHighScore();
      this.spawnFood();
    } else {
      // Remove tail if no food eaten
      this.snake.pop();
    }
  }

  private gameOver(): void {
    this.isGameOver = true;
    if (this.gameLoop !== null) {
      cancelAnimationFrame(this.gameLoop);
      this.gameLoop = null;
    }
  }

  private updateScoreDisplay(): void {
    this.scoreElement.textContent = this.score.toString();
  }

  private draw(): void {
    // Clear canvas
    this.ctx.fillStyle = '#1a1a2e';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw grid (subtle)
    this.ctx.strokeStyle = '#252540';
    this.ctx.lineWidth = 0.5;
    for (let i = 0; i <= this.tileCount; i++) {
      this.ctx.beginPath();
      this.ctx.moveTo(i * this.gridSize, 0);
      this.ctx.lineTo(i * this.gridSize, this.canvas.height);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(0, i * this.gridSize);
      this.ctx.lineTo(this.canvas.width, i * this.gridSize);
      this.ctx.stroke();
    }

    // Draw food
    this.ctx.fillStyle = '#ff6b6b';
    this.ctx.shadowColor = '#ff6b6b';
    this.ctx.shadowBlur = 10;
    this.ctx.beginPath();
    this.ctx.arc(
      this.food.x * this.gridSize + this.gridSize / 2,
      this.food.y * this.gridSize + this.gridSize / 2,
      this.gridSize / 2 - 2,
      0,
      Math.PI * 2
    );
    this.ctx.fill();
    this.ctx.shadowBlur = 0;

    // Draw snake
    this.snake.forEach((segment, index) => {
      const isHead = index === 0;
      
      // Gradient from head to tail
      const greenValue = Math.floor(255 - (index * 3));
      this.ctx.fillStyle = isHead ? '#00ff88' : `rgb(0, ${greenValue}, ${136})`;
      
      if (isHead) {
        this.ctx.shadowColor = '#00ff88';
        this.ctx.shadowBlur = 15;
      }
      
      // Draw rounded rectangle for snake segment
      const x = segment.x * this.gridSize + 1;
      const y = segment.y * this.gridSize + 1;
      const size = this.gridSize - 2;
      const radius = 4;
      
      this.ctx.beginPath();
      this.ctx.roundRect(x, y, size, size, radius);
      this.ctx.fill();
      
      this.ctx.shadowBlur = 0;
    });

    // Draw pause overlay
    if (this.isPaused) {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.fillStyle = '#00ff88';
      this.ctx.font = 'bold 30px Segoe UI';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2);
      
      this.ctx.fillStyle = '#888';
      this.ctx.font = '16px Segoe UI';
      this.ctx.fillText('Press SPACE to resume', this.canvas.width / 2, this.canvas.height / 2 + 30);
    }

    // Draw game over overlay
    if (this.isGameOver) {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.fillStyle = '#ff6b6b';
      this.ctx.font = 'bold 30px Segoe UI';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 20);
      
      this.ctx.fillStyle = '#00ff88';
      this.ctx.font = '20px Segoe UI';
      this.ctx.fillText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 20);
      
      this.ctx.fillStyle = '#888';
      this.ctx.font = '16px Segoe UI';
      this.ctx.fillText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 50);
    }
  }

  private lastTime: number = 0;

  private gameLoopFn = (currentTime: number): void => {
    if (this.isGameOver) return;
    
    if (currentTime - this.lastTime >= this.gameSpeed) {
      this.update();
      this.lastTime = currentTime;
    }
    
    this.draw();
    
    if (!this.isPaused && !this.isGameOver) {
      this.gameLoop = requestAnimationFrame(this.gameLoopFn);
    }
  };

  private startGameLoop(): void {
    this.lastTime = performance.now();
    this.gameLoop = requestAnimationFrame(this.gameLoopFn);
  }

  public start(): void {
    this.startGameLoop();
  }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const game = new SnakeGame();
  game.start();
});
