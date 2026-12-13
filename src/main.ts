import "./style.css";

const AVAIL = Math.max(240, window.innerWidth - 64);

/* ---------------- piano ---------------- */

const START = 21; // A0
const END = 108; // C8
const BASE_W = 26; // white key width
const BASE_H = 150; // white key height
const BASE_BW = 16; // black key width
const BASE_BH = 95; // black key height
const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const noteName = (note: number) => `${noteNames[note % 12]}${Math.floor(note / 12) - 1}`;
const isBlack = (note: number) => BLACK_PCS.has(note % 12);

const noteEl = document.querySelector<HTMLParagraphElement>("#note")!;
const piano = document.querySelector<HTMLDivElement>("#piano")!;
const fretboard = document.querySelector<HTMLDivElement>("#fretboard")!;

let whiteCount = 0;
for (let note = START; note <= END; note++) if (!isBlack(note)) whiteCount++;

const scale = Math.min(1, AVAIL / (whiteCount * BASE_W));
const w = BASE_W * scale;
const h = BASE_H * scale;
const bw = BASE_BW * scale;
const bh = BASE_BH * scale;

piano.style.width = `${whiteCount * w}px`;
piano.style.height = `${h}px`;

const pianoKeys = new Map<number, HTMLDivElement>();
let placedWhites = 0;
for (let note = START; note <= END; note++) {
  const black = isBlack(note);
  const key = document.createElement("div");
  key.className = black ? "key black" : "key white";
  key.style.left = `${placedWhites * w - (black ? bw / 2 : 0)}px`;
  key.style.width = `${black ? bw : w}px`;
  key.style.height = black ? `${bh}px` : "100%";
  if (!black) placedWhites++;
  piano.append(key);
  pianoKeys.set(note, key);
}

/* ---------------- bass fretboard ---------------- */

const NUT_X = 46; // left gutter for string labels, then the nut
const TAIL = 18; // wood after the last fret wire
const BOARD_TOP = 6;
const BOARD_BOTTOM = 122;
const NUM_Y = 138;
const FRET_N = 24;
const MARKER_FRETS = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
const STRINGS = [
  { name: "G", open: 43, w: 2.4 },
  { name: "D", open: 38, w: 2.7 },
  { name: "A", open: 33, w: 3.1 },
  { name: "E", open: 28, w: 3.6 },
];
const ys = STRINGS.map((_, i) => 22 + i * 28); // [22, 50, 78, 106]

// Distance nut -> 24th fret wire. Frets follow the 12th root of 2, so the
// spacing shrinks toward the bridge just like a real neck.
const b24 = Math.max(240, Math.min(620, AVAIL - NUT_X - TAIL));
const scaleLen = b24 / (1 - 2 ** (-FRET_N / 12)); // = b24 / 0.75
const bars = Array.from({ length: FRET_N + 1 }, (_, f) => scaleLen * (1 - 2 ** (-f / 12)));

const SVG_W = NUT_X + b24 + TAIL;
const BOARD_H = BOARD_BOTTOM - BOARD_TOP;

const NS = "http://www.w3.org/2000/svg";
const mk = (tag: string, attrs: Record<string, string | number> = {}) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
};

const svg = mk("svg", { width: SVG_W, height: NUM_Y + 10 });

const wood = mk("linearGradient", { id: "wood", x1: 0, y1: 0, x2: 0, y2: 1 });
const woodStops = [
  [0, "#a87c48"],
  [0.12, "#e7c68f"],
  [0.4, "#d9b17c"],
  [0.55, "#e6c490"],
  [0.85, "#c69d68"],
  [1, "#9b7140"],
] as const;
for (const [offset, color] of woodStops) {
  const stop = mk("stop", { offset, "stop-color": color });
  wood.append(stop);
}
const defs = mk("defs");
defs.append(wood);
svg.append(defs);

// Fingerboard.
svg.append(
  mk("rect", {
    x: NUT_X,
    y: BOARD_TOP,
    width: SVG_W - NUT_X,
    height: BOARD_H,
    rx: 4,
    fill: "url(#wood)",
  }),
);

// Subtle alternating lane shading so the four strings read as separate tracks.
STRINGS.forEach((_, i) => {
  svg.append(
    mk("rect", {
      x: NUT_X,
      y: ys[i] - 14,
      width: SVG_W - NUT_X,
      height: 28,
      fill: i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
    }),
  );
});

// Nut.
svg.append(
  mk("rect", {
    x: NUT_X - 3,
    y: BOARD_TOP,
    width: 3,
    height: BOARD_H,
    fill: "#f1e9d8",
    stroke: "#8a6f4a",
    "stroke-width": 0.5,
  }),
);

// Fret wires.
for (let f = 1; f <= FRET_N; f++) {
  svg.append(
    mk("rect", {
      x: NUT_X + bars[f] - 1,
      y: BOARD_TOP,
      width: 2,
      height: BOARD_H,
      fill: "#d9dee5",
      stroke: "#aab2bd",
      "stroke-width": 0.5,
    }),
  );
}

// Inlay markers (single dot between the middle strings, double at 12/24).
for (const f of MARKER_FRETS) {
  const x = NUT_X + (bars[f - 1] + bars[f]) / 2;
  const cy =
    f === 12 || f === 24 ? [(ys[0] + ys[1]) / 2, (ys[2] + ys[3]) / 2] : [(ys[1] + ys[2]) / 2];
  for (const y of cy) {
    svg.append(
      mk("circle", { cx: x, cy: y, r: 4.5, fill: "#f6eedd", stroke: "#ad9268", "stroke-width": 1 }),
    );
  }
  const num = mk("text", {
    x,
    y: NUM_Y,
    "text-anchor": "middle",
    "font-size": 10,
    fill: "#9c835c",
  });
  num.textContent = String(f);
  svg.append(num);
}

// Strings (with a soft shadow underneath for depth).
const labels: SVGElement[] = [];
STRINGS.forEach((s, i) => {
  svg.append(
    mk("line", {
      x1: NUT_X - 8,
      y1: ys[i] + 1.5,
      x2: SVG_W,
      y2: ys[i] + 1.5,
      stroke: "rgba(0,0,0,0.25)",
      "stroke-width": s.w,
      "stroke-linecap": "round",
    }),
  );
  svg.append(
    mk("line", {
      x1: NUT_X - 8,
      y1: ys[i],
      x2: SVG_W,
      y2: ys[i],
      stroke: "#d7dbe2",
      "stroke-width": s.w,
      "stroke-linecap": "round",
    }),
  );
  const label = mk("text", {
    x: 5,
    y: ys[i] + 4,
    "font-size": 13,
    "font-weight": 700,
    fill: "#6d5233",
    class: "sname",
  });
  label.textContent = s.name;
  svg.append(label);
  labels.push(label);
});

// One invisible hit shape per playable position (a pill spanning the whole
// string lane), so the lit string is unambiguous.
const noteHits = new Map<number, { pill: SVGElement; str: number; fret: number }[]>();
STRINGS.forEach(({ open }, i) => {
  for (let f = 0; f <= FRET_N; f++) {
    const note = open + f;
    const pill =
      f === 0
        ? mk("rect", { x: NUT_X - 24, y: ys[i] - 11, width: 18, height: 22, rx: 6, class: "note" })
        : mk("rect", {
            x: NUT_X + bars[f - 1] + 1.5,
            y: ys[i] - 11,
            width: Math.max(6, bars[f] - bars[f - 1] - 3),
            height: 22,
            rx: 7,
            class: "note",
          });
    svg.append(pill);
    if (!noteHits.has(note)) noteHits.set(note, []);
    noteHits.get(note)!.push({ pill, str: i, fret: f });
  }
});

fretboard.replaceChildren(svg);

/* ---------------- CAGED positions ---------------- */

// Position windows a note must fall into to light up on the fretboard.
const POSITIONS = [
  { name: "1", lo: 0, hi: 4 },
  { name: "2", lo: 2, hi: 6 },
  { name: "3", lo: 5, hi: 8 },
  { name: "4", lo: 7, hi: 10 },
  { name: "5", lo: 9, hi: 12 },
  { name: "6", lo: 12, hi: 15 },
];

const posBox = document.querySelector<HTMLDivElement>("#positions")!;
const heldNotes = new Set<number>();
const litCount = Array.from({ length: STRINGS.length }, () => 0);
let positionIdx = 0;

const setNote = (note: number, on: boolean) => {
  for (const { pill, str, fret } of noteHits.get(note) ?? []) {
    const desired = on && fret >= POSITIONS[positionIdx].lo && fret <= POSITIONS[positionIdx].hi;
    if (desired === pill.classList.contains("hit")) continue;
    pill.classList.toggle("hit", desired);
    litCount[str] += desired ? 1 : -1;
    labels[str].classList.toggle("lit", litCount[str] > 0);
  }
};

POSITIONS.forEach((p, i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "pos" + (i === 0 ? " on" : "");
  btn.textContent = `${p.name} · ${p.lo}–${p.hi}`;
  btn.addEventListener("click", () => {
    positionIdx = i;
    posBox
      .querySelectorAll<HTMLButtonElement>(".pos")
      .forEach((b, j) => b.classList.toggle("on", j === i));
    for (const note of heldNotes) setNote(note, true); // re-light held notes for the new position
  });
  posBox.append(btn);
});

/* ---------------- MIDI ---------------- */

const setPiano = (note: number, active: boolean) => {
  pianoKeys.get(note)?.classList.toggle("active", active);
};

function listen(input: MIDIInput) {
  input.onmidimessage = ({ data }) => {
    if (!data) return;
    const cmd = data[0] & 0xf0;
    const note = data[1];
    const velocity = data[2];
    if (cmd === 0x90 && velocity > 0) {
      heldNotes.add(note);
      noteEl.textContent = noteName(note);
      setPiano(note, true);
      setNote(note, true);
    } else if (cmd === 0x80 || (cmd === 0x90 && velocity === 0)) {
      heldNotes.delete(note);
      noteEl.textContent = "–";
      setPiano(note, false);
      setNote(note, false);
    }
  };
}

const enableBtn = document.querySelector<HTMLButtonElement>("#midi")!;

enableBtn.addEventListener("click", async () => {
  try {
    const access = await navigator.requestMIDIAccess();
    const connect = (input: MIDIInput) => listen(input);
    access.inputs.forEach(connect);
    access.onstatechange = (event) => {
      const port = event.port;
      if (port && port.type === "input" && port.state === "connected") {
        connect(port as MIDIInput);
      }
    };
    enableBtn.remove();
  } catch {
    enableBtn.textContent = "MIDI unavailable";
  }
});
