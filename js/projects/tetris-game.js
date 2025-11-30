// ========================================
// TETRIS GAME
// ========================================

class TetrisGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = 300;
        this.canvas.height = 600;
        
        this.blockSize = 30;
        this.rows = 20;
        this.cols = 10;
        
        this.board = Array(this.rows).fill().map(() => Array(this.cols).fill(0));
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameOver = false;
        this.isPaused = false;
        this.gameLoop = null;
        
        this.currentPiece = null;
        this.nextPiece = null;
        
        this.colors = [
            null,
            '#a855f7', // Purple
            '#ec4899', // Pink
            '#3b82f6', // Blue
            '#10b981', // Green
            '#f59e0b', // Orange
            '#ef4444', // Red
            '#6366f1'  // Indigo
        ];
        
        this.pieces = {
            I: [[1,1,1,1]],
            J: [[1,0,0], [1,1,1]],
            L: [[0,0,1], [1,1,1]],
            O: [[1,1], [1,1]],
            S: [[0,1,1], [1,1,0]],
            T: [[0,1,0], [1,1,1]],
            Z: [[1,1,0], [0,1,1]]
        };
        
        this.init();
    }
    
    init() {
        this.setupControls();
        this.nextPiece = this.createPiece();
        this.spawnPiece();
        this.updateStats();
        this.draw();
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (this.gameOver || this.isPaused) return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.movePiece(-1, 0);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.movePiece(1, 0);
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.movePiece(0, 1);
                    break;
                case 'ArrowUp':
                case ' ':
                    e.preventDefault();
                    this.rotatePiece();
                    break;
            }
        });
        
        // Start/Pause button
        const startBtn = document.getElementById('start-game');
        if (startBtn) {
            startBtn.addEventListener('click', () => this.toggleGame());
        }
        
        // Reset button
        const resetBtn = document.getElementById('reset-game');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.reset());
        }
    }
    
    createPiece() {
        const pieces = Object.keys(this.pieces);
        const type = pieces[Math.floor(Math.random() * pieces.length)];
        const colorIndex = Math.floor(Math.random() * (this.colors.length - 1)) + 1;
        
        return {
            type: type,
            shape: this.pieces[type],
            color: colorIndex,
            x: Math.floor(this.cols / 2) - 1,
            y: 0
        };
    }
    
    spawnPiece() {
        this.currentPiece = this.nextPiece;
        this.nextPiece = this.createPiece();
        
        if (this.checkCollision(this.currentPiece.x, this.currentPiece.y, this.currentPiece.shape)) {
            this.endGame();
        }
        
        this.drawNextPiece();
    }
    
    movePiece(dx, dy) {
        const newX = this.currentPiece.x + dx;
        const newY = this.currentPiece.y + dy;
        
        if (!this.checkCollision(newX, newY, this.currentPiece.shape)) {
            this.currentPiece.x = newX;
            this.currentPiece.y = newY;
            this.draw();
            return true;
        }
        
        if (dy > 0) {
            this.lockPiece();
        }
        
        return false;
    }
    
    rotatePiece() {
        const rotated = this.rotate(this.currentPiece.shape);
        
        if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y, rotated)) {
            this.currentPiece.shape = rotated;
            this.draw();
        }
    }
    
    rotate(matrix) {
        const N = matrix.length;
        const M = matrix[0].length;
        const rotated = Array(M).fill().map(() => Array(N).fill(0));
        
        for (let i = 0; i < N; i++) {
            for (let j = 0; j < M; j++) {
                rotated[j][N - 1 - i] = matrix[i][j];
            }
        }
        
        return rotated;
    }
    
    checkCollision(x, y, shape) {
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const newX = x + col;
                    const newY = y + row;
                    
                    if (newX < 0 || newX >= this.cols || newY >= this.rows) {
                        return true;
                    }
                    
                    if (newY >= 0 && this.board[newY][newX]) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    lockPiece() {
        const shape = this.currentPiece.shape;
        const color = this.currentPiece.color;
        
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const y = this.currentPiece.y + row;
                    const x = this.currentPiece.x + col;
                    if (y >= 0) {
                        this.board[y][x] = color;
                    }
                }
            }
        }
        
        this.clearLines();
        this.spawnPiece();
    }
    
    clearLines() {
        let linesCleared = 0;
        
        for (let row = this.rows - 1; row >= 0; row--) {
            if (this.board[row].every(cell => cell !== 0)) {
                this.board.splice(row, 1);
                this.board.unshift(Array(this.cols).fill(0));
                linesCleared++;
                row++; // Check same row again
            }
        }
        
        if (linesCleared > 0) {
            this.lines += linesCleared;
            this.score += linesCleared * 100 * this.level;
            this.level = Math.floor(this.lines / 10) + 1;
            this.updateStats();
        }
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#0f0f1e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw board
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.board[row][col]) {
                    this.drawBlock(col, row, this.colors[this.board[row][col]]);
                }
            }
        }
        
        // Draw current piece
        if (this.currentPiece) {
            const shape = this.currentPiece.shape;
            const color = this.colors[this.currentPiece.color];
            
            for (let row = 0; row < shape.length; row++) {
                for (let col = 0; col < shape[row].length; col++) {
                    if (shape[row][col]) {
                        this.drawBlock(
                            this.currentPiece.x + col,
                            this.currentPiece.y + row,
                            color
                        );
                    }
                }
            }
        }
        
        // Draw grid
        this.drawGrid();
    }
    
    drawBlock(x, y, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(
            x * this.blockSize + 1,
            y * this.blockSize + 1,
            this.blockSize - 2,
            this.blockSize - 2
        );
        
        // Add highlight
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.fillRect(
            x * this.blockSize + 1,
            y * this.blockSize + 1,
            this.blockSize - 2,
            this.blockSize / 3
        );
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i <= this.rows; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.blockSize);
            this.ctx.lineTo(this.canvas.width, i * this.blockSize);
            this.ctx.stroke();
        }
        
        for (let i = 0; i <= this.cols; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.blockSize, 0);
            this.ctx.lineTo(i * this.blockSize, this.canvas.height);
            this.ctx.stroke();
        }
    }
    
    drawNextPiece() {
        const nextCanvas = document.getElementById('next-piece');
        if (!nextCanvas) return;
        
        const ctx = nextCanvas.getContext('2d');
        ctx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
        
        const shape = this.nextPiece.shape;
        const color = this.colors[this.nextPiece.color];
        const blockSize = 20;
        
        const offsetX = (nextCanvas.width - shape[0].length * blockSize) / 2;
        const offsetY = (nextCanvas.height - shape.length * blockSize) / 2;
        
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    ctx.fillStyle = color;
                    ctx.fillRect(
                        offsetX + col * blockSize,
                        offsetY + row * blockSize,
                        blockSize - 1,
                        blockSize - 1
                    );
                }
            }
        }
    }
    
    updateStats() {
        const scoreEl = document.getElementById('tetris-score');
        const levelEl = document.getElementById('tetris-level');
        const linesEl = document.getElementById('tetris-lines');
        
        if (scoreEl) scoreEl.textContent = this.score;
        if (levelEl) levelEl.textContent = this.level;
        if (linesEl) linesEl.textContent = this.lines;
    }
    
    toggleGame() {
        if (this.gameOver) {
            this.reset();
            return;
        }
        
        if (this.isPaused) {
            this.start();
        } else {
            this.pause();
        }
    }
    
    start() {
        this.isPaused = false;
        const startBtn = document.getElementById('start-game');
        if (startBtn) startBtn.textContent = 'Pausar';
        
        this.gameLoop = setInterval(() => {
            if (!this.movePiece(0, 1)) {
                // Piece couldn't move down
            }
            this.draw();
        }, 1000 / this.level);
    }
    
    pause() {
        this.isPaused = true;
        const startBtn = document.getElementById('start-game');
        if (startBtn) startBtn.textContent = 'Reanudar';
        
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
    }
    
    endGame() {
        this.gameOver = true;
        this.pause();
        
        const overlay = document.querySelector('.game-over-overlay');
        if (overlay) {
            overlay.classList.add('active');
        }
        
        const startBtn = document.getElementById('start-game');
        if (startBtn) startBtn.textContent = 'Nueva Partida';
    }
    
    reset() {
        this.board = Array(this.rows).fill().map(() => Array(this.cols).fill(0));
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameOver = false;
        this.isPaused = false;
        
        const overlay = document.querySelector('.game-over-overlay');
        if (overlay) {
            overlay.classList.remove('active');
        }
        
        this.nextPiece = this.createPiece();
        this.spawnPiece();
        this.updateStats();
        this.draw();
        this.start();
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('tetris-canvas')) {
        new TetrisGame('tetris-canvas');
    }
});
