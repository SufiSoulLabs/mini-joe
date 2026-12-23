package io.github.sufisoullabs.minijoe;

import static org.junit.Assert.*;
import java.util.EnumMap;
import java.util.Map;
import java.util.Random;
import org.junit.Test;

public class JoeBrainTest {
    static final JoeBrain.Anims A = new JoeBrain.Anims() {
        public int count(String a) { switch (a) { case "idle": return 5; case "walkl": case "walkr": case "sip": return 8; case "talk": case "wave": case "dangle": return 6; case "laugh": case "write": case "study": return 4; case "sit": return 2; default: return 1; } }
        public float fps(String a) { return count(a) > 2 ? 9 : 1; }
    };
    static JoeBrain joe(long seed) { JoeBrain b = new JoeBrain(A, new Random(seed)); b.bounds(0, 80, 1080, 2300, 120, 330, 3); b.appear(); return b; }
    static float run(JoeBrain b, float secs, int hour) { float t = 0; while (t < secs) { float dt = b.nextTick() / 1000f; b.tick(dt, hour); t += dt; } return t; }

    @Test public void dropsInAndLands() { JoeBrain b = joe(1); run(b, 4, 12); assertEquals(2300, b.y, .1); assertNotEquals(JoeBrain.State.FALL, b.state); }

    @Test public void neverLeavesTheScreenOrGetsStuck() {
        for (int seed = 0; seed < 40; seed++) {
            Random r = new Random(seed); JoeBrain b = joe(seed); int w = 1080, h = 2300; float t = 0, sameFor = 0; JoeBrain.State was = null;
            while (t < 6 * 3600) {
                int hour = 8 + (int) (t / 3600); float dt = b.nextTick() / 1000f; b.tick(dt, hour); t += dt; if (b.saying != null) b.saying = null;
                sameFor = b.state == was ? sameFor + dt : 0; was = b.state;
                if (!b.stay) assertTrue("stuck in " + b.state + " seed " + seed, sameFor < 400);
                assertTrue(b.x >= 59.9 && b.x <= w - 59.9); assertTrue("y " + b.y, b.y <= h + .1 && b.y >= Math.min(80 + 330, h) - .1);
                assertTrue(b.anim + b.frame, b.frame >= 0 && b.frame < A.count(b.anim));
                int e = r.nextInt(60000);
                if (e == 0) { w = 1500 + r.nextInt(900); h = 700 + r.nextInt(400); b.bounds(0, 80, w, h, 120, 330, 3); }
                else if (e == 1) { w = 1080; h = 2300; b.bounds(0, 80, w, h, 120, 330, 3); }
                else if (e < 12) { b.grab(); for (int i = 0; i < 9; i++) { b.drag(r.nextInt(4000) - 1000, r.nextInt(5000) - 1000); b.tick(.016f, hour); } b.release(r.nextInt(20000) - 10000, r.nextInt(20000) - 10000); }
                else if (e < 20) b.tap(hour);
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

    @Test public void noLevitatingWhenSwitchedOff() { JoeBrain b = joe(9); b.canFloat = false; float t = 0; while (t < 7200) { float dt = b.nextTick() / 1000f; b.tick(dt, 12); t += dt; assertNotEquals(JoeBrain.State.FLOAT, b.state); } }
}
