// SVG piece definitions: Classic (Lichess cburnett) + Custom Arcane Fantasy set for Card Chess
const PIECE_SVGS = {
  "bB": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" width=\"45\" height=\"45\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><g fill=\"#000\" stroke-linecap=\"butt\"><path d=\"M9 36c3.4-1 10.1.4 13.5-2 3.4 2.4 10.1 1 13.5 2 0 0 1.6.5 3 2-.7 1-1.6 1-3 .5-3.4-1-10.1.5-13.5-1-3.4 1.5-10.1 0-13.5 1-1.4.5-2.3.5-3-.5 1.4-2 3-2 3-2z\"/><path d=\"M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z\"/><path d=\"M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z\"/></g><path stroke=\"#ececec\" stroke-linejoin=\"miter\" d=\"M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5\"/></g></svg>",
  "bK": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path stroke-linejoin=\"miter\" d=\"M22.5 11.6V6\"/><path fill=\"#000\" stroke-linecap=\"butt\" stroke-linejoin=\"miter\" d=\"M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5\"/><path fill=\"#000\" d=\"M11.5 37a22.3 22.3 0 0 0 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10z\"/><path stroke-linejoin=\"miter\" d=\"M20 8h5\"/><path stroke=\"#ececec\" d=\"M32 29.5s8.5-4 6-9.7C34.1 14 25 18 22.5 24.6v2.1-2.1C20 18 9.9 14 7 19.9c-2.5 5.6 4.8 9 4.8 9\"/><path stroke=\"#ececec\" d=\"M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0\"/></g></svg>",
  "bN": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" width=\"45\" height=\"45\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path fill=\"#000\" d=\"M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21\"/><path fill=\"#000\" d=\"M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-1-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-2 2.5-3c1 0 1 3 1 3\"/><path fill=\"#ececec\" stroke=\"#ececec\" d=\"M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0m5.43-9.75a.5 1.5 30 1 1-.86-.5.5 1.5 30 1 1 .86.5\"/><path fill=\"#ececec\" stroke=\"none\" d=\"m24.55 10.4-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34s-5.79-6.64-9.19-7.16z\"/></g></svg>",
  "bP": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" width=\"45\" height=\"45\" viewBox=\"0 0 45 45\"><path stroke=\"#000\" stroke-linecap=\"round\" stroke-width=\"1.5\" d=\"M22.5 9a4 4 0 0 0-3.22 6.38 6.48 6.48 0 0 0-.87 10.65c-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47a6.46 6.46 0 0 0-.87-10.65A4.01 4.01 0 0 0 22.5 9z\"/></svg>",
  "bQ": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" width=\"45\" height=\"45\" viewBox=\"0 0 45 45\"><g fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><g stroke=\"none\"><circle cx=\"6\" cy=\"12\" r=\"2.75\"/><circle cx=\"14\" cy=\"9\" r=\"2.75\"/><circle cx=\"22.5\" cy=\"8\" r=\"2.75\"/><circle cx=\"31\" cy=\"9\" r=\"2.75\"/><circle cx=\"39\" cy=\"12\" r=\"2.75\"/></g><path stroke-linecap=\"butt\" d=\"M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5z\"/><path stroke-linecap=\"butt\" d=\"M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z\"/><path fill=\"none\" stroke-linecap=\"butt\" d=\"M11 38.5a35 35 1 0 0 23 0\"/><path fill=\"none\" stroke=\"#ececec\" d=\"M11 29a35 35 1 0 1 23 0m-21.5 2.5h20m-21 3a35 35 1 0 0 22 0m-23 3a35 35 1 0 0 24 0\"/></g></svg>",
  "bR": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" width=\"45\" height=\"45\" viewBox=\"0 0 45 45\"><g fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path stroke-linecap=\"butt\" d=\"M9 39h27v-3H9zm3.5-7 1.5-2.5h17l1.5 2.5zm-.5 4v-4h21v4z\"/><path stroke-linecap=\"butt\" stroke-linejoin=\"miter\" d=\"M14 29.5v-13h17v13z\"/><path stroke-linecap=\"butt\" d=\"M14 16.5 11 14h23l-3 2.5zM11 14V9h4v2h5V9h5v2h5V9h4v5z\"/><path fill=\"none\" stroke=\"#ececec\" stroke-linejoin=\"miter\" stroke-width=\"1\" d=\"M12 35.5h21m-20-4h19m-18-2h17m-17-13h17M11 14h23\"/></g></svg>",
  "wB": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" width=\"45\" height=\"45\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><g fill=\"#fff\" stroke-linecap=\"butt\"><path d=\"M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z\"/><path d=\"M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z\"/><path d=\"M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z\"/></g><path stroke-linejoin=\"miter\" d=\"M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5\"/></g></svg>",
  "wK": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path stroke-linejoin=\"miter\" d=\"M22.5 11.63V6M20 8h5\"/><path fill=\"#fff\" stroke-linecap=\"butt\" stroke-linejoin=\"miter\" d=\"M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5\"/><path fill=\"#fff\" d=\"M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10z\"/><path d=\"M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0\"/></g></svg>",
  "wN": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" width=\"45\" height=\"45\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path fill=\"#fff\" d=\"M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21\"/><path fill=\"#fff\" d=\"M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3\"/><path fill=\"#000\" d=\"M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0m5.433-9.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5\"/></g></svg>",
  "wP": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" width=\"45\" height=\"45\" viewBox=\"0 0 45 45\"><path fill=\"#fff\" stroke=\"#000\" stroke-linecap=\"round\" stroke-width=\"1.5\" d=\"M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z\"/></svg>",
  "wQ": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" width=\"45\" height=\"45\" viewBox=\"0 0 45 45\"><g fill=\"#fff\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path d=\"M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0m16.5-4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0\"/><path stroke-linecap=\"butt\" d=\"M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14z\"/><path stroke-linecap=\"butt\" d=\"M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z\"/><path fill=\"none\" d=\"M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0\"/></g></svg>",
  "wR": "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"color-scheme:light only\" width=\"45\" height=\"45\" viewBox=\"0 0 45 45\"><g fill=\"#fff\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path stroke-linecap=\"butt\" d=\"M9 39h27v-3H9zm3-3v-4h21v4zm-1-22V9h4v2h5V9h5v2h5V9h4v5\"/><path d=\"m34 14-3 3H14l-3-3\"/><path stroke-linecap=\"butt\" stroke-linejoin=\"miter\" d=\"M31 17v12.5H14V17\"/><path d=\"m31 29.5 1.5 2.5h-20l1.5-2.5\"/><path fill=\"none\" stroke-linejoin=\"miter\" d=\"M11 14h23\"/></g></svg>"
};

// Custom Arcane / Hearthstone Fantasy Piece Set (Sunforge Order vs Shadow Citadel)
const ARCANE_PIECE_SVGS = {
  // White Pawn: Shield-Bearer Templar Squire
  "wP": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#291807" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#d97706" d="M11 39h23l-1.5-3.5h-20z"/>
      <path fill="#fef3c7" d="M12.5 35.5c1-6 4.5-9.5 10-9.5s9 3.5 10 9.5z"/>
      <path fill="#fbbf24" d="M15.5 25c2.2 1.6 11.8 1.6 14 0l-1.8-3.2H17.3z"/>
      <path fill="#fffbeb" d="M22.5 8.5c-3.4 0-6 2.7-6 6.2 0 2.7 1.7 5 4 5.9h4c2.3-.9 4-3.2 4-5.9 0-3.5-2.6-6.2-6-6.2z"/>
      <path fill="#f59e0b" d="M22.5 6.2l2.2 2.8h-4.4z"/>
      <path fill="none" stroke="#92400e" stroke-width="1.2" d="M19 14.5h7M22.5 11.5v5.5"/>
      <polygon fill="#38bdf8" stroke="#0369a1" stroke-width="1.1" points="22.5,27 25.5,30 22.5,33.5 19.5,30"/>
    </g>
  </svg>`,

  // White Rook: Sunforge Runic Bastion
  "wR": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#291807" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#d97706" d="M8.5 39.5h28v-3.5h-28z"/>
      <path fill="#fde68a" d="M11 36l2-3h19l2 3z"/>
      <path fill="#fffbeb" d="M13.5 17.5h18V33h-18z"/>
      <path fill="#f59e0b" d="M10.5 14h24l-3 3.5h-18z"/>
      <path fill="#fffbeb" d="M10.5 14V8h4.5v2.5h4.5V8h6v2.5H30V8h4.5v6z"/>
      <path fill="#d97706" d="M19 33v-6.5a3.5 3.5 0 0 1 7 0V33z"/>
      <polygon fill="#38bdf8" stroke="#0369a1" stroke-width="1.1" points="22.5,19 24.8,21.5 22.5,24 20.2,21.5"/>
      <path fill="none" stroke="#b45309" stroke-width="1.1" d="M14 21h4M27 21h4M14 28h3.5M27.5 28H31"/>
    </g>
  </svg>`,

  // White Knight: Royal Sun-Griffin Charger
  "wN": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#291807" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#d97706" d="M10 39.5h26.5l-1.5-3.5H11.5z"/>
      <path fill="#fffbeb" d="M14 36c0-8.5 7.5-7 7.5-17.5-2.8 1.5-5.5 5-8.5 5.5-2.6.4-4-1.3-3.5-3.6.7-3 5-9 6.5-11.4l.2-3 2.8 2.1c1.8-.9 3.6-1 5.5-.4l2-2.7 1.3 3.5c6 3.5 9.5 12 9 27.5z"/>
      <path fill="#fbbf24" d="M26 11c5 3.2 8 10.5 7.7 25h2.8C37 20.5 33.5 12 27.5 8.5z"/>
      <path fill="#fde68a" d="M14.5 27.5c4.5-2 10.5-1.5 14 1.5l-2.5 3.5c-3.5-1.8-8-1.5-11.5-.5z"/>
      <polygon fill="#38bdf8" stroke="#0369a1" stroke-width="1" points="16.2,15.5 18.2,14.5 17.5,16.8"/>
      <path fill="none" stroke="#b45309" stroke-width="1.2" d="M22.5 13.5c3 2.5 5 6.5 5.5 11.5"/>
    </g>
  </svg>`,

  // White Bishop: Archmage Solar Cleric
  "wB": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#291807" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#d97706" d="M9.5 39.5h26l-1.5-3.5H11z"/>
      <path fill="#fbbf24" d="M13 36c3-1.2 16-1.2 19 0l-2-3.5H15z"/>
      <path fill="#fffbeb" d="M15.5 32.5c-2.2-5.5-1.8-13.5 7-20.5 8.8 7 9.2 15 7 20.5z"/>
      <circle fill="#fbbf24" cx="22.5" cy="8.2" r="2.6"/>
      <path fill="#38bdf8" stroke="#0369a1" stroke-width="1.1" d="M22.5 16.5l3.2 4.5-3.2 4.5-3.2-4.5z"/>
      <path fill="none" stroke="#b45309" stroke-width="1.3" d="M18 28.5h9M22.5 11v4"/>
      <path fill="#fde68a" d="M13 21.5c1.5-3.5 3.5-5.5 5-6.5l1.2 2c-1.5 1-3 2.8-4 5.2zM32 21.5c-1.5-3.5-3.5-5.5-5-6.5l-1.2 2c1.5 1 3 2.8 4 5.2z"/>
    </g>
  </svg>`,

  // White Queen: Celestial Sun Empress
  "wQ": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#291807" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#d97706" d="M10 39.5h25l-1.5-3.5h-22z"/>
      <path fill="#fde68a" d="M12 36c-1.5-3.5-.5-7 0-9.5h21c.5 2.5 1.5 6 0 9.5z"/>
      <path fill="#fffbeb" d="M11 26.5L6.5 13l7.5 8.5L16.5 9.5l6 12L28.5 9.5 31 21.5 38.5 13 34 26.5z"/>
      <circle fill="#fbbf24" cx="6.2" cy="11.5" r="2.1"/>
      <circle fill="#fbbf24" cx="16.2" cy="8.2" r="2.2"/>
      <circle fill="#38bdf8" stroke="#0369a1" cx="22.5" cy="7" r="2.5"/>
      <circle fill="#fbbf24" cx="28.8" cy="8.2" r="2.2"/>
      <circle fill="#fbbf24" cx="38.8" cy="11.5" r="2.1"/>
      <polygon fill="#38bdf8" stroke="#0369a1" stroke-width="1.1" points="22.5,27.5 25.5,31 22.5,34.5 19.5,31"/>
      <path fill="none" stroke="#b45309" stroke-width="1.2" d="M12.5 29.5c6-1.5 14-1.5 20 0"/>
    </g>
  </svg>`,

  // White King: Sovereign Paladin Monarch
  "wK": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#291807" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#fbbf24" d="M21 5h3v3h3v2.5h-3V13h-3v-2.5h-3V8h3z"/>
      <path fill="#d97706" d="M10.5 39.5h24l-1-3.5h-22z"/>
      <path fill="#fffbeb" d="M11.5 36v-7c-6-4-6.5-10.5-2-13.5 4.2-2.8 10.5-.5 13 5.5 2.5-6 8.8-8.3 13-5.5 4.5 3 4 9.5-2 13.5v7z"/>
      <path fill="#fbbf24" d="M22.5 24.5c2.2-3.5 4-7 2.5-10.5-.8-1.5-4.2-1.5-5 0-1.5 3.5.3 7 2.5 10.5z"/>
      <path fill="#fde68a" d="M12 31.5c6-2 15-2 21 0v4.5c-6-1.8-15-1.8-21 0z"/>
      <polygon fill="#38bdf8" stroke="#0369a1" stroke-width="1.1" points="22.5,26.5 25.2,29.5 22.5,32.5 19.8,29.5"/>
    </g>
  </svg>`,

  // Black Pawn: Horned Void Cultist
  "bP": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#e2e8f0" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#1e1b2e" d="M11 39h23l-1.5-3.5h-20z"/>
      <path fill="#0f172a" d="M12.5 35.5c1-6 4.5-9.5 10-9.5s9 3.5 10 9.5z"/>
      <path fill="#4c1d95" stroke="#c084fc" d="M15.5 25c2.2 1.6 11.8 1.6 14 0l-1.8-3.2H17.3z"/>
      <path fill="#1e1b2e" d="M16.5 14.5c0-3.2 2.5-6 6-6s6 2.8 6 6c0 2.7-1.6 5-3.8 5.9h-4.4c-2.2-.9-3.8-3.2-3.8-5.9z"/>
      <path fill="#581c87" stroke="#c084fc" d="M17.5 11.5L14.5 6.5l4.8 3.1M27.5 11.5l3-5-4.8 3.1"/>
      <polygon fill="#ef4444" stroke="#fca5a5" stroke-width="0.9" points="22.5,27 25.2,30 22.5,33.2 19.8,30"/>
      <path fill="none" stroke="#f43f5e" stroke-width="1.5" d="M19.5 15.2h6"/>
    </g>
  </svg>`,

  // Black Rook: Dread Obsidian Citadel
  "bR": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#cbd5e1" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#1e1b2e" d="M8.5 39.5h28v-3.5h-28z"/>
      <path fill="#312e4a" d="M11 36l2-3h19l2 3z"/>
      <path fill="#0f172a" d="M13.5 17.5h18V33h-18z"/>
      <path fill="#4c1d95" stroke="#c084fc" d="M10.5 14h24l-3 3.5h-18z"/>
      <path fill="#1e1b2e" d="M10.5 14V6.5l3.5 3h2V8h5v2.5h3V8h5v1.5h2l3.5-3V14z"/>
      <path fill="#7f1d1d" stroke="#f87171" d="M19 33v-6.5l3.5-3 3.5 3V33z"/>
      <polygon fill="#c084fc" stroke="#f5d0fe" stroke-width="0.9" points="22.5,18.2 24.5,20.5 22.5,22.8 20.5,20.5"/>
    </g>
  </svg>`,

  // Black Knight: Nightmare Dreadsteed
  "bN": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#cbd5e1" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#1e1b2e" d="M10 39.5h26.5l-1.5-3.5H11.5z"/>
      <path fill="#0f172a" d="M14 36c0-8.5 7.5-7 7.5-17.5-2.8 1.5-5.5 5-8.5 5.5-2.6.4-4-1.3-3.5-3.6.7-3 5-9 6.5-11.4l-.8-3.8 3.8 2.9c1.8-.9 3.6-1 5.5-.4l2.5-3.2 1 4c6 3.5 9.5 12 8.8 27.5z"/>
      <path fill="#4c1d95" stroke="#c084fc" d="M26 11c5 3.2 8 10.5 7.7 25h2.8C37 20.5 33.5 12 27.5 8.5z"/>
      <path fill="#312e4a" d="M14.5 27.5c4.5-2 10.5-1.5 14 1.5l-2.5 3.5c-3.5-1.8-8-1.5-11.5-.5z"/>
      <polygon fill="#ef4444" stroke="#fca5a5" stroke-width="0.9" points="16,15.5 18.4,14.5 17.5,17"/>
      <path fill="none" stroke="#c084fc" stroke-width="1.2" d="M22.5 13.5c3 2.5 5 6.5 5.5 11.5"/>
    </g>
  </svg>`,

  // Black Bishop: Void Warlock Prelate
  "bB": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#cbd5e1" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#1e1b2e" d="M9.5 39.5h26l-1.5-3.5H11z"/>
      <path fill="#4c1d95" stroke="#c084fc" d="M13 36c3-1.2 16-1.2 19 0l-2-3.5H15z"/>
      <path fill="#0f172a" d="M15.5 32.5c-2.2-5.5-1.8-13.5 7-21.5 8.8 8 9.2 16 7 21.5z"/>
      <polygon fill="#ef4444" stroke="#fca5a5" points="22.5,5.5 25,9.2 22.5,11.5 20,9.2"/>
      <polygon fill="#c084fc" stroke="#f5d0fe" stroke-width="1" points="22.5,17 25.5,21.5 22.5,26 19.5,21.5"/>
      <path fill="none" stroke="#f43f5e" stroke-width="1.3" d="M18 29h9M19.5 15.5l6 6"/>
    </g>
  </svg>`,

  // Black Queen: Shadow Sorceress Queen
  "bQ": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#cbd5e1" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#1e1b2e" d="M10 39.5h25l-1.5-3.5h-22z"/>
      <path fill="#312e4a" d="M12 36c-1.5-3.5-.5-7 0-9.5h21c.5 2.5 1.5 6 0 9.5z"/>
      <path fill="#0f172a" d="M11 26.5L6.5 12l7.5 9.5L16.5 8.5l6 13 6-13L31 21.5 38.5 12 34 26.5z"/>
      <polygon fill="#c084fc" stroke="#f5d0fe" stroke-width="0.9" points="6.2,9 8,12 6.2,14 4.4,12"/>
      <polygon fill="#c084fc" stroke="#f5d0fe" stroke-width="0.9" points="16.3,6 18.1,8.8 16.3,10.8 14.5,8.8"/>
      <polygon fill="#ef4444" stroke="#fca5a5" stroke-width="1" points="22.5,4.8 24.8,8 22.5,10.8 20.2,8"/>
      <polygon fill="#c084fc" stroke="#f5d0fe" stroke-width="0.9" points="28.7,6 30.5,8.8 28.7,10.8 26.9,8.8"/>
      <polygon fill="#c084fc" stroke="#f5d0fe" stroke-width="0.9" points="38.8,9 40.6,12 38.8,14 37,12"/>
      <polygon fill="#ef4444" stroke="#fca5a5" stroke-width="1" points="22.5,27.5 25.5,31 22.5,34.5 19.5,31"/>
      <path fill="none" stroke="#c084fc" stroke-width="1.2" d="M12.5 29.5c6-1.5 14-1.5 20 0"/>
    </g>
  </svg>`,

  // Black King: Dread Lich Overlord
  "bK": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <g stroke="#cbd5e1" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#ef4444" stroke="#fca5a5" d="M22.5 4.8l2.5 4-1.3 4.2h-2.4L20 8.8z"/>
      <path fill="#1e1b2e" d="M10.5 39.5h24l-1-3.5h-22z"/>
      <path fill="#0f172a" d="M11.5 36v-7c-6-4-6.5-10.5-2-13.5 4.2-2.8 10.5-.5 13 5.5 2.5-6 8.8-8.3 13-5.5 4.5 3 4 9.5-2 13.5v7z"/>
      <path fill="#4c1d95" stroke="#c084fc" d="M15.5 15.5l-3.2-5 5.2 2.8M29.5 15.5l3.2-5-5.2 2.8"/>
      <path fill="#312e4a" d="M12 31.5c6-2 15-2 21 0v4.5c-6-1.8-15-1.8-21 0z"/>
      <polygon fill="#ef4444" stroke="#fca5a5" stroke-width="1" points="22.5,25.5 25.5,29 22.5,32.5 19.5,29"/>
    </g>
  </svg>`
};

const PIECE_PALETTES = {
  gold: {
    // Burnished Imperial Gold vs Onyx Legion
    '#fffbeb': '#fef9c3',
    '#fef3c7': '#fef08a',
    '#fde68a': '#fde047',
    '#fbbf24': '#eab308',
    '#f59e0b': '#ca8a04',
    '#d97706': '#a16207',
    '#38bdf8': '#10b981',
    '#0369a1': '#047857',
    '#4c1d95': '#b45309',
    '#c084fc': '#fcd34d',
    '#f5d0fe': '#fef08a',
    '#312e4a': '#3f3f46',
    '#1e1b2e': '#18181b',
    '#ef4444': '#f59e0b',
    '#fca5a5': '#fde68a',
    '#f43f5e': '#fbbf24'
  },
  frost: {
    // Glacial Pearl vs Abyssal Cryo
    '#fffbeb': '#f0f9ff',
    '#fef3c7': '#e0f2fe',
    '#fde68a': '#bae6fd',
    '#fbbf24': '#7dd3fc',
    '#f59e0b': '#38bdf8',
    '#d97706': '#0284c7',
    '#291807': '#0c4a6e',
    '#92400e': '#0369a1',
    '#b45309': '#0284c7',
    '#38bdf8': '#22d3ee',
    '#0369a1': '#0891b2',
    '#4c1d95': '#0369a1',
    '#c084fc': '#38bdf8',
    '#f5d0fe': '#bae6fd',
    '#312e4a': '#1e293b',
    '#1e1b2e': '#0f172a',
    '#ef4444': '#06b6d4',
    '#fca5a5': '#a5f3fc',
    '#f43f5e': '#38bdf8'
  }
};

function applyPiecePalette(svg, palette) {
  if (!svg || !palette) return svg;
  const pattern = new RegExp(Object.keys(palette).map(k => k.replace('#', '\\#')).join('|'), 'gi');
  return svg.replace(pattern, (match) => palette[match.toLowerCase()] || match);
}

if (typeof window !== 'undefined') {
  window.activePieceTheme = window.activePieceTheme || 'classic';
}

function getPieceSvg(type, color, theme = null) {
  const code = (color === 'w' ? 'w' : 'b') + type.toUpperCase();
  const resolvedTheme = theme || (typeof window !== 'undefined' ? window.activePieceTheme : 'classic');
  if (ARCANE_PIECE_SVGS[code]) {
    if (resolvedTheme === 'arcane') return ARCANE_PIECE_SVGS[code];
    if (PIECE_PALETTES[resolvedTheme]) {
      return applyPiecePalette(ARCANE_PIECE_SVGS[code], PIECE_PALETTES[resolvedTheme]);
    }
  }
  return PIECE_SVGS[code] || '';
}

function getPieceDataUrl(type, color, theme = null) {
  const svg = getPieceSvg(type, color, theme);
  if (!svg) return '';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
