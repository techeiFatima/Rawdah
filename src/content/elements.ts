import type { ElementKey, Localized } from "./types";

export interface GardenElementInfo {
  key: ElementKey;
  name: Localized;
  /** The virtue this element symbolises in the garden (artistic association). */
  virtue: Localized;
  /** Short poetic note about the symbol. Explicitly not a religious claim. */
  symbolNote: Localized;
  /** Stage names, from first sprout (index 0) to fullest growth. */
  stages: [Localized, Localized, Localized, Localized, Localized];
}

const S = (en: string, ar: string, fa: string): Localized => ({ en, ar, fa });

export const ELEMENTS: Record<ElementKey, GardenElementInfo> = {
  olive: {
    key: "olive",
    name: S("Olive tree", "شجرة الزيتون", "درخت زیتون"),
    virtue: S("Patience", "الصبر", "صبر"),
    symbolNote: S(
      "Olive trees grow slowly and live for centuries — a gentle picture of patience.",
      "تنمو شجرة الزيتون ببطء وتعيش قرونًا — صورة لطيفة للصبر.",
      "درخت زیتون آرام رشد می‌کند و قرن‌ها زنده می‌ماند — تصویری لطیف از صبر.",
    ),
    stages: [
      S("Seedling", "شتلة", "نهال"),
      S("Young olive", "زيتونة صغيرة", "زیتون جوان"),
      S("Growing olive", "زيتونة نامية", "زیتون بالنده"),
      S("Mature olive", "زيتونة ناضجة", "زیتون بالغ"),
      S("Ancient olive", "زيتونة معمّرة", "زیتون کهنسال"),
    ],
  },
  sunflower: {
    key: "sunflower",
    name: S("Sunflowers", "زهور عبّاد الشمس", "گل‌های آفتابگردان"),
    virtue: S("Gratitude", "الشكر", "شکرگزاری"),
    symbolNote: S(
      "Sunflowers turn toward the light — a picture of noticing every blessing.",
      "تتجه زهور عبّاد الشمس نحو النور — صورة لملاحظة كل نعمة.",
      "آفتابگردان‌ها رو به نور می‌چرخند — تصویری از دیدن هر نعمت.",
    ),
    stages: [
      S("Sprouts", "براعم", "جوانه‌ها"),
      S("Buds", "أكمام", "غنچه‌ها"),
      S("First blooms", "أول الأزهار", "نخستین شکوفه‌ها"),
      S("A bright bed", "حوض مشرق", "باغچه‌ای روشن"),
      S("A field of light", "حقل من النور", "دشتی از نور"),
    ],
  },
  library: {
    key: "library",
    name: S("Garden library", "مكتبة الحديقة", "کتابخانهٔ باغ"),
    virtue: S("Knowledge", "العلم", "دانش"),
    symbolNote: S(
      "A quiet place to read and reflect — a picture of the search for knowledge.",
      "مكان هادئ للقراءة والتأمل — صورة لطلب العلم.",
      "جایی آرام برای خواندن و اندیشیدن — تصویری از جست‌وجوی دانش.",
    ),
    stages: [
      S("A reading stone", "حجر للقراءة", "سنگی برای خواندن"),
      S("A lectern", "حامل الكتاب", "رحل کتاب"),
      S("A reading nook", "ركن القراءة", "گوشهٔ مطالعه"),
      S("A small pavilion", "جوسق صغير", "کوشکی کوچک"),
      S("The garden library", "مكتبة الحديقة", "کتابخانهٔ باغ"),
    ],
  },
  fruit: {
    key: "fruit",
    name: S("Fruit trees", "الأشجار المثمرة", "درختان میوه"),
    virtue: S("Generosity", "الكرم", "بخشندگی"),
    symbolNote: S(
      "Fruit trees give freely to anyone who passes — a picture of generosity.",
      "تعطي الأشجار المثمرة كل من يمرّ بها — صورة للكرم.",
      "درختان میوه به هر رهگذری می‌بخشند — تصویری از بخشندگی.",
    ),
    stages: [
      S("Sapling", "غرسة", "نهال"),
      S("Blossoming", "مزهرة", "شکوفه‌دار"),
      S("First fruit", "أول الثمر", "نخستین میوه"),
      S("A small orchard", "بستان صغير", "باغی کوچک"),
      S("A generous orchard", "بستان سخيّ", "باغی پربار"),
    ],
  },
  fountain: {
    key: "fountain",
    name: S("Fountain", "النافورة", "فواره"),
    virtue: S("Mercy", "الرحمة", "رحمت"),
    symbolNote: S(
      "Water that flows out to everything around it — a picture of mercy.",
      "ماء يفيض على كل ما حوله — صورة للرحمة.",
      "آبی که به همه‌چیز پیرامونش می‌رسد — تصویری از رحمت.",
    ),
    stages: [
      S("A stone basin", "حوض حجري", "حوضچهٔ سنگی"),
      S("A tiled pool", "بركة مزخرفة", "حوض کاشی"),
      S("A flowing fountain", "نافورة جارية", "فوارهٔ روان"),
      S("A courtyard fountain", "نافورة الفناء", "فوارهٔ حیاط"),
      S("The fountain of mercy", "نافورة الرحمة", "فوارهٔ رحمت"),
    ],
  },
  jasmine: {
    key: "jasmine",
    name: S("Jasmine", "الياسمين", "یاس"),
    virtue: S("Forgiveness", "العفو", "گذشت"),
    symbolNote: S(
      "Jasmine climbs over hard walls and softens them with fragrance — a picture of forgiveness.",
      "يتسلّق الياسمين الجدران القاسية فيليّنها بعطره — صورة للعفو.",
      "یاس از دیوارهای سخت بالا می‌رود و آن‌ها را با عطرش نرم می‌کند — تصویری از گذشت.",
    ),
    stages: [
      S("A first vine", "أول غصن", "نخستین پیچک"),
      S("Climbing vine", "غصن متسلق", "پیچک بالارونده"),
      S("First flowers", "أول الزهر", "نخستین گل‌ها"),
      S("A fragrant arch", "قوس عطِر", "طاقی خوشبو"),
      S("A jasmine arbor", "عريشة الياسمين", "آلاچیق یاس"),
    ],
  },
  wildflower: {
    key: "wildflower",
    name: S("Wildflowers", "الزهور البرية", "گل‌های وحشی"),
    virtue: S("Humility", "التواضع", "فروتنی"),
    symbolNote: S(
      "Wildflowers grow low and close to the earth — a picture of humility.",
      "تنمو الزهور البرية قريبة من الأرض — صورة للتواضع.",
      "گل‌های وحشی نزدیک به خاک می‌رویند — تصویری از فروتنی.",
    ),
    stages: [
      S("A few blossoms", "زهيرات قليلة", "چند گل"),
      S("Scattered flowers", "زهور متناثرة", "گل‌های پراکنده"),
      S("A flowering meadow", "مرج مزهر", "چمنزاری پرگل"),
      S("A colourful meadow", "مرج ملوّن", "چمنزاری رنگارنگ"),
      S("A sea of wildflowers", "بحر من الزهور", "دریایی از گل‌های وحشی"),
    ],
  },
  river: {
    key: "river",
    name: S("River", "النهر", "رود"),
    virtue: S("Trust in Allah", "التوكل على الله", "توکل بر خدا"),
    symbolNote: S(
      "A river keeps flowing around every stone — a picture of trust.",
      "يواصل النهر جريانه حول كل حجر — صورة للتوكل.",
      "رود از کنار هر سنگی می‌گذرد و جاری می‌ماند — تصویری از توکل.",
    ),
    stages: [
      S("A trickle", "جدول صغير", "جوی باریک"),
      S("A stream", "جدول", "جویبار"),
      S("A clear brook", "غدير صافٍ", "نهری زلال"),
      S("A flowing river", "نهر جارٍ", "رودی روان"),
      S("A river with a waterfall", "نهر وشلّال", "رود و آبشار"),
    ],
  },
  rose: {
    key: "rose",
    name: S("Roses", "الورود", "گل‌های سرخ"),
    virtue: S("Kindness", "الإحسان", "نیکی"),
    symbolNote: S(
      "Roses are tended with care and offered to others — a picture of kindness.",
      "تُرعى الورود بعناية وتُهدى للآخرين — صورة للإحسان.",
      "گل سرخ با مراقبت پرورده و به دیگران هدیه می‌شود — تصویری از نیکی.",
    ),
    stages: [
      S("A rose cutting", "عُقلة ورد", "قلمهٔ گل سرخ"),
      S("A rose bush", "شجيرة ورد", "بوتهٔ گل سرخ"),
      S("First roses", "أول الورود", "نخستین گل‌های سرخ"),
      S("A rose bed", "حوض الورود", "باغچهٔ گل سرخ"),
      S("A rose garden", "روضة الورود", "گلستان"),
    ],
  },
  cypress: {
    key: "cypress",
    name: S("Cypress trees", "أشجار السرو", "درختان سرو"),
    virtue: S("Self-discipline", "ضبط النفس", "خویشتن‌داری"),
    symbolNote: S(
      "Cypress trees stand upright through every season — a picture of self-discipline.",
      "يقف السرو مستقيمًا في كل الفصول — صورة لضبط النفس.",
      "سرو در همهٔ فصل‌ها راست قامت می‌ماند — تصویری از خویشتن‌داری.",
    ),
    stages: [
      S("Young cypress", "سروة صغيرة", "سرو جوان"),
      S("A pair of cypresses", "سروتان", "دو سرو"),
      S("A cypress row", "صف من السرو", "ردیفی از سرو"),
      S("A cypress avenue", "ممر السرو", "خیابان سرو"),
      S("Tall cypresses", "سرو شامخ", "سروهای بلند"),
    ],
  },
};

export const ELEMENT_ORDER: ElementKey[] = [
  "olive",
  "sunflower",
  "library",
  "fruit",
  "fountain",
  "jasmine",
  "wildflower",
  "river",
  "rose",
  "cypress",
];
