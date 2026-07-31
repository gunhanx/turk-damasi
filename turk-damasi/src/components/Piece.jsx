function Piece({ piece }) {
  return (
    <div className={`piece ${piece.color} ${piece.isKing ? "king" : ""}`}>
      {piece.isKing ? "♔" : ""}
    </div>
  );
}

export default Piece;