import { Position, Food, GameConfig } from './types';

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private config: GameConfig;

  constructor(ctx: CanvasRenderingContext2D, config: GameConfig) {
    this.ctx = ctx;
    this.config = config;
  }

  // Clear the canvas
  clear(): void {
    this.ctx.fillStyle = '#1a1a2e';
    this.ctx.fillRect(0, 0, this.config.canvasWidth, this.config.canvasHeight);

    // Draw grid pattern
    this.drawGrid();
  }

  // Draw grid pattern for visual effect
  private drawGrid(): void {
    this.ctx.strokeStyle = 'rgba(0, 255, 136, 0.05)';
    this.ctx.lineWidth = 1;

    for (let x = 0; x <= this.config.canvasWidth; x += this.config.gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.config.canvasHeight);
      this.ctx.stroke();
    }

    for (let y = 0; y <= this.config.canvasHeight; y += this.config.gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.config.canvasWidth, y);
      this.ctx.stroke();
    }
  }

  // Draw the snake
  drawSnake(segments: Position[]): void {
    segments.forEach((segment, index) => {
      const x = segment.x * this.config.gridSize;
      const y = segment.y * this.config.gridSize;
      const size = this.config.gridSize - 2;

      // Head has different style
      if (index === 0) {
        // Head glow effect
        this.ctx.shadowColor = '#00ff88';
        this.ctx.shadowBlur = 10;
        this.ctx.fillStyle = '#00ff88';
      } else {
        // Body gradient from green to darker green
        const gradient = 1 - (index / segments.length) * 0.5;
        const greenValue = Math.floor(255 * gradient);
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = `rgb(0, ${greenValue}, ${Math.floor(greenValue * 0.5)})`;
      }

      // Draw rounded rectangle for each segment
      this.roundRect(x + 1, y + 1, size, size, 4);

      // Draw eyes on head
      if (index === 0) {
        this.drawSnakeEyes(x, y);
        this.ctx.shadowBlur = 0;
      }
    });
  }

  // Draw snake eyes
  private drawSnakeEyes(x: number, y: number): void {
    const eyeSize = 4;
    const eyeOffset = 6;
    this.ctx.fillStyle = '#fff';

    // Left eye
    this.ctx.beginPath();
    this.ctx.arc(x + eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
    this.ctx.fill();

    // Right eye
    this.ctx.beginPath();
    this.ctx.arc(x + this.config.gridSize - eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
    this.ctx.fill();

    // Pupils
    this.ctx.fillStyle = '#000';
    this.ctx.beginPath();
    this.ctx.arc(x + eyeOffset, y + eyeOffset, 2, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + this.config.gridSize - eyeOffset, y + eyeOffset, 2, 0, Math.PI * 2);
    this.ctx.fill();
  }

  // Draw food
  drawFood(food: Food): void {
    const x = food.x * this.config.gridSize;
    const y = food.y * this.config.gridSize;
    const centerX = x + this.config.gridSize / 2;
    const centerY = y + this.config.gridSize / 2;
    const radius = (this.config.gridSize - 4) / 2;

    // Glow effect
    this.ctx.shadowColor = food.type === 'bonus' ? '#ff6b6b' : '#ff4757';
    this.ctx.shadowBlur = 15;

    // Draw food circle
    this.ctx.fillStyle = food.type === 'bonus' ? '#ff6b6b' : '#ff4757';
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    this.ctx.fill();

    // Highlight
    this.ctx.shadowBlur = 0;
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.beginPath();
    this.ctx.arc(centerX - 3, centerY - 3, radius / 3, 0, Math.PI * 2);
    this.ctx.fill();
  }

  // Draw game over overlay
  drawGameOver(score: number): void {
    // Semi-transparent overlay
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, this.config.canvasWidth, this.config.canvasHeight);

    // Game over text
    this.ctx.fillStyle = '#ff4757';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('GAME OVER', this.config.canvasWidth / 2, this.config.canvasHeight / 2 - 30);

    // Score text
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '24px Arial';
    this.ctx.fillText(`Score: ${score}`, this.config.canvasWidth / 2, this.config.canvasHeight / 2 + 20);

    // Restart instruction
    this.ctx.fillStyle = '#00ff88';
    this.ctx.font = '18px Arial';
    this.ctx.fillText('Press R to restart', this.config.canvasWidth / 2, this.config.canvasHeight / 2 + 60);
  }

  // Draw pause overlay
  drawPause(): void {
    // Semi-transparent overlay
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(0, 0, this.config.canvasWidth, this.config.canvasHeight);

    // Pause text
    this.ctx.fillStyle = '#00ff88';
    this.ctx.font = 'bold 36px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('PAUSED', this.config.canvasWidth / 2, this.config.canvasHeight / 2);

    // Resume instruction
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '18px Arial';
    this.ctx.fillText('Press Space to resume', this.config.canvasWidth / 2, this.config.canvasHeight / 2 + 40);
  }

  // Draw start screen
  drawStartScreen(): void {
    this.clear();

    // Title
    this.ctx.fillStyle = '#00ff88';
    this.ctx.font = 'bold 36px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('SNAKE GAME', this.config.canvasWidth / 2, this.config.canvasHeight / 2 - 40);

    // Start instruction
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '20px Arial';
    this.ctx.fillText('Press any arrow key to start', this.config.canvasWidth / 2, this.config.canvasHeight / 2 + 20);

    // Controls
    this.ctx.fillStyle = '#888';
    this.ctx.font = '16px Arial';
    this.ctx.fillText('Use arrow keys to move', this.config.canvasWidth / 2, this.config.canvasHeight / 2 + 60);
  }

  // Helper method to draw rounded rectangles
  private roundRect(x: number, y: number, width: number, height: number, radius: number): void {
    this.ctx.beginPath();
    this.ctx.moveTo(x + radius, y);
    this.ctx.lineTo(x + width - radius, y);
    this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    this.ctx.lineTo(x + width, y + height - radius);
    this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    this.ctx.lineTo(x + radius, y + height);
    this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    this.ctx.lineTo(x, y + radius);
    this.ctx.quadraticCurveTo(x, y, x + radius, y);
    this.ctx.closePath();
    this.ctx.fill();
  }
}
