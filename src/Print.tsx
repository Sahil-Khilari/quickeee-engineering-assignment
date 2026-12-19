import type { ReactNode } from "react";
import { product } from "./shop";
const ink = "#172427",
  cream = "#fff1ce",
  red = "#f44520",
  blue = "#1249b9";
function repeat(n: number, draw: (i: number) => ReactNode) {
  return Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
}
function landscape(id: number) {
  const [sky, sun, hill, front, city, coords] = (
    {
      2: [
        "#f5deb4",
        "#f53e24",
        "#537d83",
        "#112e41",
        "KYOTO",
        "35° 01′ N    135° 46′ E",
      ],
      6: [
        "#f9a575",
        "#ffe69d",
        "#378b87",
        "#103c3c",
        "GOA",
        "15° 29′ N    73° 49′ E",
      ],
      10: [
        "#f09478",
        "#ffdea6",
        "#c04229",
        "#742441",
        "JAIPUR",
        "26° 55′ N    75° 49′ E",
      ],
      14: [
        "#91c9e1",
        "#fff5d0",
        "#417bab",
        "#132a54",
        "MANALI",
        "32° 14′ N    77° 11′ E",
      ],
    } as Record<number, string[]>
  )[id];
  return (
    <>
      <rect width="400" height="560" fill={sky} />
      <text
        x="200"
        y="99"
        fill={front}
        fontWeight="700"
        letterSpacing="5"
        fontSize="77"
        textLength="336"
        lengthAdjust="spacingAndGlyphs"
      >
        {city}
      </text>
      <text x="200" y="130" fill={front} fontSize="13" letterSpacing="4">
        {coords}
      </text>
      <circle cx={id === 6 ? 260 : 177} cy="273" r="102" fill={sun} />
      {id === 6 ? (
        <>
          <rect y="327" width="400" height="190" fill={hill} />
          {repeat(15, (i) => (
            <path
              stroke={sky}
              strokeWidth="4"
              d={`M${190 + Math.sin(i * 4) * 43} ${333 + i * 9}h${140 - i * 8}`}
            />
          ))}
          <path
            fill={front}
            d="M0 385Q145 400 430 535V600H0Z M30 450Q156 170 48 222Q135 200 0 455Z"
          />
          {repeat(9, (i) => (
            <path
              transform={`translate(95 211) rotate(${i * 36})`}
              fill={front}
              d="M0 0Q93-60 142 23Q112 1 86-2L90-10L76-4Q45-8 0 9"
            />
          ))}
        </>
      ) : (
        <>
          <path
            fill={hill}
            d="M-5 326L60 295 115 244 139 232 211 307 249 320 400 258V565H0Z"
          />
          {id !== 10 && (
            <path
              fill={cream}
              d="M78 278L115 244 139 232 191 286 136 263 124 277 125 259Z"
            />
          )}
          <path
            fill={front}
            opacity=".6"
            d="M0 367L70 320 117 346 219 315 325 366 400 289V560H0Z"
          />
          <path fill={front} d="M0 369Q153 487 400 312V560H0Z" />
          {id === 2 && (
            <g fill={front}>
              <rect x="290" y="166" width="5" height="230" />
              {repeat(5, (i) => (
                <g
                  transform={`translate(292 ${206 + i * 34}) scale(${0.7 + i * 0.12})`}
                >
                  <path d="M0-19Q-38 8-74-2Q-55 13-33 13V38H33V13Q55 13 74-2Q38 8 0-19" />
                  <path
                    stroke={sky}
                    strokeDasharray="4 10"
                    strokeWidth="7"
                    d="M-24 19H24"
                  />
                </g>
              ))}
            </g>
          )}
          {id === 10 &&
            repeat(7, (i) => (
              <g
                transform={`translate(${i * 61} ${300 + Math.abs(3 - i) * 24})`}
              >
                <path fill={front} d="M0 161V0Q0-22 30-35Q60-22 60 0V161" />
                <path fill={sky} d="M16 60V27Q15 16 30 7Q45 16 44 27V60Z" />
              </g>
            ))}
          {id === 14 &&
            repeat(16, (i) => (
              <path
                fill={front}
                d="M0 0L-30 124H30Z"
                transform={`translate(${i * 28} ${285 + Math.sin(i) * 30})`}
              />
            ))}
        </>
      )}
      <text x="200" y="517" fill={cream} fontSize="13" letterSpacing="6">
        EASTBOUND • VOL 0{id / 4 + 0.5}
      </text>
    </>
  );
}
function leaves(id: number) {
  const [paper, leaf, fruit, name] = (
    {
      4: ["#f6b4a1", "#214735", "#cd3422", "Ficus carica"],
      8: ["#faf0cb", "#33654a", "#ff9811", "Calendula"],
      12: ["#f6d670", "#123f37", "#e95019", "Areca palm"],
      16: ["#242944", "#92ac76", "#f6d5b6", "Lilium"],
    } as Record<number, string[]>
  )[id];
  return (
    <>
      <rect width="400" height="560" fill={paper} />
      <text x="200" y="45" fontSize="14" letterSpacing="5" fill={leaf}>
        HERBARIUM • 0{id / 4}
      </text>
      <path
        d="M183 443Q250 272 147 103"
        stroke={leaf}
        strokeWidth="7"
        fill="none"
      />
      {repeat(7, (i) => (
        <g
          transform={`translate(${208 - Math.pow(i - 2, 2) * 2} ${407 - i * 45}) scale(${i % 2 ? 1 : -1} 1) rotate(${i * 5 - 8})`}
        >
          <path
            fill={leaf}
            d={
              id === 12
                ? "M0 0Q66-162 182-139Q76-99 0 0"
                : "M0 0Q27-83 80-77Q123-77 158-100Q151-31 101-14Q37 13 0 0"
            }
          />
          <path
            stroke={paper}
            strokeWidth="2"
            fill="none"
            d="M4-4Q72-50 129-79"
          />
        </g>
      ))}
      {id === 4
        ? repeat(3, (i) => (
            <g
              transform={`translate(${[142, 245, 164][i]} ${[322, 237, 145][i]}) rotate(${i * 35 - 30})`}
            >
              <path
                fill={fruit}
                d="M0-52Q8-21 31-6A37 37 0 1 1-31-6Q-8-21 0-52"
              />
              <ellipse cy="15" rx="24" ry="26" fill="#ff8a64" />
              {repeat(12, (j) => (
                <circle
                  cx={Math.cos(j) * 14}
                  cy={15 + Math.sin(j) * 16}
                  r="2"
                  fill={cream}
                />
              ))}
            </g>
          ))
        : id !== 12 &&
          repeat(3, (i) => (
            <g
              transform={`translate(${[133, 279, 133][i]} ${[308, 210, 143][i]})`}
            >
              {repeat(id === 8 ? 12 : 6, (j) => (
                <ellipse
                  fill={fruit}
                  cy="-33"
                  rx="19"
                  ry="39"
                  transform={`rotate(${j * (id === 8 ? 30 : 60)})`}
                />
              ))}
              <circle r="22" fill={id === 8 ? ink : "#df6631"} />
            </g>
          ))}
      <text
        x="200"
        y="512"
        fill={leaf}
        fontFamily="Georgia,serif"
        fontStyle="italic"
        fontSize="48"
      >
        {name}
      </text>
    </>
  );
}
function abstract(id: number) {
  if (id === 1)
    return (
      <>
        <rect width="400" height="560" fill="#ffebc6" />
        <circle cx="231" cy="187" r="147" fill={red} />
        {repeat(20, (i) => (
          <path
            fill="none"
            stroke={ink}
            strokeWidth="10"
            d={`M-10 ${162 + i * 18}C132 ${158 + i * 17} 77 ${427 + i * 12} 239 ${320 + i * 14}S389 ${195 + i * 16} 445 ${248 + i * 18}`}
          />
        ))}
      </>
    );
  if (id === 5)
    return (
      <>
        <rect width="400" height="560" fill={blue} />
        {repeat(14, (i) => (
          <ellipse
            cx="200"
            cy="280"
            rx="105"
            ry="231"
            transform={`rotate(${i * 10} 200 280)`}
            stroke={cream}
            strokeWidth="5"
            fill="none"
          />
        ))}
      </>
    );
  if (id === 9)
    return (
      <>
        <rect width="400" height="560" fill="#201e22" />
        {repeat(7, (i) => (
          <circle
            cx={i % 2 ? 258 : 140}
            cy={97 + i * 61}
            r="92"
            fill={["#fc6136", "#ffb6af", "#ffd34d"][i % 3]}
          />
        ))}
        <circle cx="200" cy="280" r="61" fill={ink} />
      </>
    );
  return (
    <>
      <rect width="400" height="560" fill={cream} />
      {repeat(12, (i) => (
        <path
          transform={`translate(${70 + (i % 3) * 130} ${76 + Math.floor(i / 3) * 136}) rotate(${i * 90})`}
          fill={[blue, red, ink, "#cf84aa"][i % 4]}
          d="M-62 62V-62A124 124 0 0 1 62 62Z"
        />
      ))}
    </>
  );
}
function type(id: number) {
  const [bg, fg, word, second] = (
    {
      3: ["#ffd347", ink, "SLOW", "DOWN"],
      7: ["#f3adbe", "#ac1a28", "GOOD", "THINGS"],
      11: [blue, cream, "MAKE", "WAVES"],
      15: [red, "#fff4d0", "PLAY", "MORE"],
    } as Record<number, string[]>
  )[id];
  return (
    <>
      <rect width="400" height="560" fill={bg} />
      <g
        fill={fg}
        fontFamily="Arial Black,Arial,sans-serif"
        fontWeight="1000"
        fontSize="160"
        letterSpacing="-10"
      >
        <text x="193" y="158" textLength="350" lengthAdjust="spacingAndGlyphs">
          {word}
        </text>
        <text x="193" y="524" textLength="350" lengthAdjust="spacingAndGlyphs">
          {second}
        </text>
      </g>
      <g transform="translate(200 279) rotate(-14)">
        {id === 3 ? (
          <>
            <ellipse
              rx="119"
              ry="99"
              stroke={fg}
              strokeWidth="12"
              fill="none"
            />
            <path
              d="M-71 8Q0 121 71 8M-33-60V-13M33-60V-13"
              stroke={fg}
              strokeWidth="14"
              fill="none"
            />
          </>
        ) : (
          repeat(14, (i) => (
            <ellipse
              rx={id === 11 ? 165 : 124}
              ry="42"
              transform={`rotate(${i * (id === 11 ? 3 : 13)})`}
              stroke={fg}
              strokeWidth="5"
              fill={id === 15 ? fg : "none"}
            />
          ))
        )}
      </g>
    </>
  );
}
const renderers: Record<string, (id: number) => ReactNode> = {
  Abstract: abstract,
  Typography: type,
  Travel: landscape,
  Botanical: leaves,
};
export function Print({
  id,
  decorative = false,
}: {
  id: number;
  decorative?: boolean;
}) {
  const p = product(id);
  return (
    <svg
      className="print"
      aria-hidden={decorative}
      role="img"
      aria-label={p.name + " print"}
      viewBox="0 0 400 560"
      textAnchor="middle"
    >
      {renderers[p.category](id)}
    </svg>
  );
}
