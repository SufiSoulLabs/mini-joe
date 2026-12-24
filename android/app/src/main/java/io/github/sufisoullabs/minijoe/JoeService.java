package io.github.sufisoullabs.minijoe;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.Point;
import android.graphics.RectF;
import android.graphics.drawable.GradientDrawable;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.VelocityTracker;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.view.WindowMetrics;
import android.widget.TextView;
import java.util.Calendar;
import java.util.Random;

/** Keeps Joe on the screen, above other apps, in a see-through window exactly as big as he is. */
public class JoeService extends Service {
    static final String STOP = "stop", HIDE = "hide", SHOW = "show", REFRESH = "refresh";
    static final String FULL_JOE = "https://claude.ai/artifact/7ozcq8WP3apEyV1CEB4nCQ";
    static boolean running;
    static JoeService self;            // for the on-device test
    private static final int NOTE = 1;

    private final Handler ui = new Handler(Looper.getMainLooper());
    private WindowManager wm;
    private JoeSprites sprites, plain, caped;
    JoeBrain brain;
    JoeView view;
    private WindowManager.LayoutParams at;
    TextView bubble;
    private WindowManager.LayoutParams bubbleAt;
    private float scale = 1, density = 1;
    private int screenW, screenH, topInset;
    private long last;
    private boolean hidden, landscape;
    boolean screenOn = true;

    private final Runnable tick = this::tick;
    private final Runnable dropBubble = this::removeBubble;
    private final BroadcastReceiver screen = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            screenOn = !Intent.ACTION_SCREEN_OFF.equals(i.getAction());
            if (!screenOn) { ui.removeCallbacks(tick); removeBubble(); } else wake();
        }
    };

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public void onCreate() {
        super.onCreate();
        running = true; self = this;
        wm = (WindowManager) getSystemService(WINDOW_SERVICE);
        startInForeground();
        plain = new JoeSprites(this, false); caped = new JoeSprites(this, true); dress();
        brain = new JoeBrain(new JoeBrain.Anims() {
            @Override public int count(String a) { return sprites.count(a); }
            @Override public float fps(String a) { return sprites.fps(a); }
        }, new Random());
        brain.superJoe = sprites == caped;
        density = getResources().getDisplayMetrics().density;
        screenOn = ((PowerManager) getSystemService(POWER_SERVICE)).isInteractive();
        IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_OFF); f.addAction(Intent.ACTION_SCREEN_ON);
        registerReceiver(screen, f);
        measure();
        brain.appear();
    }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        String a = i == null ? null : i.getAction();
        startInForeground();                                   // every startForegroundService call must be answered
        if (STOP.equals(a)) { Prefs.of(this).edit().putBoolean(Prefs.ON, false).apply(); stopSelf(); return START_NOT_STICKY; }
        if (!Settings.canDrawOverlays(this)) { stopSelf(); return START_NOT_STICKY; }
        if (HIDE.equals(a)) hidden = true;
        else if (!REFRESH.equals(a)) hidden = false;
        startInForeground();
        measure();
        place();
        return START_STICKY;
    }

    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); removeBubble(); measure(); place(); }

    @Override public void onDestroy() {
        running = false; self = null;
        ui.removeCallbacksAndMessages(null);
        removeBubble(); removeJoe();
        try { unregisterReceiver(screen); } catch (IllegalArgumentException ignored) {}
        super.onDestroy();
    }

    /* ---- the window ---- */

    private void dress() { sprites = Prefs.of(this).getBoolean(Prefs.SUPER, true) ? caped : plain; }

    private void measure() {
        int bottomInset;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowMetrics m = wm.getMaximumWindowMetrics();
            Insets in = m.getWindowInsets().getInsetsIgnoringVisibility(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            screenW = m.getBounds().width(); screenH = m.getBounds().height(); topInset = in.top; bottomInset = in.bottom;
        } else {
            Point p = new Point(); wm.getDefaultDisplay().getRealSize(p); screenW = p.x; screenH = p.y;
            topInset = dimen("status_bar_height"); bottomInset = dimen("navigation_bar_height");
        }
        SharedPreferences prefs = Prefs.of(this);
        landscape = screenW > screenH && !prefs.getBoolean(Prefs.SIDEWAYS, false) && getResources().getConfiguration().smallestScreenWidthDp < 600;
        JoeSprites.Anim idle = sprites.get("idle");
        scale = prefs.getInt(Prefs.SIZE, Prefs.DEFAULT_DP) * density / idle.h;
        brain.canFloat = prefs.getBoolean(Prefs.FLOAT, true);
        brain.bounds(0, topInset, screenW, screenH - bottomInset, sprites.get("sit").w * scale, idle.h * scale, density);
        boolean cape = prefs.getBoolean(Prefs.SUPER, true);
        if (cape) { dress(); brain.costume(true); } else { brain.costume(false); dress(); }     // never ask the plain set for a flying frame
    }

    private int dimen(String name) { int id = getResources().getIdentifier(name, "dimen", "android"); return id == 0 ? 0 : getResources().getDimensionPixelSize(id); }

    private WindowManager.LayoutParams params(int w, int h) {
        WindowManager.LayoutParams p = new WindowManager.LayoutParams(w, h, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT);
        p.gravity = Gravity.TOP | Gravity.LEFT;
        if (Build.VERSION.SDK_INT >= 28) p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        if (Build.VERSION.SDK_INT >= 30) p.setFitInsetsTypes(0);
        return p;
    }

    /** Puts him up or takes him down, depending on hidden / landscape. */
    private void place() {
        if (hidden || landscape) { ui.removeCallbacks(tick); removeBubble(); removeJoe(); return; }
        if (view == null) {
            view = new JoeView(this); at = params(1, 1); fit();
            try { wm.addView(view, at); } catch (RuntimeException e) { view = null; stopSelf(); return; }   // permission withdrawn
        }
        wake();
    }

    private void wake() { if (view == null || !screenOn) return; last = SystemClock.uptimeMillis(); ui.removeCallbacks(tick); ui.post(tick); }
    private void removeJoe() { if (view != null) { try { wm.removeViewImmediate(view); } catch (IllegalArgumentException ignored) {} view = null; } }

    private boolean fit() {
        JoeSprites.Anim a = sprites.get(brain.shown);
        float s = scale * brain.grow; int w, h, x, y;
        if (brain.shown.equals("fly")) {                         // a square around his middle, with room to turn
            w = h = Math.round(a.h * s * 1.06f); x = Math.round(brain.x - w / 2f); y = Math.round(brain.y - sprites.get("idle").h * s / 2 - h / 2f);
        } else { w = Math.round(a.w * s); h = Math.round(a.h * s); x = Math.round(brain.x - a.feetX * s + brain.shakeX()); y = Math.round(brain.y - a.feetY * s + brain.shakeY()); }
        if (w == at.width && h == at.height && x == at.x && y == at.y) return false;
        at.width = w; at.height = h; at.x = x; at.y = y; return true;
    }

    private void tick() {
        if (view == null || !screenOn) return;
        long now = SystemClock.uptimeMillis();
        brain.tick((now - last) / 1000f, Calendar.getInstance().get(Calendar.HOUR_OF_DAY)); last = now;
        if (brain.saying != null) { String s = brain.saying; brain.saying = null; if (asked || Prefs.of(this).getBoolean(Prefs.TALK, true)) speak(s); asked = false; }
        refresh();
        ui.removeCallbacks(tick); ui.postDelayed(tick, brain.nextTick());
    }

    private void refresh() {
        if (view == null) return;
        if (fit()) { try { wm.updateViewLayout(view, at); } catch (IllegalArgumentException e) { return; } if (bubble != null) placeBubble(); }
        view.show(brain.shown, brain.shownFrame, brain.squash, brain.tilt, brain.alpha);
    }

    /* ---- what he says ---- */

    private boolean asked;       // you tapped him, so he answers even when chatter is switched off

    private void speak(String s) {
        removeBubble();
        bubble = new TextView(this);
        bubble.setText(s); bubble.setTextColor(0xFF2A2420); bubble.setTextSize(14); bubble.setMaxWidth(Math.round(220 * density));
        int px = Math.round(12 * density), py = Math.round(8 * density); bubble.setPadding(px, py, px, py);
        GradientDrawable g = new GradientDrawable(); g.setColor(0xFFFFFDF8); g.setCornerRadius(16 * density); g.setStroke(Math.max(1, Math.round(density)), 0x33281E14); bubble.setBackground(g);
        bubble.setOnClickListener(v -> removeBubble());
        bubble.measure(View.MeasureSpec.makeMeasureSpec(Math.round(220 * density), View.MeasureSpec.AT_MOST), View.MeasureSpec.UNSPECIFIED);
        bubbleAt = params(bubble.getMeasuredWidth(), bubble.getMeasuredHeight());
        aimBubble();
        try { wm.addView(bubble, bubbleAt); } catch (RuntimeException e) { bubble = null; return; }
        float secs = 2.2f + s.length() * .05f;
        brain.talking(Math.min(secs, s.length() * .06f));
        ui.postDelayed(dropBubble, Math.round(secs * 1000));
    }

    private void aimBubble() {
        int gap = Math.round(6 * density), headY = Math.round(brain.y - (brain.shown.equals("fly") ? sprites.get("idle").feetY : Math.min(sprites.get(brain.shown).feetY, sprites.get("idle").feetY * 1.1f)) * scale * brain.grow);      // above his head, not above the lightning
        bubbleAt.x = Math.max(gap, Math.min(screenW - bubbleAt.width - gap, Math.round(brain.x) - bubbleAt.width / 2));
        bubbleAt.y = headY - gap - bubbleAt.height;
        if (bubbleAt.y < topInset) bubbleAt.y = Math.min(screenH - bubbleAt.height, Math.round(brain.y) + gap);     // no room above: below his feet
    }
    private void placeBubble() { aimBubble(); try { wm.updateViewLayout(bubble, bubbleAt); } catch (IllegalArgumentException ignored) {} }
    private void removeBubble() { ui.removeCallbacks(dropBubble); if (bubble != null) { try { wm.removeViewImmediate(bubble); } catch (IllegalArgumentException ignored) {} bubble = null; } }

    private void openFullJoe() {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(FULL_JOE)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
        catch (RuntimeException e) { speak("Browser nahi mila, big me."); }
    }

    /* ---- the notification that keeps him alive ---- */

    private PendingIntent act(String action, int code) { return PendingIntent.getService(this, code, new Intent(this, JoeService.class).setAction(action), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }

    private void startInForeground() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        NotificationChannel ch = new NotificationChannel("joe", getString(R.string.channel), NotificationManager.IMPORTANCE_MIN);
        ch.setShowBadge(false); nm.createNotificationChannel(ch);
        PendingIntent open = PendingIntent.getActivity(this, 9, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(this, "joe").setSmallIcon(R.drawable.ic_joe).setOngoing(true).setShowWhen(false).setContentIntent(open)
            .setContentTitle(getString(hidden ? R.string.note_hidden : R.string.note_out))
            .addAction(new Notification.Action.Builder(null, getString(hidden ? R.string.show : R.string.hide), act(hidden ? SHOW : HIDE, 1)).build())
            .addAction(new Notification.Action.Builder(null, getString(R.string.stop), act(STOP, 2)).build()).build();
        if (Build.VERSION.SDK_INT >= 34) startForeground(NOTE, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(NOTE, n);
    }

    /* ---- drawing and touching him ---- */

    @SuppressLint("ViewConstructor")
    final class JoeView extends View {
        private final Paint paint = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.ANTI_ALIAS_FLAG);
        private final RectF box = new RectF();
        private final int slop = ViewConfiguration.get(getContext()).getScaledTouchSlop();
        private String anim = "idle"; private int frame; private float squash, tilt, alpha = 1; private JoeSprites outfit = sprites;    // the pose and the clothes it belongs to always change together
        private float downX, downY, holdX, holdY; private boolean dragging, held; private VelocityTracker speed;
        private final Runnable longPress = () -> { held = true; asked = true; brain.toggleStay(); wake(); };
        private final Runnable singleTap = () -> { asked = true; brain.tap(Calendar.getInstance().get(Calendar.HOUR_OF_DAY)); wake(); };
        private long lastTap;

        JoeView(Context c) { super(c); setContentDescription(getString(R.string.app_name)); }

        void show(String a, int f, float sq, float ti, float al) { if (outfit == sprites && a.equals(anim) && f == frame && sq == squash && al == alpha && (ti == tilt || !a.equals("fly"))) return; outfit = sprites; anim = a; frame = f; squash = sq; tilt = ti; alpha = al; invalidate(); }

        @Override protected void onDraw(Canvas c) {
            Bitmap b = outfit.frame(anim, frame); float w = getWidth(), h = getHeight(), s = squash * .14f;
            paint.setAlpha(Math.round(255 * alpha));
            if (anim.equals("fly")) { float bh = h / 1.06f, bw = bh * b.getWidth() / b.getHeight(); c.rotate(tilt, w / 2, h / 2); box.set((w - bw) / 2, (h - bh) / 2, (w + bw) / 2, (h + bh) / 2); }
            else box.set(0, h * s, w, h);
            c.drawBitmap(b, null, box, paint);
        }

        @SuppressLint("ClickableViewAccessibility")
        @Override public boolean onTouchEvent(MotionEvent e) {
            float rx = e.getRawX(), ry = e.getRawY();
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    downX = rx; downY = ry; holdX = brain.x - rx; holdY = brain.y - ry; dragging = held = false;
                    if (speed != null) speed.recycle(); speed = VelocityTracker.obtain(); track(e, rx, ry);
                    ui.postDelayed(longPress, ViewConfiguration.getLongPressTimeout()); return true;
                case MotionEvent.ACTION_MOVE:
                    track(e, rx, ry);
                    if (!dragging && !held && Math.hypot(rx - downX, ry - downY) > slop) { dragging = true; ui.removeCallbacks(longPress); removeBubble(); brain.grab(); wake(); }
                    if (dragging) { brain.drag(rx + holdX, ry + holdY); refresh(); }
                    return true;
                case MotionEvent.ACTION_UP: case MotionEvent.ACTION_CANCEL:
                    ui.removeCallbacks(longPress); track(e, rx, ry);
                    if (dragging) { if (e.getActionMasked() == MotionEvent.ACTION_UP) brain.drag(rx + holdX, ry + holdY); speed.computeCurrentVelocity(1000); brain.release(speed.getXVelocity(), speed.getYVelocity()); wake(); }
                    else if (!held && e.getActionMasked() == MotionEvent.ACTION_UP) {
                        long now = e.getEventTime(); ui.removeCallbacks(singleTap);
                        if (now - lastTap < ViewConfiguration.getDoubleTapTimeout()) { lastTap = 0; openFullJoe(); }
                        else { lastTap = now; ui.postDelayed(singleTap, ViewConfiguration.getDoubleTapTimeout()); }
                    }
                    dragging = false; if (speed != null) { speed.recycle(); speed = null; } return true;
                default: return true;
            }
        }
        /** The window moves with him, so speed has to be measured against the screen, not the view. */
        private void track(MotionEvent e, float rx, float ry) { if (speed == null) return; MotionEvent m = MotionEvent.obtain(e); m.setLocation(rx, ry); speed.addMovement(m); m.recycle(); }
    }
}
