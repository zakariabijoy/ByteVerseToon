# Six motion styles and the series plan

Agreed with the user on 2026-12-22 and first used in full in the approved Bangla noise cancelling video. This file is the source of truth for which style leads where. Working examples: `templates/motion-styles/` (see its README for commands).

## The plan: all six everywhere, one leads

Every series may use all six styles. Each has its own lead so the series do not start to look the same.

| Series | Lead | How to use the others |
|---|---|---|
| Tech Explainer | None: an equal mix of all six | Choose by scene; every style gets a real part |
| System Design | 2 Flow diagram | The others support the diagram: a dive into one component, a quick list, a hook |
| Premium series (in planning) | 4 3D exploded view | Keep realistic GPU renders short: about an hour for 5 seconds on the user's PC. Carry the rest with the other styles |
| জীবনের অদ্ভুত গল্প | 6 Camera journey | Draw every style in the series' painted look. Diagrams and 3D only when the story needs them, so they do not break the emotion |
| Shorts (every series) | 1 Kinetic text | One or two other styles per Short, not all six. Read "Shorts" below |

The current brief can override the plan for one episode.

## The styles

| # | Style | Template page | Best for |
|---|---|---|---|
| 1 | Kinetic text | `1-kinetic-text.html` | Hooks, punch lines, endings. Words slam in, fill up or crack as they are spoken |
| 2 | Animated flow diagram | `2-flow-diagram.html` | Who sends what to whom: requests, power, data |
| 3 | Hand-drawn line art | `3-hand-drawn.html` | Simple analogies, drawn as the narration describes them |
| 4 | 3D exploded view | `4-exploded-3d.html` | What is inside a device and what each part does |
| 5 | Shape morphing | `5-shape-morph.html` | Quick lists, causes, tips: one shape becomes the next |
| 6 | Camera journey | `6-camera-journey.html` | Travelling between scales or places, linking sections, story scenes |

## Mixing them

- Mark the style of every scene in the script and storyboard before animating (`motionStyle` in `shotFields`).
- Pick the style that explains the line being spoken. Do not rotate styles for variety alone.
- Change style at a section change, and link the two with a camera move, a morph or a whoosh.
- Keep one palette, font, caption style and cast across all styles in a video.

The approved noise cancelling main video (3:09) is the worked example: kinetic text hook, hand-drawn sound waves, 3D headphone opening into a flow diagram of the chip, camera journey through a Dhaka bus, flight through the invention's history, tips as morphing shapes, kinetic text ending.

## Shorts

The user liked that main video but not the first Shorts made with it: they had empty backgrounds, single icons and no story. The second versions were approved. So "kinetic text leads" means the big words drive the pace **on top of a full scene**, never words on a plain background.

- **Full background in every shot:** a real place (bus, bedroom, plane cabin, lab), as rich as the main video. A flat colour is only for a beat of a second or two.
- **Characters:** someone reacts, talks or acts. A single icon in the middle is not a scene.
- **A small story:** a situation, something happening because of the idea, and a payoff.
- **Same world as the main video:** reuse its places, characters and 3D models, recomposed for portrait.
- Keep the words readable over the busy scene: a dark shade behind them or a thick dark outline, inside the title and caption bands of [style-guide.md](style-guide.md).

Before showing a Short, look at its contact sheet beside the main video's. If the Short looks emptier, fix it first.
