# Wizkey — LinnStrument-style MIDI layout

A compact, LinnStrument-inspired MIDI controller layout: a grid of pads where the
**white keys are the C major scale** and the **black keys are the sharps and flats**.

![Keyboard layout preview](./keyboard-layout.svg)

## The grid

- **5 rows × 12 keys** (a full chromatic octave across each row).
- Rows are tuned in **perfect fourths** (5 semitones apart), like the strings of a
  bass — so the bottom row starts on **E**, the row above on **A**, then **D**, **G**.
- Within a row, each key to the right is **+1 semitone**.
- Moving up two rows and right two keys lands you an **octave** up (+5 +5 +1 +1 = +12).

Read from the top down, the lowest row is at the bottom:

| Row   | 1   | 2      | 3      | 4      | 5      | 6   | 7      | 8   | 9      | 10     | 11  | 12     |
| ----- | --- | ------ | ------ | ------ | ------ | --- | ------ | --- | ------ | ------ | --- | ------ |
| **G** | G   | **G#** | A      | **A#** | B      | C   | **C#** | D   | **D#** | E      | F   | **F#** |
| **D** | D   | **D#** | E      | F      | **F#** | G   | **G#** | A   | **A#** | B      | C   | **C#** |
| **A** | A   | **A#** | B      | C      | **C#** | D   | **D#** | E   | F      | **F#** | G   | **G#** |
| **E** | E   | F      | **F#** | G      | **G#** | A   | **A#** | B   | C      | **C#** | D   | **D#** |

**Bold** = black key (sharp / flat). Plain = white key (note of C major).

Anchored at the bottom-left as **E1 (MIDI 28)**, the four rows are `E1`, `A1`, `D2`,
`G2` — the open strings of a bass. Shift the whole grid by octaves to taste.

## Control row (top)

The top row is a solid black strip of control keys:

| Key  | Function            |
| ---- | ------------------- |
| 1    | Sustain pedal       |
| 2    | Octave down         |
| 3    | Octave up           |
| 4    | Program change down |
| 5    | Program change up   |
| 6–12 | _(blank)_           |

## Files

| File                   | Purpose                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------- |
| `keyboard-layout.json` | The layout, in [Keyboard Layout Editor](https://keyboard-layout-editor.com) format |
| `keyboard-layout.svg`  | Rendered preview (the image at the top of this file)                               |

## Loading it

1. Open <https://keyboard-layout-editor.com>.
2. Use **Load** (or drop in) `keyboard-layout.json` to open the layout.

The file is stored as strict JSON, so it can be uploaded directly. If you paste into
the editor's _raw data_ tab instead, drop the outer `[` `]` brackets.

## Design notes

| Element                    | Keycap    | Text      |
| -------------------------- | --------- | --------- |
| White key (C major)        | `#cccccc` | `#000000` |
| Black key (sharps / flats) | `#4a4a4a` | `#fbfbfb` |

- `"a": 7` keeps each legend centred in its keycap.
- `\n` splits a legend onto two lines — handy for the control keys.
