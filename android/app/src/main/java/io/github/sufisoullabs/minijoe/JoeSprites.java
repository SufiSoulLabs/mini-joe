package io.github.sufisoullabs.minijoe;

import android.content.Context;
import android.content.res.AssetManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.LruCache;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.HashMap;
import java.util.Map;

/** His animation frames, cut out of the Mini Joe page by tools/export-frames.js. Loaded when needed. */
final class JoeSprites implements JoeBrain.Anims {
    static final class Anim { String name; int count, w, h, feetX, feetY; float fps; }
    private final Map<String, Anim> anims = new HashMap<>();
    private final AssetManager assets;
    private final String dir;
    private final LruCache<String, Bitmap> cache = new LruCache<String, Bitmap>(14 * 1024 * 1024) {
        @Override protected int sizeOf(String k, Bitmap b) { return b.getByteCount(); }
    };

    JoeSprites(Context c, boolean cape) {
        dir = cape ? "super/" : "joe/";
        assets = c.getAssets();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(assets.open(dir + "index.txt")))) {
            for (String line; (line = r.readLine()) != null; ) {
                String[] p = line.trim().split(" "); if (p.length < 7) continue;
                Anim a = new Anim(); a.name = p[0]; a.count = Integer.parseInt(p[1]); a.w = Integer.parseInt(p[2]); a.h = Integer.parseInt(p[3]);
                a.feetX = Integer.parseInt(p[4]); a.feetY = Integer.parseInt(p[5]); a.fps = Float.parseFloat(p[6]); anims.put(a.name, a);
            }
        } catch (IOException e) { throw new IllegalStateException("Joe's frames are missing", e); }
    }

    Anim get(String name) { return anims.get(name); }
    @Override public int count(String a) { return anims.get(a).count; }
    @Override public float fps(String a) { return anims.get(a).fps; }

    Bitmap frame(String anim, int i) {
        String key = anim + "_" + i; Bitmap b = cache.get(key);
        if (b == null) {
            try (InputStream in = assets.open(dir + key + ".webp")) { b = BitmapFactory.decodeStream(in); }
            catch (IOException e) { throw new IllegalStateException(key, e); }
            cache.put(key, b);
        }
        return b;
    }
}
