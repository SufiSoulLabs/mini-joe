package io.github.sufisoullabs.minijoe;

import java.util.Random;

/** What Joe is doing and where. Plain Java (no Android) so it can be tested off the phone. x,y are his feet, in pixels. */
final class JoeBrain {
    enum State { IDLE, WALK, GESTURE, SIT, SLEEP, HELD, FALL, FLOAT, CROUCH, FLY, HOVER, DROP, LAND, DASH, LEAP, CLING, LOOP }

    interface Anims { int count(String anim); float fps(String anim); }

    private static final String[] GESTURES = {"stretch", "think", "sip", "namaste"};
    private static final float STRIDE = .328f;                 // two steps, as a share of his height; the drawing decides this
    private static final String[] SEATS = {"sit", "sit", "chant", "write", "study"};

    State state = State.FALL;
    String anim = "dangle";
    int frame;
    String shown = anim; int shownFrame;     // what to draw: the pose itself, or an in-between on the way into it or out of it
    private String via; private boolean leaving; private int talkEnd = -1; private float talkAt;
    float x, y, vx, vy;
    float squash;                 // 1 = just landed, eases to 0
    boolean stay;                 // parked by a long press: sits where he is put, no gravity
    boolean canFloat = true;
    boolean superJoe;             // cape on: he flies and has powers
    float grow = 1, alpha = 1;    // giant, tiny, vanishing
    float tilt;                   // degrees, while flying: 0 = straight up
    String saying;                // set for one tick when he wants to speak; the service takes it

    private final Random rnd;
    private final Anims anims;
    private float density = 1, left, right, top, floor, halfW, height;
    private float stateLeft, animTime, blinkIn = 3, blinkFor, targetX, targetY, bob, talkFor, talkIn = 20, awakeFor;
    private float fromX, fromY, floatT, floatDur;
    private boolean floatDown;
    private float growTo = 1, growFor, vanish;
    int sweeps;
    private boolean whirling;     // crosses the screen as a whirlwind instead of running
    private String plan;          // what he does when he gets up there: null = just hangs in the air
    private float loopR, loopX, loopY, loopDir;
    int lastPower = -1;
    private float shake;          // 1 = the ground has just been hit, eases to 0
    private float gait;           // how far he has walked, so his feet keep pace with the ground
    private float pacing = 1;     // his steps, a touch longer or shorter, so that he arrives with his feet together

    JoeBrain(Anims anims, Random rnd) { this.anims = anims; this.rnd = rnd; }

    /** Screen edges and his size. Safe to call again on rotation or when the size changes. */
    void bounds(float left, float top, float right, float floor, float joeWidth, float joeHeight, float density) {
        this.left = left; this.top = top; this.right = right; this.floor = floor; this.density = density;
        halfW = joeWidth / 2; height = joeHeight;
        x = clampX(x); y = clampY(y);
        if (state == State.CLING || state == State.LEAP) levitate(3, "hover");      // the edge he was holding has moved
        targetX = clampX(targetX); targetY = clampY(targetY); fromX = clampX(fromX); fromY = clampY(fromY);
        if (!stay && y < floor && grounded()) { state = State.FALL; vy = 0; }
    }

    /** Cape on or off, at once. */
    void costume(boolean on) {
        if (superJoe == on) return;
        superJoe = on; via = null; growTo = 1; growFor = 0; grow = alpha = 1; vanish = 0;
        if (state == State.HELD) return;
        if (stay) { go(State.SIT, 1e9f, "sit"); return; }
        if (on) startFly(); else if (y < floor) go(State.FALL, 0, "dangle"); else go(State.IDLE, 1, "idle");
    }

    void appear() { x = clampX(left + (right - left) * (.25f + .5f * rnd.nextFloat())); y = clampY(top); vx = vy = 0; awakeFor = 600; go(superJoe ? State.DROP : State.FALL, 0, superJoe ? "drop" : "dangle"); }   // just let out: up for ten minutes, whatever the hour

    private boolean grounded() { return state != State.HELD && state != State.FALL && state != State.FLOAT && state != State.FLY && state != State.HOVER && state != State.DROP && state != State.LEAP && state != State.CLING && state != State.LOOP; }
    private float clampX(float v) { float w = halfW * Math.max(1, grow); return Math.max(left + w, Math.min(right - w, v)); }
    private float clampY(float v) { return Math.max(Math.min(top + height * grow, floor), Math.min(floor, v)); }
    private float rand(float a, float b) { return a + rnd.nextFloat() * (b - a); }
    private void go(State s, float secs, String a) { state = s; stateLeft = secs; play(a); }
    private void play(String a) {
        if (a.equals(anim)) return;
        if (!a.equals("talk")) {
            boolean standing = anim.equals("idle") || anim.equals("talk"); String in = between(a), out = between(anim);
            via = standing ? in : a.equals("idle") ? out : null; leaving = !standing;
            if (a.equals("orbit")) { via = "toorbit"; leaving = false; } else if (anim.equals("orbit") && a.equals("hover")) { via = "toorbit"; leaving = true; }
        }
        anim = a; animTime = 0; frame = 0;
    }

    private String between(String a) {
        switch (a) {
            case "sit": case "write": case "study": case "chant": case "shield": return "tosit";
            case "stretch": case "think": case "sip": case "namaste": return "to" + a;
            case "hero": case "bolt": return superJoe ? "tohero" : null;
            case "whirl": return "towhirl";
            default: return null;
        }
    }

    private void showing() {
        shown = anim; shownFrame = frame; if (via == null) return;
        int n = anims.count(via), i = (int) (animTime * anims.fps(via)); if (i >= n) { via = null; if (anim.equals("orbit")) { animTime = 0; frame = 0; shownFrame = 0; } return; }
        shown = via; shownFrame = leaving ? n - 1 - i : i;
    }

    /* ---- your fingers ---- */

    void grab() { awakeFor = Math.max(awakeFor, 300); vx = vy = 0; talkFor = 0; calm(); go(State.HELD, 0, "dangle"); }
    void drag(float nx, float ny) { if (state == State.HELD) { x = clampX(nx); y = clampY(ny); } }

    void release(float fvx, float fvy) {
        if (state != State.HELD) return;
        if (stay) { go(State.SIT, 1e9f, "sit"); return; }
        float max = 1600 * density;
        vx = Math.max(-max, Math.min(max, fvx)); vy = Math.max(-max, Math.min(max, fvy));
        if (superJoe) {                                        // nobody drops Super Joe: throw him and he glides, let go and he hangs in the air
            float gx = vx, gy = vy; levitate(rand(4, 8), "hover"); vx = gx; vy = gy;
            return;
        }
        go(State.FALL, 0, "dangle");
    }

    void tap(int hour) {
        if (state == State.HELD || state == State.FALL || state == State.DROP) return;
        if (state == State.SLEEP) { saying = Lines.asleep(rnd); awakeFor = 300; return; }
        awakeFor = 300;
        saying = superJoe && rnd.nextInt(3) > 0 ? Lines.superTap(rnd) : Lines.tap(hour, rnd);
        if (state == State.FLY || state == State.CROUCH || state == State.LAND || state == State.LEAP || state == State.LOOP) return;
        if (state == State.CLING) { stateLeft = Math.max(stateLeft, 2); return; }
        if (state == State.HOVER) { stateLeft = Math.max(stateLeft, 3); return; }
        if (state == State.FLOAT || stay) return;            // answers without getting up
        if (superJoe && rnd.nextInt(3) > 0) { power(); return; }
        String[] a = {"wave", "namaste", "laugh"};
        go(State.GESTURE, 2.4f, a[rnd.nextInt(a.length)]);
    }

    void toggleStay() {
        stay = !stay; vx = vy = 0; calm();
        saying = stay ? "Thik hai, yahin baith jaata hoon." : "Chalo, phir ghoomte hain.";
        if (stay) go(State.SIT, 1e9f, "sit");
        else if (superJoe) startFly();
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
            case WALK: case FALL: case HELD: case FLOAT: case FLY: case HOVER: case DROP: case DASH: case LEAP: case CLING: case LOOP: return 16;
            case CROUCH: case LAND: return squash > 0 || shake > 0 ? 16 : 30;
            case SLEEP: return 700;
            default:
                if (squash > 0 || vanish > 0 || grow != growTo) return 16;
                if (via != null) return 25;
                if (blinkFor > 0 && (anim.equals("idle") || anim.equals("sit"))) return 45;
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
        if (shake > 0) shake = Math.max(0, shake - step * 2.6f);

        switch (state) {
            case HELD: break;
            case FALL: fall(step); break;
            case FLOAT: drift(step); break;
            case CROUCH: if (stateLeft < 0) launch(); break;
            case FLY: rise(step); break;
            case HOVER: hang(step); break;
            case DROP: drop(step); break;
            case LAND: if (stateLeft < 0) { if (anim.equals("rise")) { squash = .5f; go(State.GESTURE, 2, "hero"); } else go(State.LAND, .4f, "rise"); } break;
            case LEAP: leap(step); break;
            case CLING: cling(step); break;
            case LOOP: loop(step); break;
            case WALK: case DASH:
                float x0 = x, ease = state == State.DASH ? 1 : Math.min(1, .3f + .7f * Math.min(animTime / .35f, Math.abs(targetX - x) / (height * .12f)));     // sets off gently, slows before he stops
                x = clampX(x + vx * ease * step); gait += Math.abs(x - x0) * pacing;
                if ((vx < 0 && x <= targetX) || (vx > 0 && x >= targetX) || stateLeft < 0) { vx = 0; if (state == State.DASH && --sweeps > 0) dash(); else { whirling = false; next(hour); } }
                break;
            case SLEEP: if (!night(hour) || awakeFor > 0) go(State.GESTURE, 2.6f, "stretch"); break;
            default: if (stateLeft < 0 && !stay) next(hour);
        }
        powers(step);
        if (talkIn < 0 && saying == null && talkFor <= 0 && grounded() && state != State.SLEEP) {
            talkIn = rand(8 * 60, 18 * 60); saying = Lines.idle(hour, rnd);
        }
        pickFrame(dt); showing();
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

    /* ---- Super Joe ---- */

    /** How far the hit has thrown him, in pixels: the screen seems to shake with him. */
    float shakeX() { return shake * shake * 5 * density * (float) Math.sin(shake * 41); }
    float shakeY() { return shake * shake * 8 * density * (float) Math.sin(shake * 57); }

    private void calm() { whirling = false; plan = null; growTo = 1; growFor = 0; grow = alpha = 1; vanish = 0; tilt = 0; }

    /** Room for the whole landing, fist and all. */
    private float inland(float v) { float l = left + halfW * 2.05f, r = right - Math.max(halfW * 2.05f, height * .72f); return r <= l ? clampX((l + r) / 2) : Math.max(l, Math.min(r, v)); }      // his fist and the broken ground reach further to the right

    /** Gathers himself on one knee, then goes. From mid-air he just goes. */
    void startFly() {
        vx = vy = 0;
        if (y >= floor) go(State.CROUCH, .5f, "rise"); else launch();
    }

    /** Straight up into the sky, a little to one side. */
    private void launch() {
        float sky = top + height, room = Math.max(0, floor - sky);
        targetY = clampY(sky + room * rand(.02f, .3f)); if (y - targetY < room * .15f) targetY = clampY(sky);
        targetX = inland(x + rand(-.3f, .3f) * (right - left)); fromX = x; fromY = y; floatT = 0; tilt = 0;
        if ("loop".equals(plan)) {                               // comes up on one side of the circle he is about to fly
            loopR = Math.min(height * .95f, Math.min(room * .38f, (right - left) / 2 - height * .62f));
            if (loopR < height * .3f) plan = null;
            else { float mid = (left + right) / 2; loopDir = x < mid ? -1 : 1; loopX = mid; loopY = sky + loopR + room * .08f; targetX = mid + loopDir * loopR; targetY = clampY(loopY); }
        }
        floatDur = Math.max(.7f, (y - targetY) / (560 * density));
        go(State.FLY, 0, "fly");
    }

    private void rise(float dt) {
        floatT += dt; float k = Math.min(1, floatT / floatDur), e = 1 - (1 - k) * (1 - k) * (1 - k);     // bursts off the ground, eases into the sky
        x = clampX(fromX + (targetX - fromX) * k); y = clampY(fromY + (targetY - fromY) * e);
        float lean = Math.max(-16, Math.min(16, (targetX - fromX) / (density * 9))) * (1 - k); tilt += (lean - tilt) * Math.min(1, dt * 10);
        if (k < 1) return;
        String todo = plan; plan = null;
        if ("loop".equals(todo)) { floatT = 0; go(State.LOOP, 0, "fly"); }
        else if ("orbit".equals(todo)) levitate(anims.count("toorbit") / anims.fps("toorbit") + 2 * anims.count("orbit") / anims.fps("orbit"), "orbit");
        else levitate(rand(8, 18), rnd.nextFloat() < .35f ? "chant" : "hover");
    }

    /** All the way round, head first, and then straight down into the landing. */
    private void loop(float dt) {
        floatT += dt; float turn = (float) Math.PI * 2, w = Math.max(3.2f, 620 * density / loopR), r = .3f, all = turn / w + r, t = Math.min(all, floatT);      // gathers speed, then slows
        float a = w * (t < r ? t * t / (2 * r) : t > all - r ? all - r - (all - t) * (all - t) / (2 * r) : t - r / 2);
        x = clampX(loopX + loopDir * loopR * (float) Math.cos(a)); y = clampY(loopY - loopR * (float) Math.sin(a)); tilt = -loopDir * (float) Math.toDegrees(a);
        if (t >= all) { tilt = 0; levitate(.7f, "hover"); }
    }

    /** Hangs in the air, drifting: standing tall with the cape moving, or cross-legged. */
    private void levitate(float secs, String pose) { go(State.HOVER, secs, pose); bob = 0; fromX = x; fromY = y; targetX = inland(x + rand(-.4f, .4f) * (right - left)); floatT = 0; floatDur = secs; }

    private void hang(float dt) {
        bob += dt; floatT += dt;
        if (Math.abs(vx) + Math.abs(vy) > 12 * density) {        // thrown: glides on and slows down
            boolean hit = Math.abs(vx) > 500 * density && ((vx < 0 && x <= left + halfW + 1) || (vx > 0 && x >= right - halfW - 1));
            if (hit && y < floor - height * .5f) { grabEdge(); return; }                                        // thrown at the edge: he catches it
            float drag = (float) Math.pow(.06, dt); vx *= drag; vy *= drag; x = clampX(x + vx * dt); y = clampY(y + vy * dt); fromX = x; fromY = y; targetX = inland(x); floatT = 0; floatDur = Math.max(1, stateLeft); bob = 0;
        } else {
            float k = Math.min(1, floatT / floatDur), e = k * k * (3 - 2 * k);
            x = clampX(fromX + (targetX - fromX) * e); y = clampY(fromY + (float) Math.sin(bob * 1.5f) * 7 * density);
        }
        if (stateLeft < 0) { vx = vy = 0; if (anim.equals("orbit")) levitate(1.2f, "hover"); else go(State.DROP, 0, "drop"); }      // puts his things away first
    }

    /** Feet first, faster and faster, cape above him, and then the ground. */
    private void drop(float dt) {
        vy = Math.min(1500 * density, vy + 2400 * density * dt); y += vy * dt;
        if (y >= floor) { y = floor; vy = 0; shake = 1; go(State.LAND, 2.05f, "land"); }
        else y = clampY(y);
    }

    /** One of his tricks. */
    void power() { int n; do n = rnd.nextInt(POWERS); while (n == lastPower); power(n); }      // never the same one twice in a row

    static final int POWERS = 15;
    void power(int n) {
        lastPower = n; calm();                                  // one trick at a time
        switch (n) {
            case 9: go(State.GESTURE, once("bolt"), "bolt"); break;
            case 10: if (right - x > height * 1.45f) { go(State.GESTURE, once("beamr"), "beamr"); break; }        // towards the side with room for it
                if (x - left > height * 1.45f) { go(State.GESTURE, once("beaml"), "beaml"); break; }
                go(State.GESTURE, once("bolt"), "bolt"); break;
            case 11: if (roomFor(.9f)) go(State.GESTURE, once("shield"), "shield"); else go(State.GESTURE, once("bolt"), "bolt"); break;
            case 12: whirling = true; sweeps = 3; dash(); break;
            case 13: plan = "orbit"; startFly(); break;
            case 14: plan = "loop"; startFly(); break;
            case 0: growTo = 1.9f; growFor = 5; go(State.GESTURE, 6, "hero"); break;
            case 1: growTo = .45f; growFor = 7; sweeps = 5; dash(); break;
            case 2: vanish = 1; go(State.GESTURE, 2, "hero"); break;
            case 3: go(State.GESTURE, 2.6f, "power"); break;
            case 4: sweeps = 3; dash(); break;
            case 5: if (roomFor(1.05f)) { go(State.GESTURE, 4.6f, "three"); break; }          // too near the edge for three: draw instead
            case 6: if (roomFor(.9f)) { go(State.GESTURE, 3.05f, "diya"); break; }
            case 7: leapToEdge(); break;
            default: startFly();
        }
    }
    private void dash() { targetX = x < (left + right) / 2 ? right - halfW : left + halfW; vx = Math.signum(targetX - x) * 520 * density; go(State.DASH, 3, whirling ? "whirl" : vx < 0 ? "dashl" : "dashr"); }
    private float once(String a) { return anims.count(a) / anims.fps(a); }
    private static boolean playsOnce(String a) { return a.equals("diya") || a.equals("bolt") || a.equals("beaml") || a.equals("beamr") || a.equals("shield"); }

    private boolean roomFor(float heights) { return x - left > height * heights * .7f && right - x > height * heights * .7f; }

    /** Runs at the edge of the screen, jumps, and catches it. */
    private void leapToEdge() {
        float edge = x < (left + right) / 2 ? left + halfW : right - halfW, room = floor - top - height;
        if (room < height * .6f) { startFly(); return; }          // no wall worth climbing on a screen this low
        fromX = x; fromY = y; targetX = edge; targetY = clampY(floor - Math.min(room, Math.max(height * .8f, room * rand(.35f, .7f))));
        floatT = 0; floatDur = Math.max(.5f, (float) Math.hypot(targetX - x, targetY - y) / (900 * density)); vx = 0; go(State.LEAP, 0, edge < x ? "dashl" : "dashr");
    }
    private void leap(float dt) {
        floatT += dt; float k = Math.min(1, floatT / floatDur);
        x = clampX(fromX + (targetX - fromX) * k); y = clampY(fromY + (targetY - fromY) * (1 - (1 - k) * (1 - k)));
        if (k >= 1) grabEdge();
    }
    private void grabEdge() { vx = vy = 0; squash = .6f; boolean l = x < (left + right) / 2; x = l ? left + halfW : right - halfW; go(State.CLING, rand(3.5f, 6), l ? "clingl" : "clingr"); }

    /** Holds on, sliding down a little, then pushes off into the air. */
    private void cling(float dt) {
        y = Math.min(floor, y + 13 * density * dt);
        if (stateLeft >= 0 && y < floor - height * .15f) return;
        float push = (x < (left + right) / 2 ? 1 : -1) * 620 * density; levitate(rand(3, 6), "hover"); vx = push; vy = -260 * density;
    }

    private void powers(float dt) {
        if (growFor > 0) { growFor -= dt; if (growFor <= 0) growTo = 1; }
        if (grow != growTo) { grow += (growTo - grow) * Math.min(1, dt * 7); if (Math.abs(growTo - grow) < .01f) grow = growTo; x = clampX(x); y = clampY(y); }
        if (vanish > 0) {                                       // fades out here, fades in somewhere else
            float was = vanish; vanish = Math.max(0, vanish - dt * 1.6f);
            if (was > .5f && vanish <= .5f) x = clampX(x < (left + right) / 2 ? rand((left + right) / 2, right) : rand(left, (left + right) / 2));
            alpha = Math.min(1, Math.abs(vanish - .5f) * 2.2f);
        }
    }

    void walkTo(float tx) {
        float pace = Math.max(26 * density, height * .4f);        // a small Joe takes small steps
        targetX = clampX(tx); vx = Math.signum(targetX - x) * pace;
        if (vx == 0) { go(State.IDLE, 1, "idle"); return; }
        float cycle = height * STRIDE, far = Math.abs(targetX - x); int steps = Math.max(1, Math.round(far * 2 / cycle));
        pacing = steps * cycle / 2 / far; gait = cycle / 4;      // from feet together to feet together
        go(State.WALK, far / pace + 2.5f, vx < 0 ? "walkl" : "walkr");
    }

    private void next(int hour) {
        if (night(hour) && awakeFor <= 0) {
            float corner = x < (left + right) / 2 ? left + halfW : right - halfW;
            if (Math.abs(x - corner) > 4 * density) walkTo(corner); else go(State.SLEEP, 1e9f, "sit");
            return;
        }
        if (state != State.IDLE) { go(State.IDLE, rand(.8f, 3), "idle"); return; }
        float r = rnd.nextFloat();
        if (superJoe) {
            if (r < .34f) { startFly(); return; }
            if (r < .62f) { power(); return; }
            if (r < .67f) { go(State.GESTURE, 4, "hero"); return; }
            r = (r - .67f) / .33f;
        }
        if (r < .68f) walkTo(rand(left + halfW, right - halfW));
        else if (r < .80f) { String g = GESTURES[rnd.nextInt(GESTURES.length)]; go(State.GESTURE, g.equals("sip") ? 8.8f : 3, g); }
        else if (r < .91f || !canFloat) go(State.SIT, rand(8, 20), SEATS[rnd.nextInt(SEATS.length)]);
        else if (superJoe) startFly(); else startFloat();
    }

    private void pickFrame(float dt) {
        blinkIn -= dt; if (blinkFor > 0) blinkFor -= dt;
        if (blinkIn < 0) { blinkIn = rnd.nextFloat() < .16f ? .35f : rand(2, 5.5f); blinkFor = .19f; }
        if (state == State.CROUCH) { frame = Math.max(0, anims.count("rise") - 1 - (int) (animTime * 28)); return; }      // the way he gets up, backwards
        if (state == State.LAND) { frame = Math.min(anims.count(anim) - 1, (int) (animTime * anims.fps(anim))); return; }
        if (state == State.WALK) { int n = anims.count(anim); frame = (int) (gait / (height * STRIDE) * n) % n; return; }
        if (playsOnce(anim)) { frame = Math.min(anims.count(anim) - 1, (int) (animTime * anims.fps(anim))); return; }
        if (anim.equals("three")) {                                 // steps out, stands there, steps back in
            int n = anims.count("three"), f = (int) (animTime * anims.fps("three")), back = (int) (stateLeft * anims.fps("three"));
            frame = f < 6 ? f : back < 6 ? Math.max(0, back) : 6 + (f - 6) % (n - 6); return;
        }
        if (state == State.SLEEP) { play("sit"); frame = 1; return; }
        if (state == State.IDLE) {
            if (talkFor > 0 || anim.equals("talk")) {                 // hand up (5 frames), talking (loops), hand down (5 frames)
                if (talkFor > 0 && talkEnd >= 0) { talkEnd = -1; animTime = 0; }
                play("talk"); float fps = anims.fps("talk"); int n = anims.count("talk"), f = (int) (animTime * fps);
                if (talkFor > 0) { frame = f < 5 ? f : 5 + (f - 5) % (n - 10); return; }
                if (talkEnd < 0) { talkEnd = frame < 5 ? n - 1 - frame : n - 5; talkAt = animTime; }
                f = talkEnd + (int) ((animTime - talkAt) * fps); if (f < n) { frame = f; return; }
            }
            play("idle");
            float look = animTime % 7;
            frame = blinkFor > .09f ? 1 : blinkFor > 0 ? 7 : look > 2.5f && look < 3.8f ? look < 2.62f || look > 3.68f ? 5 : 2 : look > 4.6f && look < 5.8f ? look < 4.72f || look > 5.68f ? 6 : 3 : 0;     // his head turns by way of halfway
            return;
        }
        if (anim.equals("sit")) { frame = blinkFor > .09f ? 1 : blinkFor > 0 ? 2 : 0; return; }   // shuts fast, opens slower
        frame = (int) (animTime * anims.fps(anim)) % anims.count(anim);
    }
}
