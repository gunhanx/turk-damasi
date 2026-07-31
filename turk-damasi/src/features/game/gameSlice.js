import { createSlice } from "@reduxjs/toolkit";

const createInitialBoard = () => {
  const board = [];

  for (let row = 0; row < 8; row++) {
    const currentRow = [];

    for (let col = 0; col < 8; col++) {
      let piece = null;

      if (row === 1 || row === 2) {
        piece = {
          color: "black",
          isKing: false,
        };
      } else if (row === 5 || row === 6) {
        piece = {
          color: "white",
          isKing: false,
        };
      }

      currentRow.push({
        row,
        col,
        piece,
      });
    }

    board.push(currentRow);
  }

  return board;
};

const isInsideBoard = (row, col) => {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
};

const getDirections = (piece) => {
  if (piece.isKing) {
    return [
      { row: -1, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 1 },
    ];
  }

  if (piece.color === "white") {
    return [
      { row: -1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 1 },
    ];
  }

  return [
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];
};

const getValidMoves = (board, square, forceCaptureOnly = false) => {
  if (!square.piece) return [];

  const { row, col, piece } = square;
  const moves = [];
  const directions = getDirections(piece);

  if (!forceCaptureOnly) {
    directions.forEach((direction) => {
      if (piece.isKing) {
        let step = 1;

        while (true) {
          const newRow = row + direction.row * step;
          const newCol = col + direction.col * step;

          if (!isInsideBoard(newRow, newCol)) break;
          if (board[newRow][newCol].piece) break;

          moves.push({
            row: newRow,
            col: newCol,
            isCapture: false,
          });

          step++;
        }
      } else {
        const newRow = row + direction.row;
        const newCol = col + direction.col;

        if (isInsideBoard(newRow, newCol) && !board[newRow][newCol].piece) {
          moves.push({
            row: newRow,
            col: newCol,
            isCapture: false,
          });
        }
      }
    });
  }

  directions.forEach((direction) => {
    if (piece.isKing) {
      let step = 1;
      let enemyFound = false;
      let capturedPiece = null;

      while (true) {
        const newRow = row + direction.row * step;
        const newCol = col + direction.col * step;

        if (!isInsideBoard(newRow, newCol)) break;

        const targetSquare = board[newRow][newCol];

        if (!enemyFound) {
          if (!targetSquare.piece) {
            step++;
            continue;
          }

          if (targetSquare.piece.color === piece.color) {
            break;
          }

          enemyFound = true;
          capturedPiece = {
            row: newRow,
            col: newCol,
          };
          step++;
          continue;
        }

        if (targetSquare.piece) {
          break;
        }

        moves.push({
          row: newRow,
          col: newCol,
          isCapture: true,
          capturedPiece,
        });

        step++;
      }
    } else {
      const enemyRow = row + direction.row;
      const enemyCol = col + direction.col;
      const landingRow = row + direction.row * 2;
      const landingCol = col + direction.col * 2;

      if (
        !isInsideBoard(enemyRow, enemyCol) ||
        !isInsideBoard(landingRow, landingCol)
      ) {
        return;
      }

      const enemySquare = board[enemyRow][enemyCol];
      const landingSquare = board[landingRow][landingCol];

      if (
        enemySquare.piece &&
        enemySquare.piece.color !== piece.color &&
        !landingSquare.piece
      ) {
        moves.push({
          row: landingRow,
          col: landingCol,
          isCapture: true,
          capturedPiece: {
            row: enemyRow,
            col: enemyCol,
          },
        });
      }
    }
  });

  return moves;
};

const playerHasAnyCapture = (board, currentPlayer) => {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = board[row][col];

      if (square.piece && square.piece.color === currentPlayer) {
        const moves = getValidMoves(board, square, true);
        const hasCapture = moves.some((move) => move.isCapture);

        if (hasCapture) {
          return true;
        }
      }
    }
  }

  return false;
};

const playerHasAnyMove = (board, currentPlayer) => {
  const mustCapture = playerHasAnyCapture(board, currentPlayer);

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = board[row][col];

      if (square.piece && square.piece.color === currentPlayer) {
        const moves = getValidMoves(board, square, mustCapture);

        if (mustCapture) {
          const captureMoves = moves.filter((move) => move.isCapture);
          if (captureMoves.length > 0) return true;
        } else {
          if (moves.length > 0) return true;
        }
      }
    }
  }

  return false;
};

const countPieces = (board) => {
  let white = 0;
  let black = 0;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col].piece;

      if (!piece) continue;

      if (piece.color === "white") white++;
      if (piece.color === "black") black++;
    }
  }

  return { white, black };
};

const getWinner = (board, currentPlayer) => {
  const counts = countPieces(board);

  if (counts.white === 0) return "black";
  if (counts.black === 0) return "white";

  const hasMove = playerHasAnyMove(board, currentPlayer);
  if (!hasMove) {
    return currentPlayer === "white" ? "black" : "white";
  }

  return null;
};

const createInitialState = () => ({
  board: createInitialBoard(),
  selectedPiece: null,
  validMoves: [],
  currentPlayer: "white",
  chainCapturePiece: null,
  winner: null,
});

const gameSlice = createSlice({
  name: "game",
  initialState: createInitialState(),
  reducers: {
    selectPiece: (state, action) => {
      if (state.winner) return;

      const { row, col } = action.payload;
      const square = state.board[row][col];

      if (!square.piece) return;
      if (square.piece.color !== state.currentPlayer) return;

      if (state.chainCapturePiece) {
        const isSamePiece =
          state.chainCapturePiece.row === row &&
          state.chainCapturePiece.col === col;

        if (!isSamePiece) return;

        state.selectedPiece = { row, col };
        state.validMoves = getValidMoves(state.board, square, true).filter(
          (move) => move.isCapture
        );
        return;
      }

      const mustCapture = playerHasAnyCapture(state.board, state.currentPlayer);
      const moves = getValidMoves(state.board, square, mustCapture);

      if (mustCapture) {
        state.selectedPiece = { row, col };
        state.validMoves = moves.filter((move) => move.isCapture);
        return;
      }

      state.selectedPiece = { row, col };
      state.validMoves = moves;
    },

    movePiece: (state, action) => {
      if (state.winner) return;

      const { row, col } = action.payload;

      const selectedMove = state.validMoves.find(
        (move) => move.row === row && move.col === col
      );

      if (!selectedMove || !state.selectedPiece) return;

      const { row: selectedRow, col: selectedCol } = state.selectedPiece;
      const movingPiece = { ...state.board[selectedRow][selectedCol].piece };

      if (movingPiece.color === "white" && row === 0) {
        movingPiece.isKing = true;
      }

      if (movingPiece.color === "black" && row === 7) {
        movingPiece.isKing = true;
      }

      state.board[row][col].piece = movingPiece;
      state.board[selectedRow][selectedCol].piece = null;

      if (selectedMove.isCapture) {
        const capturedRow = selectedMove.capturedPiece.row;
        const capturedCol = selectedMove.capturedPiece.col;
        state.board[capturedRow][capturedCol].piece = null;

        const newSquare = state.board[row][col];
        const nextCaptureMoves = getValidMoves(state.board, newSquare, true).filter(
          (move) => move.isCapture
        );

        if (nextCaptureMoves.length > 0) {
          state.selectedPiece = { row, col };
          state.validMoves = nextCaptureMoves;
          state.chainCapturePiece = { row, col };
          return;
        }
      }

      state.selectedPiece = null;
      state.validMoves = [];
      state.chainCapturePiece = null;
      state.currentPlayer = state.currentPlayer === "white" ? "black" : "white";

      state.winner = getWinner(state.board, state.currentPlayer);
    },

    resetGame: () => {
      return createInitialState();
    },
  },
});

export const { selectPiece, movePiece, resetGame } = gameSlice.actions;
export default gameSlice.reducer;