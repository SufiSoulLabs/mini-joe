package io.github.sufisoullabs.minijoe;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.view.WindowInsets;
import android.widget.Button;
import android.widget.CompoundButton;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.Switch;
import android.widget.TextView;

/** One screen: let him out, call him back, a few settings. */
public class MainActivity extends Activity {
    private SharedPreferences prefs;
    Button main;
    private TextView status;
    private boolean waitingForPermission;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        prefs = Prefs.of(this);
        waitingForPermission = b != null && b.getBoolean("waiting");
        LinearLayout col = new LinearLayout(this); col.setOrientation(LinearLayout.VERTICAL); int pad = dp(24); col.setPadding(pad, pad, pad, pad);
        ImageView face = new ImageView(this); face.setImageBitmap(new JoeSprites(this, prefs.getBoolean(Prefs.SUPER, true)).frame("wave", 1)); face.setContentDescription(getString(R.string.app_name));
        col.addView(face, new LinearLayout.LayoutParams(-1, dp(190)));
        TextView title = text(getString(R.string.app_name), 28); title.setGravity(Gravity.CENTER); col.addView(title);
        status = text("", 16); status.setGravity(Gravity.CENTER); status.setPadding(0, dp(6), 0, dp(16)); col.addView(status);
        main = new Button(this); main.setAllCaps(false); main.setTextSize(18); main.setOnClickListener(v -> press()); col.addView(main, new LinearLayout.LayoutParams(-1, dp(60)));

        TextView size = text(getString(R.string.size), 16); size.setPadding(0, dp(24), 0, dp(4)); col.addView(size);
        SeekBar bar = new SeekBar(this); bar.setContentDescription(getString(R.string.size)); bar.setMax(Prefs.MAX_DP - Prefs.MIN_DP); bar.setProgress(prefs.getInt(Prefs.SIZE, Prefs.DEFAULT_DP) - Prefs.MIN_DP);
        bar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override public void onProgressChanged(SeekBar s, int v, boolean user) { if (user) { prefs.edit().putInt(Prefs.SIZE, v + Prefs.MIN_DP).apply(); refresh(); } }
            @Override public void onStartTrackingTouch(SeekBar s) {}
            @Override public void onStopTrackingTouch(SeekBar s) {}
        });
        col.addView(bar, new LinearLayout.LayoutParams(-1, dp(48)));
        toggle(col, R.string.opt_super, Prefs.SUPER, true); toggle(col, R.string.opt_talk, Prefs.TALK, true); toggle(col, R.string.opt_float, Prefs.FLOAT, true);
        toggle(col, R.string.opt_boot, Prefs.BOOT, true); toggle(col, R.string.opt_sideways, Prefs.SIDEWAYS, false);
        TextView how = text(getString(R.string.how), 15); how.setPadding(0, dp(20), 0, 0); how.setLineSpacing(dp(4), 1); col.addView(how);

        ScrollView scroll = new ScrollView(this); scroll.addView(col); setContentView(scroll);
        if (Build.VERSION.SDK_INT >= 30) scroll.setOnApplyWindowInsetsListener((v, in) -> {
            Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()); v.setPadding(i.left, i.top, i.right, i.bottom); return WindowInsets.CONSUMED; });
        else scroll.setFitsSystemWindows(true);
    }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putBoolean("waiting", waitingForPermission); }

    @Override protected void onResume() {
        super.onResume();
        if (waitingForPermission) { waitingForPermission = false; if (Settings.canDrawOverlays(this)) letOut(); }
        update();
    }

    private void press() {
        if (JoeService.running) { prefs.edit().putBoolean(Prefs.ON, false).apply(); stopService(new Intent(this, JoeService.class)); JoeService.running = false; update(); }
        else if (!Settings.canDrawOverlays(this)) {
            waitingForPermission = true;
            startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName())));
        } else letOut();
    }

    private void letOut() {
        prefs.edit().putBoolean(Prefs.ON, true).apply();
        startForegroundService(new Intent(this, JoeService.class)); JoeService.running = true;
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);   // only so the Hide and Stop buttons can be shown
        update();
    }

    private void refresh() { if (JoeService.running) startService(new Intent(this, JoeService.class).setAction(JoeService.REFRESH)); }

    private void update() {
        boolean out = JoeService.running, allowed = Settings.canDrawOverlays(this);
        main.setText(out ? R.string.call_back : allowed ? R.string.let_out : R.string.allow);
        status.setText(out ? R.string.status_out : allowed ? R.string.status_ready : R.string.status_allow);
    }

    private void toggle(LinearLayout col, int label, String key, boolean def) {
        Switch s = new Switch(this); s.setText(label); s.setTextSize(16); s.setMinHeight(dp(52)); s.setChecked(prefs.getBoolean(key, def));
        s.setOnCheckedChangeListener((CompoundButton v, boolean on) -> { prefs.edit().putBoolean(key, on).apply(); refresh(); }); col.addView(s, new LinearLayout.LayoutParams(-1, -2));
    }
    private TextView text(String s, int sp) { TextView t = new TextView(this); t.setText(s); t.setTextSize(sp); return t; }
    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
}
