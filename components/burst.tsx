import type { CSSProperties } from "react";

const COLOURS = ["#f7bc3f", "#ff8e88", "#c4aef1", "#a9c99a"];

// A quick scatter of the brand's diamonds, for something worth celebrating.
export function Burst() {
  return (
    <span aria-hidden="true" className="burst">
      {Array.from({ length: 12 }, (_, index) => (
        <span
          key={index}
          style={
            {
              "--angle": `${index * 30 + 12}deg`,
              "--reach": `${index % 2 ? 4.5 : 3.25}rem`,
              background: COLOURS[index % COLOURS.length],
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}
