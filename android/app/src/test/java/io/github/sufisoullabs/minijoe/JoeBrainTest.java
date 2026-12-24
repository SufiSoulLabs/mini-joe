package io.github.sufisoullabs.minijoe;

import static org.junit.Assert.*;
import java.util.EnumMap;
import java.util.Map;
import java.util.Random;
import org.junit.Test;

public class JoeBrainTest {
    static final JoeBrain.Anims A = new JoeBrain.Anims() {
        public int count(String a) { switch (a) { case "idle": return 8; case "tosit": return 7; case "tostretch": case "tothink": case "tosip": case "tonamaste": case "tohero": return 5; case "walkl": case "walkr": case "hover": case "hero": case "power": return 16; case "sip": case "rise": case "clingl": case "clingr": return 8; case "dashl": case "dashr": case "fly": return 12; case "talk": return 24; case "wave": case "dangle": return 6; case "laugh": case "write": case "study": return 4; case "drop": return 10; case "land": case "shield": case "orbit": return 36; case "bolt": case "beaml": case "beamr": return 30; case "whirl": return 8; case "towhirl": return 5; case "toorbit": return 7; case "diya": return 28; case "three": return 14; case "sit": return 3; case "chant": case "namaste": case "stretch": case "think": return 1; default: throw new AssertionError("no such animation: " + a); } }
        public float fps(String a) { return a.equals("land") ? 18 : a.equals("bolt") || a.startsWith("beam") || a.equals("toorbit") ? 14 : a.equals("shield") ? 11 : a.equals("orbit") ? 13 : a.contains("whirl") ? 20 : a.equals("rise") ? 20 : count(a) > 2 ? 9 : 1; }
    };
    static JoeBrain joe(long seed) { JoeBrain b = new JoeBrain(A, new Random(seed)); b.bounds(0, 80, 1080, 2300, 120, 330, 3); b.appear(); return b; }
    static float run(JoeBrain b, float secs, int hour) { float t = 0; while (t < secs) { float dt = b.nextTick() / 1000f; b.tick(dt, hour); t += dt; } return t; }

    @Test public void dropsInAndLands() { JoeBrain b = joe(1); run(b, 4, 12); assertEquals(2300, b.y, .1); assertNotEquals(JoeBrain.State.FALL, b.state); }

    @Test public void neverLeavesTheScreenOrGetsStuck() {
        for (int seed = 0; seed < 60; seed++) {
            Random r = new Random(seed); JoeBrain b = joe(seed); b.superJoe = seed % 3 != 0; int w = 1080, h = 2300; float t = 0, sameFor = 0; JoeBrain.State was = null;
            while (t < 6 * 3600) {
                int hour = 8 + (int) (t / 3600); float dt = b.nextTick() / 1000f; b.tick(dt, hour); t += dt; if (b.saying != null) b.saying = null;
                if (!b.superJoe) assertFalse(b.anim, b.anim.equals("fly") || b.anim.equals("hover") || b.anim.equals("hero") || b.anim.equals("power") || b.anim.equals("land") || b.anim.equals("drop") || b.anim.equals("diya") || b.anim.equals("three") || b.anim.startsWith("cling") || b.anim.startsWith("dash") || b.anim.startsWith("beam") || b.anim.equals("bolt") || b.anim.equals("shield") || b.anim.equals("whirl") || b.anim.equals("orbit"));
                assertTrue(b.grow > .4 && b.grow < 1.95 && b.alpha >= 0 && b.alpha <= 1);
                sameFor = b.state == was ? sameFor + dt : 0; was = b.state;
                if (!b.stay) assertTrue("stuck in " + b.state + " seed " + seed, sameFor < 400);
                assertTrue(b.x >= 59.9 && b.x <= w - 59.9); assertTrue("y " + b.y, b.y <= h + .1 && b.y >= Math.min(80 + 330 * b.grow, h) - .1);
                assertTrue(b.anim + b.frame, b.frame >= 0 && b.frame < A.count(b.anim));
                assertTrue(b.shown + b.shownFrame, b.shownFrame >= 0 && b.shownFrame < A.count(b.shown));
                int e = r.nextInt(60000);
                if (e == 0) { w = 1500 + r.nextInt(900); h = 700 + r.nextInt(400); b.bounds(0, 80, w, h, 120, 330, 3); }
                else if (e == 1) { w = 1080; h = 2300; b.bounds(0, 80, w, h, 120, 330, 3); }
                else if (e < 12) { b.grab(); for (int i = 0; i < 9; i++) { b.drag(r.nextInt(4000) - 1000, r.nextInt(5000) - 1000); b.tick(.016f, hour); } b.release(r.nextInt(20000) - 10000, r.nextInt(20000) - 10000); }
                else if (e < 20) b.tap(hour);
                else if (e == 23) b.costume(!b.superJoe);
                else if (e < 22) { b.toggleStay(); if (b.stay && r.nextBoolean()) b.toggleStay(); }
            }
        }
    }

    @Test public void livesAVariedDay() {
        JoeBrain b = joe(7); Map<JoeBrain.State, Float> spent = new EnumMap<>(JoeBrain.State.class); float t = 0; int spoke = 0;
        while (t < 4 * 3600) { float dt = b.nextTick() / 1000f; b.tick(dt, 14); t += dt; spent.merge(b.state, dt, Float::sum); if (b.saying != null) { spoke++; b.saying = null; } }
        System.out.println("4 hours: " + spent + ", spoke " + spoke + " times");
        for (JoeBrain.State s : new JoeBrain.State[]{JoeBrain.State.WALK, JoeBrain.State.SIT, JoeBrain.State.FLOAT, JoeBrain.State.GESTURE}) assertTrue(s + "", spent.getOrDefault(s, 0f) > 200);
        assertTrue(spoke >= 10 && spoke <= 32);
    }

    @Test public void sleepsAtNightAndWakesInTheMorning() {
        JoeBrain b = joe(3); run(b, 60, 1); assertNotEquals("up when just let out", JoeBrain.State.SLEEP, b.state); run(b, 900, 1); assertEquals(JoeBrain.State.SLEEP, b.state); assertTrue(b.x < 65 || b.x > 1015); assertEquals(1, b.frame);
        b.tap(1); assertNotNull(b.saying); b.saying = null; run(b, 2, 1); assertNotEquals(JoeBrain.State.SLEEP, b.state);
        run(b, 700, 1); assertEquals("back to sleep", JoeBrain.State.SLEEP, b.state); run(b, 30, 7); assertNotEquals(JoeBrain.State.SLEEP, b.state);
    }

    @Test public void staysWhereHeIsPut() {
        JoeBrain b = joe(5); run(b, 5, 12); b.toggleStay(); b.grab(); b.drag(500, 900); b.release(3000, 0); run(b, 600, 12);
        assertEquals(500, b.x, .1); assertEquals(900, b.y, .1); b.toggleStay(); run(b, 5, 12); assertEquals(2300, b.y, .1);
    }

    @Test public void superJoeGoesUpLevitatesAndLands() {
        JoeBrain b = joe(4); b.costume(true); JoeBrain.State was = null; int flights = 0, landings = 0; float t = 0, x = 0, big = 0, small = 9, faint = 1; Map<JoeBrain.State, Float> spent = new EnumMap<>(JoeBrain.State.class);
        while (t < 3600) {
            float dt = b.nextTick() / 1000f, y0 = b.y; b.tick(dt, 14); t += dt; b.saying = null; spent.merge(b.state, dt, Float::sum);
            if (b.state == JoeBrain.State.FLY) { assertTrue("only ever upwards", b.y <= y0 + .01); assertTrue("upright", Math.abs(b.tilt) <= 16.1); }
            if (b.state == JoeBrain.State.DROP && was == JoeBrain.State.DROP) { assertTrue("only ever down", b.y >= y0); assertEquals("straight down", x, b.x, .01); }
            if (b.state == JoeBrain.State.HOVER && was == JoeBrain.State.FLY) { flights++; assertTrue("up in the sky: " + b.y, b.y < 1100); }
            if (b.state == JoeBrain.State.LAND && was != JoeBrain.State.LAND) { landings++; assertEquals(JoeBrain.State.DROP, was); assertEquals(2300, b.y, .1); assertTrue("whole landing on screen: " + b.x, b.x >= 122 && b.x <= 1080 - 330 * .7f); }
            was = b.state; x = b.x; big = Math.max(big, b.grow); small = Math.min(small, b.grow); faint = Math.min(faint, b.alpha);
        }
        System.out.println("super hour: " + flights + " flights, " + landings + " landings, " + spent); assertTrue(flights > 25 && landings >= flights - 1); assertTrue(big > 1.8 && small < .5 && faint < .1);
    }
    @Test public void superJoeHangsInTheAirWhenLetGoAndGlidesWhenThrown() {
        JoeBrain b = joe(4); b.costume(true); run(b, 6, 12); b.grab(); b.drag(500, 1200); b.release(0, 0); assertEquals(JoeBrain.State.HOVER, b.state); run(b, 1, 12); assertEquals(1200, b.y, 40);
        b.grab(); b.drag(500, 1200); b.release(4000, 0); run(b, .6f, 12); assertTrue(b.x > 700); run(b, 14, 12); assertEquals("and comes down", 2300, b.y, .1); run(b, 1, 12); b.grab(); b.drag(5000, 900); b.release(9000, 0); while (b.state != JoeBrain.State.LAND) b.tick(.016f, 12); assertTrue("thrown at the edge, lands inside: " + b.x, b.x <= 960);
    }

    @Test public void everyPowerTurnsUpAndNoneRunsOffTheScreen() {
        JoeBrain b = joe(11); b.costume(true); Map<String, Integer> seen = new java.util.TreeMap<>(); String was = ""; float t = 0, held = 0; int lastDiya = 0;
        while (t < 5 * 3600) {
            float dt = b.nextTick() / 1000f; b.tick(dt, 14); t += dt; b.saying = null; if (!b.anim.equals(was)) seen.merge(b.anim, 1, Integer::sum); was = b.anim;
            if (b.anim.equals("three")) assertTrue("three fit: " + b.x, b.x > 240 && b.x < 840);
            if (b.anim.equals("diya")) lastDiya = Math.max(lastDiya, b.frame);
            if (b.state == JoeBrain.State.CLING) { assertTrue("at the edge " + b.x, b.x < 60.1 || b.x > 1019.9); assertTrue("off the ground", b.y < 2300); held += dt; }
        }
        System.out.println("5 super hours: " + seen); assertEquals("the diya gets finished", 27, lastDiya); assertTrue(held > 30);
        for (String a : new String[]{"three", "diya", "clingl", "clingr", "rise", "power", "dashl", "dashr", "bolt", "beaml", "beamr", "shield", "whirl", "orbit"}) assertTrue(a, seen.getOrDefault(a, 0) > (a.startsWith("beam") ? 1 : 5));
    }
    static JoeBrain ready() { JoeBrain b = joe(6); b.costume(true); run(b, 6, 12); b.grab(); b.drag(540, 2300); b.release(0, 0); for (int i = 0; i < 4000 && b.state != JoeBrain.State.IDLE; i++) b.tick(.016f, 12); assertEquals(JoeBrain.State.IDLE, b.state); assertEquals(2300, b.y, .1); return b; }

    @Test public void hisNewPowersPlayRightThrough() {
        Object[][] all = {{9, "bolt"}, {10, "beam"}, {11, "shield"}};
        for (Object[] p : all) { JoeBrain b = ready(); b.x = 540; b.power((Integer) p[0]); String a = b.anim; assertTrue(a, a.startsWith((String) p[1])); int last = 0; while (b.anim.equals(a)) { assertTrue("in order", b.frame >= last); last = b.frame; b.tick(.016f, 12); } assertEquals("to the end: " + a, A.count(a) - 1, last); }
        JoeBrain b = ready(); b.x = 100; b.power(10); assertEquals("fires towards the open side", "beamr", b.anim); b = ready(); b.x = 980; b.power(10); assertEquals("beaml", b.anim);
        b = ready(); b.x = 100; b.power(12); assertEquals("whirl", b.anim); float far = 0; while (b.state == JoeBrain.State.DASH) { b.tick(.016f, 12); far = Math.max(far, b.x); } assertTrue("right across: " + far, far > 950);
        b = ready(); b.power(4); assertTrue("an ordinary dash afterwards", b.anim.startsWith("dash"));
    }

    @Test public void heLoopsTheLoopAndLands() {
        for (float from : new float[]{150, 540, 930}) { JoeBrain b = ready(); b.x = from; b.power(14); float px = b.x, py = b.y, spun = 0, was = 0, jump = 0; boolean looped = false; int i = 0;
            for (; i < 3000 && b.state != JoeBrain.State.LAND; i++) { b.tick(.016f, 12); if (b.state == JoeBrain.State.LOOP) { looped = true; spun = Math.max(spun, Math.abs(b.tilt)); } if (b.state != JoeBrain.State.DROP) jump = Math.max(jump, (float) Math.hypot(b.x - px, b.y - py)); px = b.x; py = b.y; assertTrue(b.y >= 80 + 330 - .1 && b.x >= 60 && b.x <= 1020); }
            assertTrue(looped); assertTrue("all the way round: " + spun, spun > 350); assertTrue("no jumps: " + jump, jump < 330 * .5f); assertEquals(JoeBrain.State.LAND, b.state); assertEquals(0, b.tilt, .01); }
        JoeBrain b = ready(); b.power(14); while (b.state != JoeBrain.State.LOOP) b.tick(.016f, 12); for (int i = 0; i < 30; i++) b.tick(.016f, 12); b.grab(); b.tick(.016f, 12); assertEquals("caught in mid-loop, he hangs upright", 0, b.tilt, 6);
        b = ready(); b.bounds(0, 80, 2300, 700, 120, 330, 3); b.power(14); for (int i = 0; i < 3000 && b.state != JoeBrain.State.LAND; i++) { b.tick(.016f, 12); assertTrue(b.y >= 409.9 && b.y <= 700.1); } assertEquals("sideways phone", JoeBrain.State.LAND, b.state);
    }

    @Test public void hisThingsFloatRoundHimAndGoAwayAgain() {
        JoeBrain b = ready(); b.power(13); boolean in = false, round = false, out = false; for (int i = 0; i < 3000 && b.state != JoeBrain.State.LAND; i++) { b.tick(.016f, 12); if (b.anim.equals("orbit")) { if (b.shown.equals("toorbit")) in = true; else round = true; } else if (round && b.shown.equals("toorbit")) out = true; }
        assertTrue("in " + in + " round " + round + " out " + out, in && round && out); assertEquals(JoeBrain.State.LAND, b.state);
    }

    @Test public void theGroundShakesWhenHeLandsAndThenIsStill() {
        JoeBrain b = ready(); b.power(8); while (b.state != JoeBrain.State.LAND) b.tick(.016f, 12); float most = 0; for (int i = 0; i < 20; i++) { most = Math.max(most, Math.abs(b.shakeY())); b.tick(.016f, 12); } assertTrue("" + most, most > 6 && most < 30); for (int i = 0; i < 20; i++) b.tick(.016f, 12); assertEquals(0, b.shakeY(), 0); assertEquals(0, b.shakeX(), 0);
    }

    @Test public void neverTheSamePowerTwiceRunning() { JoeBrain b = ready(); java.util.Set<Integer> all = new java.util.HashSet<>(); int last = -1; for (int i = 0; i < 600; i++) { b.power(); assertNotEquals(last, b.lastPower); last = b.lastPower; all.add(last); } assertEquals("and all of them come up", JoeBrain.POWERS, all.size()); }

    @Test public void thrownAtTheEdgeHeCatchesIt() {
        JoeBrain b = joe(4); b.costume(true); run(b, 6, 12); b.grab(); b.drag(700, 1200); b.release(9000, 0); float t = 0; while (b.state != JoeBrain.State.CLING && t < 2) { b.tick(.016f, 12); t += .016f; }
        assertEquals(JoeBrain.State.CLING, b.state); assertEquals("clingr", b.anim); boolean down = false; for (t = 0; t < 25 && !down; t += .016f) { b.tick(.016f, 12); down = b.y >= 2299.9f; } assertTrue("and gets down again", down);
    }
    @Test public void feetKeepPaceWithTheGround() {
        JoeBrain b = joe(2); run(b, 5, 12); b.x = 200; b.walkTo(900); float x0 = b.x; int f0 = -1, turns = 0; while (b.state == JoeBrain.State.WALK) { b.tick(.016f, 12); if (b.frame < f0) turns++; f0 = b.frame; }
        assertEquals("one full stride per " + 330 * .328f, 700 / (330 * .328f), turns, 1.2);
    }

    @Test public void hisWalkStartsAndEndsGentlyWithFeetTogether() {
        for (float to : new float[]{230, 333, 512, 900}) { JoeBrain b = joe(4); run(b, 5, 12); b.x = 200; b.walkTo(to); assertEquals(JoeBrain.State.WALK, b.state);
            float px = b.x, first = -1, last = 0, top = 0; int frame = 0; while (b.state == JoeBrain.State.WALK) { frame = b.frame; b.tick(.016f, 12); float d = Math.abs(b.x - px); px = b.x; if (first < 0) first = d; if (b.state == JoeBrain.State.WALK) last = d; top = Math.max(top, d); }
            assertTrue("arrives at " + to + ", not " + b.x, Math.abs(b.x - to) < 3); assertTrue("feet apart at the end: frame " + frame, frame % 8 >= 3 && frame % 8 <= 5); assertTrue("sets off with a jerk", first < top * .6f); assertTrue("stops dead", last < top * .6f || to < 250); }
    }

    @Test public void hisHandComesUpToTalkAndGoesDownAfterwards() {
        JoeBrain b = joe(5); b.canFloat = false; for (int i = 0; i < 20000 && b.state != JoeBrain.State.IDLE; i++) b.tick(.03f, 12);
        b.talking(1.2f); int last = -1, top = 0; boolean looped = false, down = false;
        for (int i = 0; i < 400 && b.state == JoeBrain.State.IDLE; i++) { b.tick(.03f, 12); if (!b.anim.equals("talk")) { if (last >= 0) break; continue; }
            if (last < 0) assertEquals("starts with his hand down", 0, b.frame); if (b.frame >= 5 && b.frame < 19) looped = true; if (b.frame >= 19) { down = true; assertTrue("goes down in order", b.frame >= last || last < 19); } last = b.frame; top = Math.max(top, b.frame); }
        assertTrue(looped); if (b.state == JoeBrain.State.IDLE) { assertTrue(down); assertEquals(23, top); assertEquals("idle", b.anim); }
    }

    @Test public void heSitsDownAndGetsUpByWayOfInBetweens() {
        JoeBrain b = joe(3); b.canFloat = false; int down = 0, up = 0, last = -1; String was = ""; float t = 0;
        while (t < 7200) { float dt = b.nextTick() / 1000f; b.tick(dt, 12); t += dt; b.saying = null;
            if (b.shown.equals("tosit")) { if (was.equals("tosit")) { if (b.shownFrame > last) down++; else if (b.shownFrame < last) up++; } last = b.shownFrame; }
            else if (was.equals("tosit") && last >= 5) assertTrue("then sits: " + b.shown, b.shown.equals("sit") || b.shown.equals("write") || b.shown.equals("study") || b.shown.equals("chant"));
            was = b.shown; }
        assertTrue("sat down " + down, down > 20); assertTrue("got up " + up, up > 20);
    }

    @Test public void noLevitatingWhenSwitchedOff() { JoeBrain b = joe(9); b.canFloat = false; float t = 0; while (t < 7200) { float dt = b.nextTick() / 1000f; b.tick(dt, 12); t += dt; assertNotEquals(JoeBrain.State.FLOAT, b.state); } }
}
