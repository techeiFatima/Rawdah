import type { ElementKey } from "@/content/types";

/** Small original illustrations of each garden element (decorative). */
export function ElementGlyph({ element, className = "h-12 w-12" }: { element: ElementKey; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <ellipse cx="24" cy="43" rx="15" ry="2.6" fill="#8a6a45" opacity="0.25" />
      {GLYPHS[element]}
    </svg>
  );
}

const GLYPHS: Record<ElementKey, React.ReactNode> = {
  olive: (
    <g>
      <path d="M23 43 C22 36 25 32 23 26 M24 33 C28 30 30 28 31 24" stroke="#6b4f36" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <ellipse cx="17" cy="21" rx="9" ry="6" fill="#8f9f6c" />
      <ellipse cx="29" cy="18" rx="10" ry="7" fill="#9fae7c" />
      <ellipse cx="23" cy="13" rx="8" ry="5.5" fill="#b0bd8c" />
      <circle cx="19" cy="22" r="1.4" fill="#3d4a2a" />
      <circle cx="31" cy="20" r="1.4" fill="#3d4a2a" />
    </g>
  ),
  sunflower: (
    <g>
      <path d="M24 43 V22" stroke="#5f8a3a" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M24 34 C18 31 15 33 14 36 C18 37 21 36 24 34 Z" fill="#7aa64c" />
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse key={i} cx="24" cy="10" rx="2.6" ry="5.5" fill="#e2b33c" transform={`rotate(${i * 30} 24 16)`} />
      ))}
      <circle cx="24" cy="16" r="4.8" fill="#6b4423" />
    </g>
  ),
  library: (
    <g>
      <path d="M8 43 V24 H40 V43 Z" fill="#efe2c4" stroke="#a8822e" strokeWidth="1.2" />
      <path d="M12 24 Q24 6 36 24 Z" fill="#3b8a86" />
      <path d="M19 43 V32 Q24 26 29 32 V43 Z" fill="#7a5a3a" />
      <path d="M17 36 L24 38 L31 36 V40 L24 42 L17 40 Z" fill="#f8f2e4" stroke="#a8822e" strokeWidth="0.8" />
      <circle cx="24" cy="10" r="1.6" fill="#c49a45" />
    </g>
  ),
  fruit: (
    <g>
      <path d="M24 43 V28 M24 32 L19 26 M24 30 L29 25" stroke="#6b4f36" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="18" r="13" fill="#6f9a44" />
      <circle cx="18" cy="14" r="7" fill="#7fad50" />
      {[
        [17, 20],
        [27, 14],
        [30, 22],
        [21, 26],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.6" fill="#b8402f" />
      ))}
    </g>
  ),
  fountain: (
    <g>
      <path d="M6 38 Q24 46 42 38 L40 34 H8 Z" fill="#c9b48e" />
      <ellipse cx="24" cy="34" rx="16" ry="3.5" fill="#6fb0b4" />
      <rect x="21.5" y="20" width="5" height="14" fill="#d9c8a4" />
      <ellipse cx="24" cy="20" rx="8" ry="2.2" fill="#d9c8a4" />
      <path d="M24 18 C24 10 24 8 24 6 M24 9 C20 9 17 13 16 19 M24 9 C28 9 31 13 32 19" stroke="#8fc5c8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  ),
  jasmine: (
    <g>
      <path d="M10 43 V18 Q24 2 38 18 V43" stroke="#7a5a3a" strokeWidth="2.2" fill="none" />
      <path d="M10 30 C14 26 12 20 16 16 M38 28 C34 24 36 18 31 14" stroke="#5f8a3a" strokeWidth="2" fill="none" />
      {[
        [13, 24],
        [17, 15],
        [24, 10],
        [32, 14],
        [36, 22],
        [11, 34],
        [37, 33],
      ].map(([x, y]) => (
        <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-1.8" rx="1.1" ry="1.9" fill="#fffdf6" transform={`rotate(${r})`} />
          ))}
        </g>
      ))}
    </g>
  ),
  wildflower: (
    <g>
      {[
        [12, 30, "#b48ad0"],
        [20, 22, "#e2b33c"],
        [28, 28, "#f2f0ea"],
        [36, 24, "#d97a8a"],
      ].map(([x, y, c]) => (
        <g key={`${x}`}>
          <path d={`M${x} 43 Q${(x as number) + 1} 36 ${x} ${y}`} stroke="#6f9a44" strokeWidth="1.6" fill="none" />
          <circle cx={x as number} cy={y as number} r="3.6" fill={c as string} />
          <circle cx={x as number} cy={y as number} r="1.3" fill="#c49a45" />
        </g>
      ))}
    </g>
  ),
  river: (
    <g>
      <path d="M30 4 C14 12 34 22 18 30 C8 35 14 40 12 44 H22 C24 40 20 36 28 32 C44 24 22 14 38 4 Z" fill="#6fa8b8" />
      <path d="M31 10 C26 13 30 17 27 20 M22 30 C18 33 20 37 18 40" stroke="#d8eef0" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <ellipse cx="38" cy="34" rx="4" ry="2.4" fill="#a3a092" />
      <ellipse cx="8" cy="24" rx="3" ry="2" fill="#a3a092" />
    </g>
  ),
  rose: (
    <g>
      <ellipse cx="24" cy="32" rx="16" ry="10" fill="#4f7a3a" />
      <ellipse cx="17" cy="28" rx="7" ry="5" fill="#5f8a44" />
      {[
        [16, 27],
        [26, 24],
        [32, 31],
        [21, 35],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r="3.6" fill="#c0475a" />
          <path d={`M${x - 1.6} ${y} a1.8 1.8 0 1 1 3.2 0`} stroke="#8e2a3c" strokeWidth="0.9" fill="none" />
        </g>
      ))}
    </g>
  ),
  cypress: (
    <g>
      <path d="M24 2 C33 14 33 34 26 42 H22 C15 34 15 14 24 2 Z" fill="#3f5a3a" />
      <path d="M24 6 C29 16 29 32 25 40" stroke="#56724a" strokeWidth="2" fill="none" />
    </g>
  ),
};
