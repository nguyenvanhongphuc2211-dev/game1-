const COLS = 4;
const ROWS = 3;
const SHUFFLE_COUNT = 100;

const boardEl = document.querySelector('.game-board');
const startBtn = document.querySelector('.btn-start');
const timerEl = document.querySelector('.timer-box p');
const winMessageEl = document.getElementById('winMessage');
const replayBtn = document.getElementById('replayBtn');
const historyTableEl = document.getElementById('historyTable');

const SOLVED_BOARD = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];

const DIRECTIONS = {
    up: { dr: -1, dc: 0 },
    down: { dr: 1, dc: 0 },
    left: { dr: 0, dc: -1 },
    right: { dr: 0, dc: 1 }
};

const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

const KEY_MAP = {
    ArrowUp: 'up', w: 'up', W: 'up',
    ArrowDown: 'down', s: 'down', S: 'down',
    ArrowLeft: 'left', a: 'left', A: 'left',
    ArrowRight: 'right', d: 'right', D: 'right'
};

let board = [];
let emptyIndex = 11;
let isPlaying = false;
let hasWon = false;
let timerInterval = null;
let seconds = 0;
let moveCount = 0;
let gameOrder = 0;

function indexToRowCol(index) {
    return { row: Math.floor(index / COLS), col: index % COLS };
}

function rowColToIndex(row, col) {
    return row * COLS + col;
}

function canMove(direction) {
    const { row, col } = indexToRowCol(emptyIndex);
    const { dr, dc } = DIRECTIONS[direction];
    const newRow = row + dr;
    const newCol = col + dc;
    return newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS;
}

function swapEmptyWith(direction) {
    const { row, col } = indexToRowCol(emptyIndex);
    const { dr, dc } = DIRECTIONS[direction];
    const swapIndex = rowColToIndex(row + dr, col + dc);
    board[emptyIndex] = board[swapIndex];
    board[swapIndex] = 0;
    emptyIndex = swapIndex;
}

function initBoard() {
    board = [...SOLVED_BOARD];
    emptyIndex = 11;
}

function isSolved() {
    return board.every((num, i) => num === SOLVED_BOARD[i]);
}

function showWinMessage() {
    winMessageEl.classList.add('show');
}

function hideWinMessage() {
    winMessageEl.classList.remove('show');
}

function renderBoard() {
    boardEl.innerHTML = '';
    board.forEach((num) => {
        const tile = document.createElement('div');
        if (num === 0) {
            tile.className = 'tile empty';
        } else {
            tile.className = 'tile';
            tile.dataset.num = num;
            tile.textContent = num;
        }
        boardEl.appendChild(tile);
    });
}

function shuffleBoard() {
    initBoard();
    const dirs = Object.keys(DIRECTIONS);
    let lastDir = null;

    for (let i = 0; i < SHUFFLE_COUNT; i++) {
        let options = dirs.filter((dir) => canMove(dir) && dir !== OPPOSITE[lastDir]);
        if (options.length === 0) {
            options = dirs.filter((dir) => canMove(dir));
        }
        const dir = options[Math.floor(Math.random() * options.length)];
        swapEmptyWith(dir);
        lastDir = dir;
    }
    renderBoard();
}

function formatTime(totalSeconds) {
    const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const s = String(totalSeconds % 60).padStart(2, '0');
    return `${m}:${s}`;
}

function addHistoryRecord() {
    gameOrder++;
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${gameOrder}</td>
        <td>${moveCount}</td>
        <td>${formatTime(seconds)}</td>
    `;
    historyTableEl.appendChild(row);
}

function startTimer() {
    seconds = 0;
    timerEl.textContent = '00:00';
    timerInterval = setInterval(() => {
        seconds++;
        timerEl.textContent = formatTime(seconds);
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function moveEmpty(direction) {
    if (!isPlaying || !canMove(direction)) return;
    swapEmptyWith(direction);
    moveCount++;
    renderBoard();
    if (isSolved()) handleWin();
}

function handleWin() {
    isPlaying = false;
    hasWon = true;
    stopTimer();
    addHistoryRecord();
    showWinMessage();
}

function startGame() {
    hasWon = false;
    hideWinMessage();
    moveCount = 0;
    shuffleBoard();
    isPlaying = true;
    startTimer();
    startBtn.textContent = 'Kết thúc';
}

function endGame() {
    isPlaying = false;
    hasWon = false;
    stopTimer();
    hideWinMessage();
    initBoard();
    renderBoard();
    timerEl.textContent = '00:00';
    startBtn.textContent = 'Bắt đầu';
}

startBtn.addEventListener('click', () => {
    if (isPlaying) endGame();
    else if (hasWon) endGame();
    else startGame();
});

replayBtn.addEventListener('click', startGame);

document.addEventListener('keydown', (e) => {
    const direction = KEY_MAP[e.key];
    if (!direction) return;
    e.preventDefault();
    moveEmpty(direction);
});

document.querySelector('.control-btn.up').addEventListener('click', () => moveEmpty('up'));
document.querySelector('.control-btn.down').addEventListener('click', () => moveEmpty('down'));
document.querySelector('.control-btn.left').addEventListener('click', () => moveEmpty('left'));
document.querySelector('.control-btn.right').addEventListener('click', () => moveEmpty('right'));
document.querySelector('.control-btn.w').addEventListener('click', () => moveEmpty('up'));
document.querySelector('.control-btn.s').addEventListener('click', () => moveEmpty('down'));
document.querySelector('.control-btn.a').addEventListener('click', () => moveEmpty('left'));
document.querySelector('.control-btn.d').addEventListener('click', () => moveEmpty('right'));

initBoard();
renderBoard();
