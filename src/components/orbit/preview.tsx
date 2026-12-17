/** Drawn interface mock-ups: no real data and no external images. */
export function Preview({ index, accent }: { index: number; accent: string }) {
  const panel = { fill: "#0b1426", stroke: "#1f3352" };
  const line = (x: number, y: number, w: number, o = 0.35) => (
    <rect key={`${x}-${y}`} x={x} y={y} width={w} height="5" rx="2" fill="#94a3b8" opacity={o} />
  );

  const views = [
    // Telemetry chart and counters
    <>
      {[12, 116, 220].map((x) => (
        <g key={x}>
          <rect x={x} y="30" width="88" height="34" rx="4" {...panel} />
          {line(x + 8, 38, 40)}
          <rect x={x + 8} y="50" width="56" height="7" rx="3" fill={accent} />
        </g>
      ))}
      <rect x="12" y="72" width="296" height="76" rx="4" {...panel} />
      <path d="M22 130 L55 112 L88 120 L121 96 L154 104 L187 88 L220 100 L253 82 L298 90" fill="none" stroke={accent} strokeWidth="2.5" />
    </>,
    // Question, answer and sources
    <>
      <rect x="120" y="30" width="188" height="24" rx="12" fill={accent} opacity="0.25" />
      {line(134, 39, 150, 0.7)}
      <rect x="12" y="62" width="224" height="62" rx="6" {...panel} />
      {line(24, 74, 190)}
      {line(24, 88, 200)}
      {line(24, 102, 140)}
      {[12, 92, 172].map((x) => (
        <rect key={x} x={x} y="132" width="72" height="16" rx="8" fill="none" stroke={accent} />
      ))}
    </>,
    // Price line and products
    <>
      <path d="M12 62 L60 54 L108 58 L156 42 L204 48 L252 34 L308 38" fill="none" stroke={accent} strokeWidth="2.5" />
      {[12, 116, 220].map((x) => (
        <g key={x}>
          <rect x={x} y="72" width="88" height="76" rx="4" {...panel} />
          <circle cx={x + 44} cy="102" r="18" fill={accent} opacity="0.8" />
          {line(x + 16, 132, 56)}
        </g>
      ))}
    </>,
    // Course list with progress
    <>
      {[32, 72, 112].map((y, i) => (
        <g key={y}>
          <rect x="12" y={y} width="296" height="34" rx="5" {...panel} />
          <circle cx="32" cy={y + 17} r="9" fill={accent} opacity="0.7" />
          {line(50, y + 9, 120)}
          <rect x="50" y={y + 21} width="240" height="5" rx="2" fill="#1f3352" />
          <rect x="50" y={y + 21} width={[190, 130, 70][i]} height="5" rx="2" fill="#34d399" />
        </g>
      ))}
    </>,
    // Website hero and product tiles
    <>
      <rect x="12" y="30" width="296" height="68" rx="5" {...panel} />
      {line(26, 44, 150, 0.8)}
      {line(26, 56, 110, 0.8)}
      <rect x="26" y="72" width="64" height="15" rx="7" fill={accent} />
      <circle cx="254" cy="64" r="24" fill="none" stroke={accent} strokeWidth="2" />
      {[12, 87, 162, 237].map((x) => (
        <rect key={x} x={x} y="106" width="71" height="42" rx="4" {...panel} />
      ))}
    </>,
    // Attendance grid
    <>
      <rect x="12" y="30" width="70" height="118" rx="5" {...panel} />
      {[44, 62, 80, 98].map((y) => line(22, y, 48))}
      {Array.from({ length: 28 }, (_, i) => (
        <rect
          key={i}
          x={94 + (i % 7) * 31}
          y={30 + Math.floor(i / 7) * 31}
          width="26"
          height="25"
          rx="4"
          fill={i % 6 === 5 ? "#1f3352" : accent}
          opacity={i % 6 === 5 ? 1 : 0.35 + (i % 4) * 0.18}
        />
      ))}
    </>,
  ];

  return (
    <svg viewBox="0 0 320 160" className="h-full w-full" role="img" aria-label="Illustration of the project interface">
      <rect width="320" height="160" rx="8" fill="#060d1b" />
      {[14, 26, 38].map((x) => (
        <circle key={x} cx={x} cy="14" r="3.5" fill={accent} opacity="0.6" />
      ))}
      {views[index]}
    </svg>
  );
}
