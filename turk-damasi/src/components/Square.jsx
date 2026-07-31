import { useDispatch, useSelector } from "react-redux";
import { movePiece, selectPiece } from "../features/game/gameSlice";
import Piece from "./Piece";

function Square({ square }) {
  const dispatch = useDispatch();
  const { selectedPiece, validMoves } = useSelector((state) => state.game);

  const isDark = (square.row + square.col) % 2 === 1;

  const isSelected =
    selectedPiece &&
    selectedPiece.row === square.row &&
    selectedPiece.col === square.col;

  const validMoveData = validMoves.find(
    (move) => move.row === square.row && move.col === square.col
  );

  const isValidMove = !!validMoveData;
  const isCaptureMove = validMoveData?.isCapture;

  const handleClick = () => {
    if (square.piece) {
      dispatch(
        selectPiece({
          row: square.row,
          col: square.col,
        })
      );
      return;
    }

    if (isValidMove) {
      dispatch(
        movePiece({
          row: square.row,
          col: square.col,
        })
      );
    }
  };

  return (
    <div
      className={`square ${isDark ? "dark" : "light"} ${
        isSelected ? "selected" : ""
      } ${isValidMove ? "valid-move" : ""} ${
        isCaptureMove ? "capture-move" : ""
      }`}
      onClick={handleClick}
    >
      {square.piece && <Piece piece={square.piece} />}
    </div>
  );
}

export default Square;