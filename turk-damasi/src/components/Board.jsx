import { useSelector } from "react-redux";
import Square from "./Square";

function Board() {
  const board = useSelector((state) => state.game.board);

  return (
    <div className="board">
      {board.flat().map((square) => (
        <Square key={`${square.row}-${square.col}`} square={square} />
      ))}
    </div>
  );
}

export default Board;