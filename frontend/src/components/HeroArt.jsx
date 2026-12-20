// Illustration for the home page: a resume card with a score ring and a job-match card
// on a navy "circuit" background. Pure SVG, so it needs no image file and stays sharp on any screen.
export default function HeroArt() {
  return (
    <svg className="hero-art-svg" viewBox="0 0 520 440" role="img" aria-label="Illustration of an AI reviewing a resume, with a score of 87 and a 92 percent job match">
      <defs>
        <linearGradient id="haBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B2417" />
          <stop offset="100%" stopColor="#1E110A" />
        </linearGradient>
        <linearGradient id="haArc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E8B04A" />
          <stop offset="100%" stopColor="#FFB84D" />
        </linearGradient>
        <radialGradient id="haGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C98A4B" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#C98A4B" stopOpacity="0" />
        </radialGradient>
        <filter id="haBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <rect width="520" height="440" rx="26" fill="url(#haBg)" stroke="#6B4630" />
      <circle cx="270" cy="200" r="190" fill="url(#haGlow)" />

      {/* Circuit traces */}
      <g fill="none" stroke="#A06A3F" strokeWidth="1.6" opacity="0.8">
        <path d="M0 62 H70 L90 42 H170" />
        <path d="M0 92 H48 L64 108 H120" />
        <path d="M0 370 H60 L84 394 H190" />
        <path d="M520 336 H452 L430 358 H360" />
        <path d="M520 70 H470 L452 52 H402" />
      </g>
      <g fill="#E8B04A">
        <circle cx="170" cy="42" r="4" /><circle cx="120" cy="108" r="4" />
        <circle cx="190" cy="394" r="4" /><circle cx="360" cy="358" r="4" /><circle cx="402" cy="52" r="4" />
      </g>

      {/* Glowing arcs under the card */}
      <g fill="none" strokeWidth="2.2" opacity="0.85">
        <path d="M80 360 Q260 470 440 360" stroke="url(#haArc)" />
        <path d="M100 350 Q260 440 420 350" stroke="url(#haArc)" opacity="0.7" />
        <path d="M120 340 Q260 412 400 340" stroke="url(#haArc)" opacity="0.5" />
        <path d="M140 330 Q260 386 380 330" stroke="url(#haArc)" opacity="0.35" />
      </g>

      {/* Resume card */}
      <g>
        <rect x="150" y="64" width="220" height="288" rx="16" fill="#2C1A10" stroke="#B8814F" strokeWidth="1.5" />
        <circle cx="188" cy="104" r="20" fill="#7A4A2E" />
        <circle cx="188" cy="98" r="7" fill="#F5DDB8" />
        <path d="M174 118 q14 -14 28 0" fill="#F5DDB8" />
        <rect x="222" y="92" width="96" height="9" rx="4.5" fill="#FFF4E4" />
        <rect x="222" y="110" width="64" height="7" rx="3.5" fill="#B89576" />

        <rect x="170" y="148" width="60" height="7" rx="3.5" fill="#E8B04A" />
        <rect x="170" y="164" width="170" height="6" rx="3" fill="#6B4630" />
        <rect x="170" y="178" width="150" height="6" rx="3" fill="#6B4630" />
        <rect x="170" y="192" width="160" height="6" rx="3" fill="#6B4630" />

        <rect x="170" y="218" width="60" height="7" rx="3.5" fill="#E8B04A" />
        <g fontSize="10.5" fontWeight="700" fill="#FFF4E4">
          <rect x="170" y="234" width="52" height="20" rx="10" fill="#7A4A2E" /><text x="196" y="248" textAnchor="middle">React</text>
          <rect x="228" y="234" width="52" height="20" rx="10" fill="#7A4A2E" /><text x="254" y="248" textAnchor="middle">Node</text>
          <rect x="286" y="234" width="54" height="20" rx="10" fill="#7A4A2E" /><text x="313" y="248" textAnchor="middle">MySQL</text>
        </g>

        <rect x="170" y="274" width="60" height="7" rx="3.5" fill="#E8B04A" />
        <rect x="170" y="290" width="150" height="6" rx="3" fill="#6B4630" />
        <rect x="170" y="304" width="120" height="6" rx="3" fill="#6B4630" />
        <rect x="170" y="318" width="140" height="6" rx="3" fill="#6B4630" />

        {/* scanning line */}
        <rect x="150" y="204" width="220" height="3" fill="#FFB84D" opacity="0.8" filter="url(#haBlur)" />
        <rect x="150" y="204" width="220" height="1.5" fill="#FFD58A" />
      </g>

      {/* Score ring card */}
      <g>
        <rect x="318" y="40" width="150" height="104" rx="16" fill="#0d1b3d" stroke="#B8814F" strokeWidth="1.5" />
        <circle cx="364" cy="92" r="28" fill="none" stroke="#1c2a4a" strokeWidth="9" />
        <circle cx="364" cy="92" r="28" fill="none" stroke="url(#haArc)" strokeWidth="9" strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 28} strokeDashoffset={2 * Math.PI * 28 * 0.13} transform="rotate(-90 364 92)" />
        <text x="364" y="98" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">87</text>
        <text x="434" y="86" textAnchor="middle" fontSize="11" fill="#8fa3c7">CV score</text>
        <text x="434" y="104" textAnchor="middle" fontSize="13" fontWeight="800" fill="#F5DDB8">Excellent</text>
      </g>

      {/* Job match card */}
      <g>
        <rect x="14" y="226" width="146" height="100" rx="16" fill="#0d1b3d" stroke="#B8814F" strokeWidth="1.5" />
        <text x="30" y="250" fontSize="11" fill="#8fa3c7">Job match</text>
        <text x="30" y="278" fontSize="24" fontWeight="800" fill="#fff">92%</text>
        <rect x="30" y="288" width="114" height="8" rx="4" fill="#1c2a4a" />
        <rect x="30" y="288" width="105" height="8" rx="4" fill="url(#haArc)" />
        <text x="30" y="313" fontSize="10.5" fill="#bccbe6">7 met · 1 missing</text>
      </g>

      {/* Sparkles */}
      <g fill="#FFD58A">
        <circle cx="476" cy="230" r="3.5" /><circle cx="44" cy="150" r="3" />
        <circle cx="300" cy="412" r="3" /><circle cx="108" cy="30" r="2.5" />
      </g>
    </svg>
  );
}