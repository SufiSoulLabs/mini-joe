package io.github.sufisoullabs.minijoe;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.MotionEvent;
import android.view.WindowManager;
import java.io.File;
import java.io.FileOutputStream;

/** Runs on a phone or emulator and handles the real Joe: see README. No test libraries needed. */
public class OnDevice extends Instrumentation {
    interface Check { boolean ok(); }
    private final StringBuilder report = new StringBuilder(); private int failed; private Context app; private long down; private float cx, cy;

    @Override public void onCreate(Bundle b) { super.onCreate(b); start(); }
    private JoeService joe() { return JoeService.self; }
    private JoeBrain brain() { return JoeService.self.brain; }
    private void say(boolean ok, String what) { report.append(ok ? "PASS " : "FAIL ").append(what).append('\n'); if (!ok) failed++; }
    private boolean until(int secs, Check c) { boolean[] r = {false}; for (long end = SystemClock.uptimeMillis() + secs * 1000L; SystemClock.uptimeMillis() < end; SystemClock.sleep(40)) { runOnMainSync(() -> r[0] = c.ok()); if (r[0]) return true; } return false; }
    private void send(String action) { runOnMainSync(() -> app.startForegroundService(new Intent(app, JoeService.class).setAction(action))); }
    private void touch(int a, float x, float y) { runOnMainSync(() -> { long now = SystemClock.uptimeMillis(); if (a == MotionEvent.ACTION_DOWN) down = now; MotionEvent e = MotionEvent.obtain(down, now, a, x, y, 0); joe().view.dispatchTouchEvent(e); e.recycle(); }); }
    private void centre() { runOnMainSync(() -> { cx = brain().x; cy = brain().y - 60; }); }
    private void tap() { taps(1); }
    private void taps(int n) { runOnMainSync(() -> { long t = SystemClock.uptimeMillis(); for (int k = 0; k < n; k++) for (int a : new int[]{MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP}) { long at = t + k * 150L + a * 30L; MotionEvent e = MotionEvent.obtain(t + k * 150L, at, a, 9, 9, 0); joe().view.dispatchTouchEvent(e); e.recycle(); } }); }
    private void shot(String name) { try (FileOutputStream f = new FileOutputStream(new File(app.getExternalFilesDir(null), name + ".png"))) { picture().compress(Bitmap.CompressFormat.PNG, 90, f); } catch (Exception e) { report.append("(no picture: ").append(e).append(")\n"); } }
    private Bitmap picture() { Bitmap b = null; for (int i = 0; b == null && i < 4; i++) b = getUiAutomation().takeScreenshot(); return b; }
    private void shell(String c) { try { getUiAutomation().executeShellCommand(c).close(); } catch (Exception ignored) {} }

    @Override public void onStart() {
        try { run(); } catch (Throwable t) { say(false, "crashed: " + android.util.Log.getStackTraceString(t)); }
        Bundle b = new Bundle(); b.putString("report", "\n" + report + (failed == 0 ? "ALL PASSED" : failed + " FAILED")); finish(failed == 0 ? Activity.RESULT_OK : 1, b);
    }

    private void run() {
        app = getTargetContext(); Prefs.of(app).edit().clear().putBoolean(Prefs.FLOAT, false).putBoolean(Prefs.SUPER, false).commit();
        send(JoeService.SHOW); say(until(60, () -> joe() != null && joe().view != null && joe().view.getWidth() > 10), "he appears");
        say(until(60, () -> brain().state == JoeBrain.State.IDLE || brain().state == JoeBrain.State.WALK), "he lands on his feet");
        float[] floor = {0}; runOnMainSync(() -> floor[0] = brain().y);
        runOnMainSync(() -> {
            WindowManager.LayoutParams p = (WindowManager.LayoutParams) joe().view.getLayoutParams(); float d = app.getResources().getDisplayMetrics().density;
            say(p.width < 62 * d && p.height < 130 * d, "his window is only as big as he is: " + Math.round(p.width / d) + "x" + Math.round(p.height / d) + "dp");
            Bitmap b = Bitmap.createBitmap(joe().view.getWidth(), joe().view.getHeight(), Bitmap.Config.ARGB_8888); joe().view.draw(new Canvas(b));
            say(Color.alpha(b.getPixel(1, 1)) == 0 && Color.alpha(b.getPixel(b.getWidth() / 2, b.getHeight() / 2)) == 255, "nothing behind him, and he is solid");
        });
        float[] x0 = {0}; runOnMainSync(() -> x0[0] = brain().x); say(until(60, () -> Math.abs(brain().x - x0[0]) > 40), "he walks about");
        tap(); say(until(15, () -> joe().bubble != null && joe().bubble.getText().length() > 3), "a tap gets an answer"); SystemClock.sleep(700); shot("tap");
        say(until(30, () -> joe().bubble == null), "the bubble goes away");
        centre(); touch(MotionEvent.ACTION_DOWN, cx, cy); for (int i = 1; i <= 8; i++) touch(MotionEvent.ACTION_MOVE, cx, cy - i * 60); SystemClock.sleep(300);
        say(until(2, () -> brain().state == JoeBrain.State.HELD && brain().y < floor[0] - 400), "he can be picked up"); shot("held");
        touch(MotionEvent.ACTION_UP, cx, cy - 480); say(until(30, () -> brain().state != JoeBrain.State.FALL && brain().y == floor[0]), "let go, he falls and lands");
        touch(MotionEvent.ACTION_DOWN, 9, 9); say(until(10, () -> brain().stay), "press and hold: he stays"); touch(MotionEvent.ACTION_UP, 9, 9);
        centre(); float[] at = new float[2]; touch(MotionEvent.ACTION_DOWN, cx, cy); touch(MotionEvent.ACTION_MOVE, cx, cy - 90); touch(MotionEvent.ACTION_UP, cx, cy - 500);
        runOnMainSync(() -> { at[0] = brain().x; at[1] = brain().y; }); say(Math.abs(at[1] - (floor[0] - 500)) < 2, "parked exactly where the finger left him"); SystemClock.sleep(6000);
        runOnMainSync(() -> say(brain().x == at[0] && brain().y == at[1], "and he is still there later")); shot("parked");
        touch(MotionEvent.ACTION_DOWN, 9, 9); until(10, () -> !brain().stay); touch(MotionEvent.ACTION_UP, 9, 9); say(until(30, () -> brain().y == floor[0]), "hold again: he comes back down");
        IntentFilter web = new IntentFilter(Intent.ACTION_VIEW); web.addDataScheme("https"); ActivityMonitor m = addMonitor(web, null, true); taps(2);
        say(until(10, () -> m.getHits() == 1), "double tap opens the full Mini Joe"); removeMonitor(m);
        send(JoeService.HIDE); say(until(15, () -> joe().view == null), "Hide takes him off the screen"); send(JoeService.SHOW); say(until(15, () -> joe().view != null), "Show brings him back");
        shell("input keyevent 223"); say(until(60, () -> !joe().screenOn), "he notices the screen go off"); float[] off = new float[1]; runOnMainSync(() -> off[0] = brain().x + brain().y); JoeBrain.State st = brain().state; SystemClock.sleep(12000);
        runOnMainSync(() -> say(off[0] == brain().x + brain().y && brain().state == st, "he rests while the screen is off")); shell("input keyevent 224"); shell("wm dismiss-keyguard"); until(60, () -> joe().screenOn);
        x0[0] = brain().x; boolean moved = until(60, () -> Math.abs(brain().x - x0[0]) > 20); if (!moved) runOnMainSync(() -> report.append("(").append(brain().state).append(' ').append(brain().anim).append(" stay ").append(brain().stay).append(" screen ").append(joe().screenOn).append(" x ").append(x0[0]).append(" -> ").append(brain().x).append(")\n")); say(moved, "and carries on when it comes back");
        runOnMainSync(() -> { brain().canFloat = true; brain().startFloat(); }); say(until(40, () -> brain().state == JoeBrain.State.FLOAT && brain().y < floor[0] - 60), "he levitates"); shot("levitate");
        Prefs.of(app).edit().putBoolean(Prefs.SUPER, true).commit(); send(JoeService.REFRESH); say(until(30, () -> brain().superJoe && brain().anim.equals("fly")), "cape on: he launches"); shot("fly");
        say(until(30, () -> brain().state == JoeBrain.State.HOVER && brain().y < floor[0] * .6f), "he levitates high up"); shot("hover");
        say(until(60, () -> brain().state == JoeBrain.State.DROP), "he drops"); say(until(30, () -> brain().state == JoeBrain.State.LAND && brain().y == floor[0]), "superhero landing"); shot("land");
        runOnMainSync(() -> { brain().grab(); brain().drag(brain().x, floor[0] - 300); brain().release(0, 0); }); say(until(5, () -> brain().state == JoeBrain.State.HOVER), "let go, he does not fall"); until(60, () -> brain().state == JoeBrain.State.LAND);
        runOnMainSync(() -> { do brain().power(); while (!brain().anim.equals("power")); }); SystemClock.sleep(900); shot("power");
        runOnMainSync(() -> { do brain().power(); while (!brain().anim.equals("hero")); }); SystemClock.sleep(900); shot("hero");
        for (String trick : new String[]{"diya", "three", "cling"}) {
            until(90, () -> brain().state == JoeBrain.State.IDLE);
            runOnMainSync(() -> { brain().x = app.getResources().getDisplayMetrics().widthPixels / 2f; for (int i = 0; i < 900 && !(trick.equals("cling") ? brain().state == JoeBrain.State.LEAP : brain().anim.equals(trick)); i++) brain().power(); });
            boolean ok = trick.equals("cling") ? until(20, () -> brain().state == JoeBrain.State.CLING) : until(20, () -> brain().anim.equals(trick) && brain().frame >= (trick.equals("diya") ? 14 : 7));
            shot(trick); say(ok, "new power: " + trick); until(60, () -> !brain().anim.startsWith(trick));
        }
        for (Object[] p : new Object[][]{{9, "bolt", 11}, {10, "beam", 18}, {11, "shield", 18}, {12, "whirl", 0}, {13, "orbit", 8}, {14, "fly", 0}}) {
            int n = (Integer) p[0], from = (Integer) p[2]; String a = (String) p[1]; until(90, () -> brain().state == JoeBrain.State.IDLE);
            runOnMainSync(() -> { brain().x = app.getResources().getDisplayMetrics().widthPixels / 2f; brain().power(n); if (n == 12) brain().sweeps = 30; });      // long enough for a slow phone to take the picture
            boolean ok = until(30, () -> brain().anim.startsWith(a) && brain().frame >= from && (n != 14 || brain().state == JoeBrain.State.LOOP && Math.abs(brain().tilt) > 90)); if (n == 12) SystemClock.sleep(900); shot(n == 14 ? "loop" : a); say(ok, "newer power: " + (n == 14 ? "loop" : a)); if (n == 12) runOnMainSync(() -> brain().sweeps = 1);
        }
        Prefs.of(app).edit().putBoolean(Prefs.SUPER, false).commit(); send(JoeService.REFRESH); say(until(30, () -> !brain().superJoe && brain().y == floor[0]), "cape off: ordinary Joe again");
        for (int i = 0; i < 12; i++) { boolean on = i % 2 == 0; Prefs.of(app).edit().putBoolean(Prefs.SUPER, on).commit(); runOnMainSync(() -> joe().view.invalidate()); send(JoeService.REFRESH); SystemClock.sleep(i % 3 * 250); }
        say(until(30, () -> joe() != null && !brain().superJoe), "changing clothes quickly, again and again, does no harm");
        send(JoeService.STOP); say(until(20, () -> joe() == null), "Call him back: he is gone"); Prefs.of(app).edit().clear().commit();
    }
}
