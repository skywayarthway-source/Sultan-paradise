import React, { useEffect, useRef, useState } from "react";

const SIMPLE = {
  5: [5],
  10: [5, 5],
  15: [5, 5, 5],
};

const RING = {
  20: { top: 4, bot: 4, side: 3 },
  25: { top: 6, bot: 5, side: 4 },
  30: { top: 8, bot: 8, side: 4 },
};

const BIG_POS = [
  [2, 2], [2, 4], [2, 6],
  [4, 2], [4, 4], [4, 6],
];

const GAP = 6;

function Seat({ index, user, big, onClick, style }) {
  return (
    <button
      type="button"
      aria-label={user ? `${user.name}, ${user.speaking ? "speaking" : "mic off"}` : `Empty microphone seat ${index + 1}`}
            title={user ? `${user.name} · ${user.speaking ? "Speaking" : "Mic off"}` : "Empty seat"}
      onClick={() => onClick?.(index)}
      style={{
        width: "100%",
        height: "100%",
        minWidth: 0,
        aspectRatio: "1 / 1",
        boxSizing: "border-box",
        borderRadius: "50%",
        border: user?.speaking ? "3px solid #35e6a0" : big ? "2px solid #ffc94d" : "2px solid #ff4d8d",
            boxShadow: user?.speaking ? "0 0 14px #35e6a088" : "0 0 8px #ff4d8d33",
        background: user?.avatar
          ? `url(${user.avatar}) center/cover`
          : "#2a2a3a",
        color: "#fff",
        fontSize: big ? 15 : 10,
        fontWeight: 700,
        padding: 0,
        display: "grid",
        placeItems: "center",
        ...style,
      }}
    >
      {user ? (user.name?.slice(0, 1) || "●") : index + 1}
    </button>
  );
}

export default function SeatGrid({
  count = 10,
  seats = {},
  onSeatClick,
}) {
  const ref = useRef(null);
  const [width, setWidth] = useState(340);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => {
      setWidth(element.clientWidth || 340);
    };

    update();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }

    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const total = SIMPLE[count] || RING[count] ? count : 10;

  if (SIMPLE[total]) {
    let index = 0;

    return (
      <div
        ref={ref}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          padding: 12,
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {SIMPLE[total].map((rowCount, row) => (
          <div
            key={row}
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 8,
            }}
          >
            {Array.from({ length: rowCount }, () => {
              const i = index++;

              return (
                <div
                  key={i}
                  style={{
                    width: "calc((100% - 32px) / 5)",
                    aspectRatio: "1 / 1",
                    flex: "none",
                  }}
                >
                  <Seat
                    index={i}
                    user={seats[i]}
                    onClick={onSeatClick}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  const cell = Math.max(
    1,
    Math.floor((width - 24 - 7 * GAP) / 8)
  );

  const items = [];
  let index = 0;

  BIG_POS.forEach(([row, col]) => {
    items.push({
      index: index++,
      big: true,
      row: `${row} / span 2`,
      col: `${col} / span 2`,
    });
  });

  const ring = RING[total];

  const addLine = (amount, row) => {
    const start = Math.floor((8 - amount) / 2) + 1;

    for (let c = 0; c < amount; c++) {
      items.push({
        index: index++,
        big: false,
        row: `${row}`,
        col: `${start + c}`,
      });
    }
  };

  addLine(ring.top, 1);

  for (let k = 0; k < ring.side; k++) {
    items.push({
      index: index++,
      big: false,
      row: `${2 + k}`,
      col: "1",
    });
  }

  for (let k = 0; k < ring.side; k++) {
    items.push({
      index: index++,
      big: false,
      row: `${2 + k}`,
      col: "8",
    });
  }

  addLine(ring.bot, 6);

  return (
    <div
      ref={ref}
      style={{
        display: "grid",
        width: "100%",
        boxSizing: "border-box",
        gridTemplateColumns: `repeat(8, ${cell}px)`,
        gridTemplateRows: `repeat(7, ${cell}px)`,
        gap: GAP,
        justifyContent: "center",
        padding: 12,
        overflow: "hidden",
      }}
    >
      {items.map((seat) => (
        <div
          key={seat.index}
          style={{
            gridRow: seat.row,
            gridColumn: seat.col,
            minWidth: 0,
            minHeight: 0,
          }}
        >
          <Seat
            index={seat.index}
            user={seats[seat.index]}
            big={seat.big}
            onClick={onSeatClick}
          />
        </div>
      ))}
    </div>
  );
}
