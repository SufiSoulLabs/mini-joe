package io.github.sufisoullabs.minijoe;

import java.util.Random;

/** Things he says out here. Nothing personal: only the full Mini Joe knows you. */
final class Lines {
    private static final String[] TAP = {
        "Namaste, big me.", "Haan bolo.", "Yahin hoon, yahin hoon.", "Arre, gudgudi hoti hai.", "Kya kar rahe ho?",
        "Phone se thoda upar bhi dekho. Aasmaan hai wahan.", "Bas, tumhare saath ghoom raha hoon.", "Ek gehri saans. Abhi.",
        "Paani piya aaj?", "Who is the one tapping? Hmm.", "Do baar tap karo, phir baithke baat karte hain.",
        "Thik hai. Jo ho gaya woh ho gaya.", "Aaj ka ichinen yaad hai?", "Chhota main, bada phone."};
    private static final String[] SUPER = {
        "Super Joe hazir hai, big me!", "Udna aasan hai. Rukna sadhana hai.", "Duniya bachani hai. Pehle chai.", "Asli power? Effort. Baaki sab cape hai.",
        "Upar se sab chhota dikhta hai. Ego bhi.", "Kisko bachana hai aaj?", "Yeh shawl nahi, cape hai.", "Ichinen se udta hoon. Petrol nahi lagta.",
        "Villain ka naam? Aalas.", "Cape dhona bhi khud padta hai.",
        "Bijli ka bill? Zero.", "Gussa aaye toh kamal bano.", "Landing pe ghutna bolta hai. Par style zaroori hai."};
    static String superTap(Random r) { return pick(SUPER, r); }
    private static final String[] IDLE = {
        "Everything is transient. Yeh app bhi.", "Scroll kam, saans zyada.", "Ek kaam. Poori tarah. Bas.", "Kandhe dheele karo, big me.",
        "Effort hi apne haath mei hai.", "Aaj kisi ko bina wajah message karo.", "Stillness within, action outwards.",
        "Sab badlega. Andar se bahar.", "Thoda paani?", "Yeh screen bhi mithya hai. *smiles*"};
    private static final String[] MORNING = {"Good morning, big me. Naya din, naya ichinen.", "Subah ho gayi. Pehle daimoku, phir duniya.", "Uthte hi phone? Chalo, main bhi uth gaya."};
    private static final String[] LATE = {"Raat ho rahi hai. Phone bhi thak gaya hoga.", "Itni raat ko? Chalo, dono so jaate hain.", "The night is assuredly ours. Par neend bhi zaroori hai."};
    private static final String[] ASLEEP = {"zzz… sab mithya hai… zzz", "mmh… paanch minute aur…", "Haan haan… utth gaya…"};

    private Lines() {}
    private static String pick(String[] a, Random r) { return a[r.nextInt(a.length)]; }
    private static String[] timely(int hour) { return hour >= 6 && hour < 10 ? MORNING : hour >= 22 || hour < 6 ? LATE : null; }

    static String tap(int hour, Random r) { String[] t = timely(hour); return t != null && r.nextInt(4) == 0 ? pick(t, r) : pick(TAP, r); }
    static String idle(int hour, Random r) { String[] t = timely(hour); return t != null && r.nextInt(2) == 0 ? pick(t, r) : pick(IDLE, r); }
    static String asleep(Random r) { return pick(ASLEEP, r); }
}
