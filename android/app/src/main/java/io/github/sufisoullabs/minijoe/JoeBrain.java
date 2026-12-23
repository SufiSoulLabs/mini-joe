package io.github.sufisoullabs.minijoe;

import java.util.Random;

/** What Joe is doing and where. Plain Java (no Android) so it can be tested off the phone. x,y are his feet, in pixels. */
final class JoeBrain {
    enum State { IDLE, WALK, GESTURE, SIT, SLEEP, HELD, FALL, FLOAT }

    interface Anims { int count(String anim); float fps(String anim); }

    private static final String[] GESTURES = {"stretch", "think", "sip", "namaste"};
    private static final String[] SEATS = {"sit", "sit", "chant", "write", "study"};

    State state = State.FALL;
    String anim = "dangle";
    int frame;
    float x, y, vx, vy;
    float squash;                 // 1 = just landed, eases to 0
    boolean stay;                 // parked by a long press: sits where he is put, no gravity
    boolean canFloat = true;
    String saying;                // set for one tick when he wants to speak; the service takes it

    private final Random rnd;
    private final Anims anims;
    private float density = 1, left, right, top, floor, halfW, height;
    private float stateLeft, animTime, blinkIn = 3, blinkFor, targetX, targetY, bob, talkFor, talkIn = 20, awakeFor;
    private float fromX, fromY, floatT, floatDur;
    private boolean floatDown;

    JoeBrain(Anims anims, Random rnd) { this.anims = anims; this.rnd = rnd; }

    /** Screen edges and his size. Safe to call again on rotation or when the size changes. */
    void bounds(float left, float top, float right, float floor, float joeWidth, float joeHeight, float density) {
        this.left = left; this.top = top; this.right = right; this.floor = floor; this.density = density;
        halfW = joeWidth / 2; height = joeHeight;
        x = clampX(x); y = clampY(y);
        targetX = clampX(targetX); targetY = clampY(targetY); fromX = clampX(fromX); fromY = clampY(fromY);
        if (!stay && y < floor && grounded()) { state = State.FALL; vy = 0; }
    }

    void appear() { x = clampX(left + (right - left) * (.25f + .5f * rnd.nextFloat())); y = clampY(top); vx = vy = 0; awakeFor = 600; go(State.FALL, 0, "dangle"); }   // just let out: up for ten minutes, whatever the hour

    private boolean grounded() { return state != State.HELD && state != State.FALL && state != State.FLOAT; }
    private float clampX(float v) { return Math.max(left + halfW, Math.min(right - halfW, v)); }
    private float clampY(float v) { return Math.max(Math.min(top + height, floor), Math.min(floor, v)); }
    private float rand(float a, float b) { return a + rnd.nextFloat() * (b - a); }
    private void go(State s, float secs, String a) { state = s; stateLeft = secs; play(a); }
    private void play(String a) { if (!a.equals(anim)) { anim = a; animTime = 0; frame = 0; } }

    /* ---- your fingers ---- */

    void grab() { awakeFor = Math.max(awakeFor, 300); vx = vy = 0; talkFor = 0; go(State.HELD, 0, "dangle"); }
    void drag(float nx, float ny) { if (state == State.HELD) { x = clampX(nx); y = clampY(ny); } }

    void release(float fvx, float fvy) {
        if (state != State.HELD) return;
        if (stay) { go(State.SIT, 1e9f, "sit"); return; }
        float max = 1600 * density;
        vx = Math.max(-max, Math.min(max, fvx)); vy = Math.max(-max, Math.min(max, fvy));
        go(State.FALL, 0, "dangle");
    }

    void tap(int hour) {
        if (state == State.HELD || state == State.FALL) return;
        if (state == State.SLEEP) { saying = Lines.asleep(rnd); awakeFor = 300; return; }
        awakeFor = 300;
        saying = Lines.tap(hour, rnd);
        if (state == State.FLOAT || stay) return;            // answers without getting up
        String[] a = {"wave", "namaste", "laugh"};
        go(State.GESTURE, 2.4f, a[rnd.nextInt(a.length)]);
    }

    void toggleStay() {
        stay = !stay; vx = vy = 0;
        saying = stay ? "Thik hai, yahin baith jaata hoon." : "Chalo, phir ghoomte hain.";
        if (stay) go(State.SIT, 1e9f, "sit");
        else if (y < floor) go(State.FALL, 0, "dangle");
        else go(State.IDLE, 1.5f, "idle");
    }

    /** He keeps his mouth moving while a bubble is up. */
    void talking(float secs) { talkFor = secs; }

    /* ---- time ---- */

    static boolean night(int hour) { return hour < 6; }

    /** How soon the next tick is worth drawing, in milliseconds: smooth when he moves, lazy when he is still. */
    int nextTick() {
        switch (state) {
            case WALK: case FALL: case HELD: case FLOAT: return 16;
            case SLEEP: return 700;
            default:
                if (squash > 0) return 16;
                if (talkFor > 0) return 110;
                float f = anims.fps(anim);
                return anims.count(anim) > 1 && f > 1 && !anim.equals("idle") && !anim.equals("sit") ? Math.round(1000 / f) : 120;
        }
    }

    /** Lives through dt in small steps, so he moves at the same pace on a slow phone. A long pause counts as one second. */
    void tick(float dt, int hour) {
        dt = Math.min(dt, 1f);
        if (state == State.SLEEP) { step(dt, hour); return; }
        for (; dt > .05f; dt -= .05f) step(.05f, hour);
        step(dt, hour);
    }

    private void step(float dt, int hour) {
        float step = dt;
        animTime += dt; stateLeft -= dt; awakeFor -= dt; talkIn -= dt;
        if (talkFor > 0) talkFor -= dt;
        if (squash > 0) squash = Math.max(0, squash - step * 5);

        switch (state) {
            case HELD: break;
            case FALL: fall(step); break;
            case FLOAT: drift(step); break;
            case WALK:
                x = clampX(x + vx * step);
                if ((vx < 0 && x <= targetX) || (vx > 0 && x >= targetX) || stateLeft < 0) { vx = 0; next(hour); }
                break;
            case SLEEP: if (!night(hour) || awakeFor > 0) go(State.GESTURE, 2.6f, "stretch"); break;
            default: if (stateLeft < 0 && !stay) next(hour);
        }
        if (talkIn < 0 && saying == null && talkFor <= 0 && grounded() && state != State.SLEEP) {
            talkIn = rand(8 * 60, 18 * 60); saying = Lines.idle(hour, rnd);
        }
        pickFrame(dt);
    }

    private void fall(float dt) {
        vy += 2600 * density * dt; x += vx * dt; y += vy * dt; vx *= (float) Math.pow(.5, dt);
        if (x <= left + halfW || x >= right - halfW) { x = clampX(x); vx = -vx * .5f; }
        y = Math.max(y, Math.min(top + height, floor));
        if (y >= floor) {
            y = floor;
            if (vy > 900 * density) { vy = -vy * .28f; squash = 1; }
            else { vy = vx = 0; squash = 1; go(State.IDLE, rand(1.2f, 2.5f), "idle"); }
        }
    }

    /** Lotus pose, off the ground: rises, hovers across the screen, and comes down gently. */
    private void drift(float dt) {
        floatT += dt; bob += dt;
        float k = Math.min(1, floatT / floatDur), e = k * k * (3 - 2 * k);
        x = clampX(fromX + (targetX - fromX) * e);
        y = clampY(fromY + (targetY - fromY) * e + (floatDown && k > .8f ? 0 : (float) Math.sin(bob * 1.6f) * 4 * density * Math.min(1, floatT)));
        if (k < 1 || floatT < floatDur + (floatDown ? 0 : 6)) return;
        if (floatDown) { y = floor; go(State.SIT, rand(4, 8), "chant"); }
        else if (rnd.nextFloat() < .45f) floatTo(rand(left + halfW, right - halfW), rand(top + height, top + (floor - top) * .7f), false);
        else floatTo(rand(left + halfW, right - halfW), floor, true);
    }

    private void floatTo(float tx, float ty, boolean down) {
        fromX = x; fromY = y; targetX = clampX(tx); targetY = clampY(ty); floatDown = down; floatT = 0;
        floatDur = Math.max(4, (float) Math.hypot(targetX - x, targetY - y) / (55 * density));
        go(State.FLOAT, 0, "chant");
    }

    void startFloat() { bob = 0; floatTo(rand(left + halfW, right - halfW), rand(top + height, top + (floor - top) * .6f), false); }

    void walkTo(float tx) {
        targetX = clampX(tx); vx = Math.signum(targetX - x) * 46 * density;
        if (vx == 0) { go(State.IDLE, 1, "idle"); return; }
        go(State.WALK, Math.abs(targetX - x) / (46 * density) + 1, vx < 0 ? "walkl" : "walkr");
    }

    private void next(int hour) {
        if (night(hour) && awakeFor <= 0) {
            float corner = x < (left + right) / 2 ? left + halfW : right - halfW;
            if (Math.abs(x - corner) > 4 * density) walkTo(corner); else go(State.SLEEP, 1e9f, "sit");
            return;
        }
        if (state != State.IDLE) { go(State.IDLE, rand(.8f, 3), "idle"); return; }
        float r = rnd.nextFloat();
        if (r < .68f) walkTo(rand(left + halfW, right - halfW));
        else if (r < .80f) { String g = GESTURES[rnd.nextInt(GESTURES.length)]; go(State.GESTURE, g.equals("sip") ? 8.8f : 3, g); }
        else if (r < .91f || !canFloat) go(State.SIT, rand(8, 20), SEATS[rnd.nextInt(SEATS.length)]);
        else startFloat();
    }

    private void pickFrame(float dt) {
        blinkIn -= dt; if (blinkFor > 0) blinkFor -= dt;
        if (blinkIn < 0) { blinkIn = rand(2, 5); blinkFor = .14f; }
        if (state == State.SLEEP) { play("sit"); frame = 1; return; }
        if (state == State.IDLE) {
            if (talkFor > 0) { play("talk"); frame = (int) (animTime * anims.fps("talk")) % anims.count("talk"); return; }
            play("idle");
            float look = animTime % 7;
            frame = blinkFor > 0 ? 1 : look > 2.5f && look < 3.8f ? 2 : look > 4.6f && look < 5.8f ? 3 : 0;
            return;
        }
        if (anim.equals("sit")) { frame = blinkFor > 0 ? 1 : 0; return; }
        frame = (int) (animTime * anims.fps(anim)) % anims.count(anim);
    }
}
