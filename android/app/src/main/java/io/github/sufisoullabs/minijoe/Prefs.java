package io.github.sufisoullabs.minijoe;

import android.content.Context;
import android.content.SharedPreferences;

final class Prefs {
    static final String ON = "on", SIZE = "size", TALK = "talk", FLOAT = "float", BOOT = "boot", SIDEWAYS = "sideways", SUPER = "super";
    static final int MIN_DP = 60, MAX_DP = 180, DEFAULT_DP = 110;
    private Prefs() {}
    static SharedPreferences of(Context c) { return c.getSharedPreferences("joe", Context.MODE_PRIVATE); }
}
