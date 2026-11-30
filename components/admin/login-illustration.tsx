/** Ilustração decorativa da tela de login: pessoa da loja no computador, com prateleira de suplementos. */
export function LoginIllustration({ className }: { className?: string }) {
  const yellow = "#FCCC00";
  const ink = "#121212";
  const light = "#ECEAE3";
  const mid = "#C9C5B9";
  const skin = "#8D5A3B";

  return (
    <svg viewBox="0 0 480 360" role="presentation" aria-hidden className={className}>
      {/* Chão */}
      <ellipse cx="240" cy="330" rx="210" ry="10" fill={light} />

      {/* Janela e relógio */}
      <rect x="40" y="40" width="120" height="120" fill={light} />
      <g fill={mid}>
        <rect x="56" y="110" width="8" height="40" />
        <rect x="70" y="90" width="8" height="60" />
        <rect x="84" y="120" width="8" height="30" />
        <rect x="98" y="80" width="8" height="70" />
        <rect x="112" y="100" width="8" height="50" />
        <rect x="126" y="115" width="8" height="35" />
        <rect x="140" y="95" width="8" height="55" />
      </g>
      <circle cx="300" cy="36" r="14" fill="none" stroke={mid} strokeWidth="3" />
      <path d="M300 28v9l6 4" stroke={mid} strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* Tela grande com o login */}
      <rect x="180" y="70" width="150" height="104" fill={yellow} opacity="0.35" />
      <rect x="215" y="92" width="80" height="10" fill="#fff" />
      <rect x="215" y="108" width="80" height="10" fill="#fff" />
      <rect x="215" y="126" width="80" height="12" fill={ink} />
      <circle cx="210" cy="60" r="16" fill={yellow} />
      <circle cx="210" cy="60" r="8" fill={ink} />

      {/* Prateleira com potes de suplemento */}
      <rect x="300" y="210" width="130" height="6" fill={mid} />
      <rect x="300" y="268" width="130" height="6" fill={mid} />
      <rect x="300" y="210" width="6" height="110" fill={mid} />
      <rect x="424" y="210" width="6" height="110" fill={mid} />
      {[312, 344, 376].map((x, i) => (
        <g key={x}>
          <rect x={x} y={176} width="26" height="34" fill={i === 1 ? ink : yellow} />
          <rect x={x - 2} y={172} width="30" height="7" fill={ink} />
          <rect x={x + 4} y={188} width="18" height="10" fill={i === 1 ? yellow : ink} />
        </g>
      ))}
      {[314, 352, 390].map((x, i) => (
        <g key={x}>
          <rect x={x} y={236} width="22" height="32" fill={i === 0 ? ink : yellow} />
          <rect x={x - 2} y={232} width="26" height="6" fill={ink} />
        </g>
      ))}

      {/* Planta */}
      <rect x="440" y="290" width="22" height="34" fill={ink} />
      <path d="M451 290c-4-30 6-48 6-48s8 22-6 48z" fill={yellow} />
      <path d="M451 292c-14-12-18-28-18-28s16 6 18 28z" fill={yellow} opacity="0.7" />

      {/* Mesa e computador */}
      <rect x="120" y="230" width="190" height="8" fill={ink} />
      <rect x="140" y="238" width="6" height="88" fill={ink} />
      <rect x="284" y="238" width="6" height="88" fill={ink} />
      <rect x="200" y="176" width="70" height="46" fill={mid} />
      <rect x="205" y="181" width="60" height="36" fill="#fff" />
      <rect x="231" y="222" width="8" height="8" fill={mid} />

      {/* Cadeira */}
      <rect x="66" y="196" width="16" height="70" fill={ink} />
      <rect x="66" y="262" width="70" height="10" fill={ink} />
      <rect x="98" y="272" width="6" height="44" fill={ink} />
      <path d="M72 320h58" stroke={ink} strokeWidth="5" strokeLinecap="round" />

      {/* Pessoa */}
      <path d="M88 262h70l34 56h-14l-30-42H96z" fill={ink} opacity="0.85" />
      <rect x="84" y="184" width="44" height="80" fill={yellow} />
      <path d="M124 196l60 26-6 10-62-20z" fill={yellow} />
      <circle cx="184" cy="226" r="6" fill={skin} />
      <circle cx="108" cy="166" r="18" fill={skin} />
      <path d="M90 162c0-16 12-24 24-22 10 2 14 10 12 16-8-4-20-4-36 6z" fill={ink} />
      <path d="M186 318h18" stroke={ink} strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
