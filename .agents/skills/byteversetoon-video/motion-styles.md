# Nine motion styles and the series plan

Styles 1 to 6 were agreed with the user on 2026-12-22 and first used in full in the approved Bangla noise cancelling video. The user kept those six and added 7 to 9 on 2026-12-23. This file is the source of truth for which style leads where. Working examples: `templates/motion-styles/` (see its README for commands).

## The plan: all nine in long videos, three or four in Shorts

Rule confirmed by the user on 2026-12-23:

- **Long videos, every series:** use all nine styles in each video. One style leads.
- **Shorts, every series:** use three or four styles in each Short, counting the lead.

| Series | Lead | How to fit the others |
|---|---|---|
| Tech Explainer | None: an equal mix of all nine | Choose by scene. 7 suits gadgets, 8 suits opening scenes |
| System Design | 2 Flow diagram, on glass cards | The others support the diagram. 9 suits the shot of the whole system. Byte robot for short reactions |
| Premium series (in planning) | 4 3D exploded view | 7 and 8 sit closest to the lead. Build in Three.js, not Blender. No mascot |
| জীবনের অদ্ভুত গল্প | 6 Camera journey | Draw every style in the series' painted look, with 8 inside the painted backgrounds. Give diagrams, 3D, 7 and 9 short moments that serve the story, so they do not break the emotion |
| Shorts (every series) | 1 Kinetic text | Add two or three others. 7 and 8 suit Shorts well. Read "Shorts" below |

A style that does not suit the series can be brief (3 hand-drawn in System Design, for example), but in a long video it still appears. The user chose the nine styles, the leads and the counts; the last column is a recommendation, so adjust it when a brief needs it. If a premium brief does ask for a realistic Blender GPU render, keep it short: about an hour for 5 seconds on the user's PC.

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
| 7 | X-ray scan | `7-8-9-classy-tech.html` | A light line sweeps across an object and the shell turns to glass, showing the parts in place |
| 8 | Layered depth | `7-8-9-classy-tech.html` | Openings and places: sky, city, room, desk and foreground move at different speeds |
| 9 | Isometric city | `7-8-9-classy-tech.html` | The whole system in one view: phone, servers and database as a small town |

7 shows parts where they sit; 4 pulls them apart. They work well one after the other. `classy-system-design.html`, `classy-premium.html` and `classy-short.html` show the styles combined for one series each.

## Classy finish (all series)

Recommended with the 2026-12-23 samples. In জীবনের অদ্ভুত গল্প apply it inside the painted look.

- One hero per scene.
- Two main colours plus one highlight.
- Glass cards and labels with thin bright edges.
- Full but calm backgrounds.
- Smooth movement that eases to a stop.
- Few, large words on screen.
- One kind of transition per video, usually a camera push.
- No neon or glitch looks.

## Mixing them

- Mark the style of every scene in the script and storyboard before animating (`motionStyle` in `shotFields`).
- Give each scene the style that best explains the line being spoken. In a long video, check the storyboard for all nine and place any missing one where it explains something.
- Change style at a section change, and link the two with the video's one kind of transition (usually a camera push) and a whoosh.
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
