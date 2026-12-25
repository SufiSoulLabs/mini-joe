# Mini Joe

A tiny, living version of Joe in a little room on your phone: a sage in a white kurta and ochre
shawl who chants, writes poems, waters his tulsi, plays fetch with his pup Hope, and talks with
you in Hinglish. It runs as a Claude artifact, and Claude gives him his replies.

Everything is one self-contained page, `index.html` (about 2,200 lines). Joe, Hope, the room and
the lights are all drawn in code: there are no images.

## Super Joe on your phone (Android)

**[Download mini-joe.apk](https://github.com/SufiSoulLabs/mini-joe/raw/main/android/mini-joe.apk)**: just Joe, no room and no
background, flying around on top of your other apps.

1. Open the link on your phone and install the file. Android asks you to allow installs from your browser.
2. Open Mini Joe, tap **Allow Joe over other apps** and switch it on.
3. Go back to the app. He flies in.

If the switch is greyed out, if you use a OnePlus, or to see what he can do: [android/README.md](android/README.md).

## What he does

- **Lives on his own.** He sleeps at his bedtime (say good night and he folds his hands and lies down), chants at dawn, studies in the day, writes at
  night and tends the diya. When you come back he tells you what he did while you were away.
- **Talks like you.** Hinglish, in your own voice, with your memories; he learns new ones as you
  chat. Quick chips ("Kaise ho?", "Kuch sunao", "Aaj ka ichinen?") for when you don't want to type.
- **Acts out what he says.** An *action* in a reply (namaste, chin on hand, sipping lassi,
  watering the tulsi, sitting by the window) is what his body does, with matching expressions.
- **Hope the pup.** Follows him around, naps on the rug, chases fireflies and plays fetch.
- **Practice.** Chant mode counts daimoku towards a daily goal and keeps a streak. Ask for today's
  ichinen and he pins it on the door as a note, then asks about it in the evening.
- **Sleepless nights.** "Neend nahi aa rahi" starts a gentle wind-down: he sits with you and a warm
  light guides eight slow breaths, then he says good night. By day, "Ek minute saans" does one minute.
- **A note each day.** A card, "Joe left you a note": a few lines written for you, kept in his notebook.
- **Your days.** An evening check-in becomes a journal, with a Sunday reflection.
- **Little rituals.** A birthday note, winter lights in December, a night lamp, rain at 4am.
- **Voice.** Talk to him by voice and hear him speak, where Claude allows it.

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole Mini Joe page, exactly as published (version 30). |
| `android/` | The floating Super Joe app and its APK. |
| `tests/` | Browser tests that check his behaviour and take screenshots. |
| `.claude/skills/joe-motion/` | A Claude skill for his movement: films it, measures it, and holds the rules. |
| `tests/fixture.json` | A clean sample save used by the tests (no chats or journal). |

## Updating him

Edit `index.html`, then republish it to the same artifact from a Claude Code session, so the link
and his saved data stay the same:
https://claude.ai/artifact/7ozcq8WP3apEyV1CEB4nCQ

Inside Claude the page uses these capabilities: `db` and `user` (his saved data), `sample`
(Claude replies), `dictation` and `tts` (voice). Opened as a plain web page it still works, with
simple built-in replies, and saves to the browser only.

## Tests

Needs Node.js and Playwright with Chromium. Each script loads `index.html` in a phone-sized
browser with a fake clock and prints what happened; screenshots go to `tests/out/`.

```
node tests/actions.js       # every action and expression, the away story, the birthday note
node tests/pup.js           # Hope's introduction, naming, and day and night scenes
node tests/fetch.js         # a full game of fetch, plus the chips
node tests/fetch-repeat.js  # ten games in a row, to catch a stuck pup
node tests/room-taps.js     # tapping the tulsi, diya and window
node tests/night.js         # lamp and lights after dark, chanting with Hope
node tests/features.js      # birthday, streaks, evening journal, Sunday reflection
node tests/diya-reach.js    # the diya reach, frame by frame
node tests/bedtime.js       # 3am returns, good night, the morning after, dozing off at bedtime
node tests/moments.js       # the breathing wind-down, today's ichinen on the door, the daily note
node tests/motion.js        # every move, measured: sliding feet, sudden jumps, arms that change length
node tests/face.js          # high-resolution renders of his face (see crophead.py)
```

## A note on privacy

`index.html` includes personal details (Joe's memories and persona, from his own notes and blog).
Anyone who can see this repository can read them.
