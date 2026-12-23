package io.github.sufisoullabs.minijoe;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.provider.Settings;

/** Brings him back after a restart or an update, if he was out. */
public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (!Intent.ACTION_BOOT_COMPLETED.equals(a) && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) return;
        SharedPreferences p = Prefs.of(c);
        if (p.getBoolean(Prefs.ON, false) && p.getBoolean(Prefs.BOOT, true) && Settings.canDrawOverlays(c))
            c.startForegroundService(new Intent(c, JoeService.class));
    }
}
