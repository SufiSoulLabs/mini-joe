# Floating Joe

Mini Joe on your Android screen, over whatever app you are using. Just him: no room, no background.
He walks along the bottom edge, sits, writes, sips lassi, levitates cross-legged across the screen,
and sleeps in a corner after midnight. Android 8 or newer. iPhones do not allow apps to do this.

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
node tools/export-frames.js && python3 tools/pack-frames.py   # after changing Joe in ../index.html
gradle testDebugUnitTest                                       # his behaviour, over 240 simulated hours
gradle assembleRelease -PjoeKeystore=key.jks -PjoeStorePass=…  # key alias: joe
```

On a phone or emulator, install the debug and androidTest APKs, allow "Display over other apps", then
`adb shell am instrument -w io.github.sufisoullabs.minijoe.test/io.github.sufisoullabs.minijoe.OnDevice`.

The signing key is not in this repo. An APK signed with a different key will not install over an older
one: uninstall the old one first.
