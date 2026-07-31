import { useDispatch, useSelector } from "react-redux";
import Board from "./components/Board";
import { resetGame } from "./features/game/gameSlice";

function App() {
  const dispatch = useDispatch();
  const { currentPlayer, winner, board } = useSelector((state) => state.game);

  let whiteCount = 0;
  let blackCount = 0;

  board.forEach((row) => {
    row.forEach((square) => {
      if (square.piece?.color === "white") whiteCount++;
      if (square.piece?.color === "black") blackCount++;
    });
  });

  return (
    <div className="app">
      <div className="game-container">
        <h1 className="title">Türk Daması</h1>

        <div className="top-bar">
          <div className="status-card">
            {winner ? (
              <h2>Kazanan: {winner === "white" ? "Beyaz" : "Siyah"}</h2>
            ) : (
              <h2>Sıra: {currentPlayer === "white" ? "Beyaz" : "Siyah"}</h2>
            )}
          </div>

          <div className="score-board">
            <div className="score white-score">Beyaz: {whiteCount}</div>
            <div className="score black-score">Siyah: {blackCount}</div>
          </div>
        </div>

        <div className="board-wrapper">
          <Board />
        </div>

        <button className="reset-button" onClick={() => dispatch(resetGame())}>
          Yeniden Başlat
        </button>
      </div>
    </div>
  );
}

export default App;