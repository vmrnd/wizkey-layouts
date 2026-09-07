import "./style.css";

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

let whiteCount = 0;
for (let note = START; note <= END; note++) if (!isBlack(note)) whiteCount++;

// Scale the keyboard down so all 88 keys fit the window width.
const scale = Math.min(1, (window.innerWidth - 64) / (whiteCount * BASE_W));
const w = BASE_W * scale;
const h = BASE_H * scale;
const bw = BASE_BW * scale;
const bh = BASE_BH * scale;

piano.style.width = `${whiteCount * w}px`;
piano.style.height = `${h}px`;

const keys = new Map<number, HTMLDivElement>();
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
  keys.set(note, key);
}

const setActive = (note: number, active: boolean) =>
  keys.get(note)?.classList.toggle("active", active);

function listen(input: MIDIInput) {
  input.onmidimessage = ({ data }) => {
    if (!data) return;
    const cmd = data[0] & 0xf0;
    const note = data[1];
    const velocity = data[2];
    if (cmd === 0x90 && velocity > 0) {
      noteEl.textContent = noteName(note);
      setActive(note, true);
    } else if (cmd === 0x80 || (cmd === 0x90 && velocity === 0)) {
      noteEl.textContent = "–";
      setActive(note, false);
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
