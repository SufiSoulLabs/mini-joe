---
name: joe-motion
description: Use when changing or judging how Mini Joe or Super Joe moves or looks while moving - walk, turn, wave, gestures, sitting, talking, face, head turn, landing. Films each move, measures what looks wrong (arms changing length, sudden jumps, sliding feet, a hand through the face) and holds the movement rules and Joe's taste.
---

# Joe motion

Both Joes come from the drawing code in `index.html`. Super Joe's sprites are exported from it by `android/tools/export-frames.js`, so one change moves both.

## Loop

1. **Film it first.** `node .claude/skills/joe-motion/scripts/film.js --out <dir> walk turn wave` and look at the strips. Never judge movement from one still.
2. **Measure.** `node .claude/skills/joe-motion/scripts/motion-check.js [page.html] [move ...]`. It takes about a minute for every move, and exits 1 on a failure. Run it on the old page too, so the improvement is a number.
3. **Fix the cause** (rules below), film and measure again.
4. **Look large.** Draw the head at about 120 px radius at five angles. Oddities hide at normal size.
5. **Show a before-and-after** before calling it better, then run every file in `tests/` and the Android checks.

Needs Playwright with Chromium (`export NODE_PATH=$(npm root -g)` if it is installed globally).

## Rules

- **Arms turn at the joints.** Blend shoulder and elbow angles, never hand positions: blending positions shrinks the arm half way. The forearm follows the upper arm, the hand follows the forearm.
- **Feet stay put.** While he turns, both stay down; then the one behind steps off. A foot that is down does not move over the floor (`plantFeet`). Both feet are down for a moment in each step (`DOWN`). The first step is short; when he stops, one foot comes in, then the other. A foot that travels must lift.
- **Same speed, same step.** If the step length changes, `pet.phase` in `update()` and `STRIDE` in `JoeBrain.java` must change with it.
- **Opposite arm and leg** swing together.
- **Turn the whole head.** Never slide the face over a head that still faces front. `turnedX` moves hairline, beard and face together, the far side narrows, the back of the head shows.
- **Eyes, then head, then chest.** Big looks come with a blink. He looks where he walks.
- **Wind up, act, follow through.** The body leans, rises or bows with every gesture (`BEND`).
- **Words lead.** `phrasing()` finds stressed words, pauses and new thoughts. The hand lands on the stress; a gesture changes with a thought, not on a timer. A longer line starts with a breath and a glance away.
- **Hands go round the face,** not through it, except when a gesture belongs there (`FRONT`).
- **Never both sides in perfect sync** unless the gesture is symmetrical (stretch, namaste).

## Joe's taste

- 2D, the same look and the same clothes. Photoreal and 3D were tried and dropped.
- Mini Joe has no cape and does not fly; those are Super Joe's.
- The superhero landing is approved. Leave it alone unless asked.
- Good looking: strong shoulders, lean, full hair, neat beard.
- Show it here first when the look changes.

## What the check cannot see

It finds broken movement, not whether he feels like Joe. A pass is where looking starts. Limits are in units of `r`; raise one only with a film that shows why.

Ideas that helped, all MIT or Apache 2.0, no code copied: stick-motion (feet locked to the ground), keyframe-coach (auditing movement), CharAI (gestures and breath from speech).
