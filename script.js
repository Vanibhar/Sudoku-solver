// ---------- Global Variables ----------
let board = [];
let solutionBoard = []; // stores the correct solved Sudoku
let speed = 150; // ms delay for solving animation
let score = 0;
let tries = 3;
let solving = false;

// ---------- DOM Elements ----------
const boardContainer = document.getElementById("sudoku-board");
const scoreDisplay = document.getElementById("score");
const triesDisplay = document.getElementById("tries");
const solveBtn = document.getElementById("solveBtn");
const newPuzzleBtn = document.getElementById("newPuzzle");
const speedUpBtn = document.getElementById("speedUp");
const speedDownBtn = document.getElementById("speedDown");

// ---------- Utility ----------
function updateUI() {
  scoreDisplay.textContent = `Score: ${score}`;
  triesDisplay.textContent = `Tries: ${tries}`;
  if (tries <= 0) {
    alert("❌ Game Over! You've used all your tries.");
    disableBoard();
  }
}

// ---------- Initialize Empty Board ----------
function createEmptyBoard() {
  board = Array.from({ length: 9 }, () => Array(9).fill(0));
  boardContainer.innerHTML = "";
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement("input");
      cell.type = "text";
      cell.maxLength = 1;
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.addEventListener("input", handleInput);
      boardContainer.appendChild(cell);
    }
  }
}

// ---------- Input Validation ----------
function handleInput(e) {
  const val = e.target.value;
  const row = parseInt(e.target.dataset.row);
  const col = parseInt(e.target.dataset.col);

  if (!/^[1-9]$/.test(val)) {
    e.target.value = "";
    return;
  }

  // ✅ Check against correct solution
  if (parseInt(val) === solutionBoard[row][col]) {
    board[row][col] = parseInt(val);
    e.target.style.background = "rgba(232,245,233,0.9)"; // green tint for correct
    score += 10;
  } else {
    e.target.style.background = "#ffebee"; // red flash for wrong
    setTimeout(() => (e.target.style.background = "rgba(255,255,255,0.6)"), 400);
    e.target.value = "";
    tries--;
    score -= 5;
  }

  updateUI();

  // ✅ Check if Sudoku is completed
  if (board.flat().every(v => v !== 0)) {
    alert("🎉 Congratulations! You solved the puzzle!");
  }
}

// ---------- Generate a Full Solved Sudoku ----------
function fillBoard(board) {
  const empty = findEmpty(board);
  if (!empty) return true;

  const [row, col] = empty;
  const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (let n of nums) {
    if (isValid(board, row, col, n)) {
      board[row][col] = n;
      if (fillBoard(board)) return true;
      board[row][col] = 0;
    }
  }
  return false;
}

// ---------- Remove Cells to Create Puzzle ----------
function makePuzzle(board, difficulty = "medium") {
  let attempts = difficulty === "easy" ? 35 : difficulty === "medium" ? 45 : 55;
  while (attempts > 0) {
    let row = Math.floor(Math.random() * 9);
    let col = Math.floor(Math.random() * 9);
    while (board[row][col] === 0) {
      row = Math.floor(Math.random() * 9);
      col = Math.floor(Math.random() * 9);
    }
    const backup = board[row][col];
    board[row][col] = 0;
    const boardCopy = board.map(r => [...r]);
    let solutions = 0;
    solve(boardCopy, () => (solutions++));
    if (solutions !== 1) board[row][col] = backup;
    attempts--;
  }
}

// ---------- Helpers ----------
function findEmpty(board) {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (board[r][c] === 0) return [r, c];
  return null;
}

function isValid(board, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === num || board[i][col] === num) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      if (board[boxRow + r][boxCol + c] === num) return false;
  return true;
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// ---------- Display Board ----------
function renderBoard() {
  const inputs = boardContainer.querySelectorAll("input");
  inputs.forEach((cell, idx) => {
    const r = Math.floor(idx / 9);
    const c = idx % 9;
    cell.value = board[r][c] === 0 ? "" : board[r][c];
    cell.disabled = board[r][c] !== 0;
    cell.style.background = board[r][c] !== 0
      ? "rgba(255,255,255,0.9)"
      : "rgba(255,255,255,0.6)";
  });
}

// ---------- Solve With Animation ----------
async function solveAnimated() {
  if (solving) return;
  solving = true;

  async function backtrack() {
    const empty = findEmpty(board);
    if (!empty) return true;

    const [row, col] = empty;
    for (let num = 1; num <= 9; num++) {
      if (isValid(board, row, col, num)) {
        board[row][col] = num;
        renderBoard();
        await delay(speed);
        if (await backtrack()) return true;
        board[row][col] = 0;
        renderBoard();
        await delay(speed);
      }
    }
    return false;
  }

  await backtrack();
  solving = false;
}

// ---------- Core Solver (for uniqueness check) ----------
function solve(board, callback) {
  const empty = findEmpty(board);
  if (!empty) {
    if (callback) callback();
    return true;
  }
  const [row, col] = empty;
  for (let num = 1; num <= 9; num++) {
    if (isValid(board, row, col, num)) {
      board[row][col] = num;
      if (solve(board, callback)) return true;
      board[row][col] = 0;
    }
  }
  return false;
}

// ---------- Delay Function ----------
function delay(ms) {
  return new Promise(res => setTimeout(res, ms));
}

// ---------- Disable Board ----------
function disableBoard() {
  document.querySelectorAll("#sudoku-board input").forEach(i => i.disabled = true);
}

// ---------- New Puzzle ----------
function newPuzzle() {
  const difficulty = localStorage.getItem("difficulty") || "medium";
  createEmptyBoard();
  fillBoard(board);
  solutionBoard = board.map(r => [...r]); // ✅ store correct full solution
  makePuzzle(board, difficulty);
  renderBoard();
  score = 0;
  tries = 3;
  updateUI();
}

// ---------- Events ----------
solveBtn.addEventListener("click", solveAnimated);
newPuzzleBtn.addEventListener("click", newPuzzle);
speedUpBtn.addEventListener("click", () => (speed = Math.max(30, speed - 50)));
speedDownBtn.addEventListener("click", () => (speed += 50));

// ---------- Start ----------
window.onload = newPuzzle;
