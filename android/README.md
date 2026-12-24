# Floating Joe

Mini Joe on your Android screen, over whatever app you are using. Just him: no room, no background.
He walks along the bottom edge, sits, writes, sips lassi, levitates cross-legged across the screen,
and sleeps in a corner after midnight. Android 8 or newer. iPhones do not allow apps to do this.

## Install

1. On your phone, open **[mini-joe.apk](https://github.com/SufiSoulLabs/mini-joe/raw/main/android/mini-joe.apk)** and install it.
   Android asks you to allow installing from your browser.
2. Open Mini Joe, tap **Allow Joe over other apps** and switch it on. If the switch is greyed out: App info,
   the three-dot menu, **Allow restricted settings**, then try again.
3. Go back to the app. He flies in.

On OnePlus (OxygenOS), so the system does not close him: App info, **Battery usage**, turn on **Allow
background activity** and **Allow auto launch**, and lock Mini Joe in the recent apps screen. Names can
differ a little between versions.

Some banking and payment apps object to anything drawn over them: hide him while you pay.

## Super Joe

On by default; switch it off in the app for ordinary Joe. His shawl becomes a cape, with a gold belt, gauntlets and boots, and he launches
straight up, levitates in the sky, drops back into a superhero landing, runs at super speed, turns giant or tiny, vanishes and reappears, and gathers a ball
of light. He also splits into three Joes, draws a diya of light in the air, and leaps up to catch the edge of the screen.
He calls lightning into his hand, fires a beam of light, closes a lotus shield round himself, spins into a whirlwind, floats a chai, a book, a diya
and a pen round him, and loops the loop. He never does the same power twice in a row.
Let go of him in mid-air and he hovers; throw him and he glides, and if he reaches the edge he grabs it.

![The superhero landing](landing.gif)

## Playing with him

- **Tap** him: he answers. **Double tap**: opens the full Mini Joe.
- **Drag** him: pick him up, drop him, throw him.
- **Press and hold**: he sits and stays where you put him. Again: he moves on.
- Hide him or call him back from his notification, or in the app.

His window is only as big as he is, so the rest of the screen works as usual. He rests while the
screen is off and steps aside when the phone is sideways. The app has no internet permission and
knows nothing personal: his lines out here are built in.

## Building

Needs JDK 17+, Gradle 8.14 and the Android SDK (platform 35), with `sdk.dir` in `local.properties`.

```
# after changing Joe in ../index.html
node tools/export-frames.js /tmp/joe && python3 tools/pack-frames.py /tmp/joe joe
node tools/export-frames.js /tmp/super super && python3 tools/pack-frames.py /tmp/super super
gradle testDebugUnitTest                                       # his behaviour, over 360 simulated hours
gradle assembleRelease -PjoeKeystore=key.jks -PjoeStorePass=…  # key alias: joe
```

On a phone or emulator, install the debug and androidTest APKs, allow "Display over other apps", then
`adb shell am instrument -w io.github.sufisoullabs.minijoe.test/io.github.sufisoullabs.minijoe.OnDevice`.

The signing key is not in this repo. An APK signed with a different key will not install over an older
one: uninstall the old one first.
