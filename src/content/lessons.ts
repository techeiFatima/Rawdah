/**
 * "Cultivating the Heart" — the introductory 30-day journey.
 *
 * IMPORTANT
 * - This file contains NO Quran text. Verses are referenced by surah/ayah and
 *   resolved at runtime from the verified Tanzil dataset (src/data/quran).
 * - `contextNote` and `explanation` are human-readable explanations written for
 *   this app. They are NOT the words of Allah and are marked as DRAFTS until a
 *   qualified scholar reviews them (see README → "Content review").
 * - Explanations draw only on the verse itself and its surrounding verses.
 *   No hadith, tafsir narrations, or other books are used.
 * - Practices are suggested applications, not religious obligations.
 *
 * `npm run validate` checks every reference here against the source dataset.
 */
import type { Lesson, Localized } from "./types";

const L = (en: string, ar: string, fa: string): Localized => ({ en, ar, fa });

const DRAFT = {
  status: "draft",
  note: "Explanation and practices written for Rawdah; awaiting review by a qualified scholar.",
} as const;

export const LESSONS: Lesson[] = [
  {
    id: "patience",
    day: 1,
    element: "olive",
    virtue: L("Patience", "الصبر", "صبر"),
    arabicTerm: "صَبْر",
    ref: { surah: 2, from: 153, to: 153 },
    context: { from: 152, to: 157 },
    contextNote:
      "Verse 152 calls the believers to remember Allah and be grateful. Verses 155–157 say people will be tested with fear, hunger and loss, and give good tidings to the patient — those who, when disaster strikes, say “Indeed we belong to Allah, and indeed to Him we will return.”",
    explanation: [
      "The verse addresses the believers directly and names two sources of help: patience (ṣabr) and prayer (ṣalāh). Patience is presented as something one actively seeks help through, side by side with prayer — not as passive waiting.",
      "It closes with a reassurance: “Indeed, Allah is with the patient.” Read with verses 155–157, patience is tied to real tests — fear, hunger, loss — and to turning back to Allah within them.",
    ],
    practices: [
      L(
        "Approach one difficult responsibility today calmly, without rushing or complaining.",
        "تعامل اليوم مع مسؤولية صعبة بهدوء، دون استعجال أو شكوى.",
        "امروز با یک مسئولیت دشوار با آرامش روبه‌رو شو، بی‌شتاب و بی‌گلایه.",
      ),
      L(
        "When frustration rises, pause before you respond, then answer gently.",
        "عندما يشتد ضيقك، توقّف قبل أن تردّ، ثم أجب بلطف.",
        "وقتی کلافه شدی، پیش از پاسخ دادن مکث کن و سپس با نرمی جواب بده.",
      ),
      L(
        "Seek Allah's help through prayer for something that weighs on you.",
        "استعن بالله بالصلاة على أمر يثقل عليك.",
        "برای کاری که بر دوشت سنگینی می‌کند، با نماز از خدا یاری بجو.",
      ),
    ],
    reflection: L(
      "What tested your patience today, and how did you respond?",
      "ما الذي اختبر صبرك اليوم، وكيف كانت استجابتك؟",
      "امروز چه چیزی صبرت را آزمود و چگونه واکنش نشان دادی؟",
    ),
    review: DRAFT,
  },
  {
    id: "gratitude",
    day: 2,
    element: "sunflower",
    virtue: L("Gratitude", "الشكر", "شکرگزاری"),
    arabicTerm: "شُكْر",
    ref: { surah: 14, from: 7, to: 7 },
    context: { from: 5, to: 8 },
    contextNote:
      "These verses recount Moses reminding his people of Allah's favour in saving them from Pharaoh's people. Verse 5 calls these events signs “for everyone patient and grateful”; verse 8 adds that if people disbelieve, Allah is Free of need and Praiseworthy.",
    explanation: [
      "In verse 7, Moses conveys his Lord's proclamation: gratitude is met with increase, and denial is warned against. Gratitude and denial are placed side by side as two ways of responding to Allah's favours.",
      "Because the verse comes right after Moses tells his people to remember Allah's favour (verse 6), gratitude here begins with remembering and recognising what one has been given.",
    ],
    practices: [
      L(
        "Name three specific blessings you noticed today and thank Allah for each.",
        "سمِّ ثلاث نعم محددة لاحظتها اليوم واشكر الله على كل منها.",
        "سه نعمت مشخص را که امروز دیدی نام ببر و برای هر یک خدا را شکر کن.",
      ),
      L(
        "Thank someone who helped you — and tell them specifically what they did.",
        "اشكر شخصًا ساعدك، وأخبره بما فعله تحديدًا.",
        "از کسی که کمکت کرد تشکر کن و دقیقاً بگو چه کاری برایت کرد.",
      ),
      L(
        "Remember a hardship you were brought through, and acknowledge it.",
        "تذكّر شدة نجّاك الله منها، واعترف بفضله فيها.",
        "سختی‌ای را که از آن گذر داده شدی به یاد آور و آن را قدر بدان.",
      ),
    ],
    reflection: L(
      "Which blessing did you notice today that you usually overlook?",
      "ما النعمة التي لاحظتها اليوم وعادةً ما تغفل عنها؟",
      "امروز کدام نعمت را دیدی که معمولاً از آن غافلی؟",
    ),
    review: DRAFT,
  },
  {
    id: "kindness",
    day: 3,
    element: "rose",
    virtue: L("Kindness", "الإحسان", "نیکی"),
    arabicTerm: "إِحْسَان",
    ref: { surah: 4, from: 36, to: 36 },
    context: { from: 36, to: 38 },
    contextNote:
      "The verses that follow (37–38) describe those who are stingy, who conceal what Allah has given them of His bounty, and who spend only to be seen by people.",
    explanation: [
      "The verse joins the worship of Allah alone with doing good (iḥsān) to a widening circle of people: parents, relatives, orphans, the needy, the near neighbour and the distant neighbour, the companion at one's side, the traveller, and those whom one's right hand possesses.",
      "It ends by noting that Allah does not like the self-deluding and boastful. Kindness here is concrete and directed at real people around us — including those who are easy to overlook.",
    ],
    practices: [
      L(
        "Do something good for a neighbour, near or far.",
        "قدّم معروفًا لجار، قريبًا كان أو بعيدًا.",
        "برای همسایه‌ای، دور یا نزدیک، کاری نیک انجام بده.",
      ),
      L(
        "Check on a relative you haven't spoken to recently.",
        "اطمئن على قريب لم تتحدث معه منذ مدة.",
        "حال خویشاوندی را که مدتی با او حرف نزده‌ای بپرس.",
      ),
      L(
        "Help someone in need — a stranger, a traveller, someone struggling.",
        "ساعد محتاجًا: غريبًا أو مسافرًا أو شخصًا يعاني.",
        "به نیازمندی کمک کن: غریبه‌ای، مسافری، یا کسی که در سختی است.",
      ),
    ],
    reflection: L(
      "Who, from the circle of people in this verse, did you show kindness to today?",
      "من الذين ذكرتهم هذه الآية أحسنتَ إليه اليوم؟",
      "امروز به کدام‌یک از کسانی که این آیه نام برده نیکی کردی؟",
    ),
    review: DRAFT,
  },
  {
    id: "knowledge",
    day: 4,
    element: "library",
    virtue: L("Knowledge", "العلم", "دانش"),
    arabicTerm: "عِلْم",
    ref: { surah: 20, from: 114, to: 114 },
    context: { from: 113, to: 114 },
    contextNote:
      "Verse 113 says the Quran was sent down in Arabic with its warnings set out in various ways, so that people might become mindful or that it might bring them remembrance.",
    explanation: [
      "The verse begins by exalting Allah, “the Sovereign, the Truth,” instructs not to hasten with the Quran before its revelation is completed, and teaches a short supplication: “My Lord, increase me in knowledge.”",
      "Knowledge is framed as something to ask Allah for. And in the same verse, unhurried attention to revelation sits beside the request to know more.",
    ],
    practices: [
      L(
        "Make the supplication of this verse before you study or work.",
        "ادعُ بدعاء هذه الآية قبل أن تدرس أو تعمل.",
        "پیش از درس یا کار، دعای این آیه را بخوان.",
      ),
      L(
        "Spend unhurried time with a passage of the Quran and its translation.",
        "اقضِ وقتًا دون عجلة مع مقطع من القرآن ومعانيه.",
        "زمانی بی‌شتاب را با بخشی از قرآن و ترجمه‌اش بگذران.",
      ),
      L(
        "Reread today's verse slowly and note one word you want to understand better.",
        "أعد قراءة آية اليوم ببطء، ودوّن كلمة تريد أن تفهمها أعمق.",
        "آیهٔ امروز را آهسته دوباره بخوان و واژه‌ای را که می‌خواهی بهتر بفهمی یادداشت کن.",
      ),
    ],
    reflection: L(
      "What did you learn today, and what do you want to understand more deeply?",
      "ماذا تعلمت اليوم، وما الذي تريد أن تفهمه بعمق أكبر؟",
      "امروز چه آموختی و می‌خواهی چه چیزی را عمیق‌تر بفهمی؟",
    ),
    review: DRAFT,
  },
  {
    id: "humility",
    day: 5,
    element: "wildflower",
    virtue: L("Humility", "التواضع", "فروتنی"),
    arabicTerm: "تَوَاضُع",
    ref: { surah: 31, from: 18, to: 18 },
    context: { from: 16, to: 19 },
    contextNote:
      "These verses are part of Luqman's advice to his son: that no deed, even the weight of a mustard seed, is hidden from Allah; to establish prayer, enjoin what is right, forbid what is wrong, and be patient; and — in verse 19 — to be moderate in pace and lower one's voice.",
    explanation: [
      "Luqman describes arrogance through the body: turning one's cheek away from people in contempt, and walking through the earth exultantly. The verse ends: “Allah does not like everyone self-deluded and boastful.”",
      "Humility, then, shows in how we face people and how we carry ourselves — and, in the next verse, in how loudly we speak.",
    ],
    practices: [
      L(
        "Give someone your full attention when they speak — turn toward them.",
        "امنح من يحدّثك انتباهك الكامل، والتفت إليه بوجهك.",
        "وقتی کسی با تو حرف می‌زند، تمام توجهت را به او بده و رو به او کن.",
      ),
      L(
        "Lower your voice in a moment when you would usually raise it.",
        "اخفض صوتك في موقف كنت سترفعه فيه عادةً.",
        "در لحظه‌ای که معمولاً صدایت را بلند می‌کنی، آن را پایین بیاور.",
      ),
      L(
        "Do a small task you would normally consider beneath you.",
        "قم بعمل صغير كنت تراه عادةً دون مستواك.",
        "کاری کوچک انجام بده که معمولاً آن را در شأن خودت نمی‌دانی.",
      ),
    ],
    reflection: L(
      "Was there a moment today when you felt above someone? How might you face them differently?",
      "هل شعرت اليوم أنك أعلى من أحد؟ كيف يمكن أن تقابله بشكل مختلف؟",
      "آیا امروز لحظه‌ای خود را برتر از کسی دیدی؟ چگونه می‌توانی جور دیگری با او روبه‌رو شوی؟",
    ),
    review: DRAFT,
  },
  {
    id: "forgiveness",
    day: 6,
    element: "jasmine",
    virtue: L("Forgiveness", "العفو والصفح", "گذشت"),
    arabicTerm: "عَفْو",
    ref: { surah: 24, from: 22, to: 22 },
    context: { from: 21, to: 22 },
    contextNote:
      "Verse 21 warns the believers not to follow the footsteps of Satan, and reminds them that were it not for Allah's favour and mercy, none of them would ever have been pure.",
    explanation: [
      "The verse addresses people of virtue and means who might swear to stop giving to relatives, the needy and the emigrants. It asks them instead to “pardon and overlook,” and then asks a direct question: “Would you not like that Allah should forgive you?”",
      "Forgiveness here is linked to not withdrawing kindness from those who have hurt us — and to remembering our own need for Allah's forgiveness. The verse closes: “Allah is Forgiving and Merciful.”",
    ],
    practices: [
      L(
        "Let go of a small grievance without bringing it up again.",
        "تجاوز عن إساءة صغيرة دون أن تعيد ذكرها.",
        "از رنجشی کوچک بگذر و دیگر آن را پیش نکش.",
      ),
      L(
        "Continue a kindness you were tempted to stop because someone upset you.",
        "استمر في معروف كنت تنوي قطعه لأن أحدًا أساء إليك.",
        "نیکی‌ای را که به خاطر ناراحتی از کسی می‌خواستی قطع کنی، ادامه بده.",
      ),
      L(
        "Think of someone hard to forgive, and hold the verse's question in your heart.",
        "تذكّر شخصًا يصعب عليك العفو عنه، واستحضر سؤال الآية في قلبك.",
        "کسی را که بخشیدنش سخت است به یاد آور و پرسش این آیه را در دل نگه دار.",
      ),
    ],
    reflection: L(
      "Is there someone you are holding something against? What would pardoning and overlooking look like?",
      "هل في قلبك شيء على أحد؟ كيف يبدو العفو والصفح في هذه الحالة؟",
      "آیا از کسی دلگیری؟ عفو و گذشت در این مورد چه شکلی دارد؟",
    ),
    review: DRAFT,
  },
  {
    id: "trust",
    day: 7,
    element: "river",
    virtue: L("Trust in Allah", "التوكل على الله", "توکل بر خدا"),
    arabicTerm: "تَوَكُّل",
    ref: { surah: 65, from: 3, to: 3 },
    context: { from: 2, to: 3 },
    contextNote:
      "These verses come within guidance on divorce (65:1–5) — a time of real uncertainty. Verse 2 ends: “whoever fears Allah — He will make for him a way out.”",
    explanation: [
      "Verse 3 continues: Allah will provide from where one does not expect, and “whoever relies upon Allah — then He is sufficient for him.” It adds that Allah will accomplish His purpose and has set for everything a decreed extent.",
      "In its setting, the verse speaks to people facing a difficult, uncertain situation while trying to act rightly. Reliance on Allah comes alongside doing what is right (verse 2), not in place of it.",
    ],
    practices: [
      L(
        "Do your part fully in a task that worries you, then entrust the outcome to Allah.",
        "أدِّ ما عليك كاملًا في أمر يقلقك، ثم فوّض النتيجة إلى الله.",
        "در کاری که نگرانت می‌کند سهم خودت را کامل انجام بده و نتیجه را به خدا بسپار.",
      ),
      L(
        "Name one worry to Allah in a quiet moment.",
        "اذكر لله همًّا واحدًا في لحظة هدوء.",
        "در لحظه‌ای آرام، یک نگرانی‌ات را با خدا در میان بگذار.",
      ),
      L(
        "Let go of one anxious habit today, such as over-checking or over-planning.",
        "تخلَّ اليوم عن عادة قلقة واحدة، كالإفراط في التحقق أو التخطيط.",
        "امروز یک عادت نگران‌کننده را کنار بگذار، مثل وارسی یا برنامه‌ریزی بیش از حد.",
      ),
    ],
    reflection: L(
      "What are you worried about right now, and which part of it is not in your hands?",
      "ما الذي يقلقك الآن، وأي جزء منه ليس بيدك؟",
      "اکنون نگران چه هستی و کدام بخش آن در دست تو نیست؟",
    ),
    review: DRAFT,
  },
  {
    id: "generosity",
    day: 8,
    element: "fruit",
    virtue: L("Generosity", "الإنفاق في سبيل الله", "بخشندگی"),
    arabicTerm: "إِنْفَاق",
    ref: { surah: 2, from: 261, to: 261 },
    context: { from: 261, to: 263 },
    contextNote:
      "Verses 262–263 add that those who spend and do not follow it with reminders or injury have their reward with their Lord, and that kind speech and forgiveness are better than charity followed by injury.",
    explanation: [
      "The verse gives the image of a single seed that grows seven spikes, with a hundred grains in each — a picture of how spending in the way of Allah is multiplied. It ends: “Allah multiplies [His reward] for whom He wills. And Allah is all-Encompassing and Knowing.”",
      "Read with the next two verses, generosity is not only about what we give, but how: without reminding people of it, and without hurting them.",
    ],
    practices: [
      L(
        "Give something today — money, food or time — quietly.",
        "أنفق شيئًا اليوم — مالًا أو طعامًا أو وقتًا — في هدوء.",
        "امروز چیزی ببخش — پول، غذا یا وقت — بی‌سروصدا.",
      ),
      L(
        "After giving, don't mention it to the person or to anyone else.",
        "بعد العطاء، لا تذكّر به صاحبه ولا غيره.",
        "پس از بخشیدن، آن را نه به گیرنده یادآوری کن و نه به دیگران بگو.",
      ),
      L(
        "If you can't give materially, offer kind speech (verse 263).",
        "إن لم تستطع العطاء المادي، فقدّم قولًا معروفًا (الآية ٢٦٣).",
        "اگر نمی‌توانی چیزی مادی ببخشی، سخنی نیکو هدیه کن (آیهٔ ۲۶۳).",
      ),
    ],
    reflection: L(
      "What did you give today, and how did it feel to give without being noticed?",
      "ماذا أعطيت اليوم، وكيف كان شعورك وأنت تعطي دون أن يُلاحَظ عطاؤك؟",
      "امروز چه بخشیدی و بخشیدنِ بی‌آنکه دیده شوی چه حسی داشت؟",
    ),
    review: DRAFT,
  },
  {
    id: "controlling-anger",
    day: 9,
    element: "jasmine",
    virtue: L("Controlling anger", "كظم الغيظ", "فروبردن خشم"),
    arabicTerm: "كَظْمُ الغَيْظ",
    ref: { surah: 3, from: 134, to: 134 },
    context: { from: 133, to: 136 },
    contextNote:
      "Verse 133 calls people to hasten to forgiveness from their Lord and a garden as wide as the heavens and earth, prepared for the righteous. Verses 134–135 describe the righteous, and verse 136 describes their reward.",
    explanation: [
      "Among the qualities of the righteous are those “who restrain anger and who pardon the people.” Restraint and pardon appear together: first holding anger back, then letting it go. The verse ends: “Allah loves the doers of good.”",
      "The same verse mentions spending “during ease and hardship” — these qualities are meant to hold in both good and difficult times.",
    ],
    practices: [
      L(
        "When anger rises, pause and stay quiet until it settles.",
        "عندما يثور غضبك، توقّف والزم الصمت حتى يهدأ.",
        "وقتی خشم بالا می‌گیرد، مکث کن و تا آرام شدنش سکوت کن.",
      ),
      L(
        "Pardon, in your heart, someone who irritated you today.",
        "اعفُ في قلبك عمّن أزعجك اليوم.",
        "در دلت از کسی که امروز آزارت داد بگذر.",
      ),
      L(
        "Write down what tends to trigger your anger, so you can recognise it next time.",
        "دوّن ما يثير غضبك عادةً، لتتعرف عليه في المرة القادمة.",
        "آنچه معمولاً خشمت را برمی‌انگیزد بنویس تا دفعهٔ بعد آن را بشناسی.",
      ),
    ],
    reflection: L(
      "When did you feel anger today, and what helped you hold it back?",
      "متى شعرت بالغضب اليوم، وما الذي ساعدك على كظمه؟",
      "امروز کی خشمگین شدی و چه چیزی کمکت کرد آن را فرو ببری؟",
    ),
    review: DRAFT,
  },
  {
    id: "gossip-suspicion",
    day: 10,
    element: "cypress",
    virtue: L(
      "Avoiding gossip and suspicion",
      "اجتناب الظن والغيبة",
      "دوری از بدگمانی و غیبت",
    ),
    arabicTerm: "اجْتِنَابُ الظَّنِّ وَالغِيبَة",
    ref: { surah: 49, from: 12, to: 12 },
    context: { from: 11, to: 12 },
    contextNote:
      "Verse 11 forbids ridiculing others, insulting one another, and calling each other by offensive nicknames.",
    explanation: [
      "The verse names three harms: much assumption (“some assumption is sin”), spying, and backbiting. It describes backbiting with a striking image — eating the flesh of one's dead brother, something people would detest.",
      "It ends with a reminder that Allah is Accepting of repentance and Merciful. Together with verse 11, the passage protects people's dignity both in their presence and in their absence.",
    ],
    practices: [
      L(
        "Before assuming the worst of someone, think of one good explanation.",
        "قبل أن تظن السوء بأحد، فكّر في تفسير حسن واحد.",
        "پیش از بدگمانی به کسی، یک توجیه نیک برای کارش پیدا کن.",
      ),
      L(
        "Gently redirect a conversation that turns into talking about someone absent.",
        "غيّر بلطف مسار حديث تحوّل إلى الكلام عن غائب.",
        "گفت‌وگویی را که به حرف زدن پشت سر کسی کشیده شده، با ملایمت تغییر بده.",
      ),
      L(
        "Speak about anyone absent only as you would in front of them.",
        "لا تتحدث عن غائب إلا بما تقوله في حضوره.",
        "دربارهٔ هر غایبی فقط همان را بگو که در حضورش می‌گفتی.",
      ),
    ],
    reflection: L(
      "Did you notice an assumption, or a conversation about someone absent, today? What did you do?",
      "هل لاحظت اليوم ظنًّا أو حديثًا عن غائب؟ ماذا فعلت؟",
      "امروز متوجه گمانی بد یا حرفی پشت سر کسی شدی؟ چه کردی؟",
    ),
    review: DRAFT,
  },
  {
    id: "modesty",
    day: 11,
    element: "cypress",
    virtue: L("Modesty", "العفة والحياء", "عفت و حیا"),
    arabicTerm: "عِفَّة",
    ref: { surah: 24, from: 30, to: 31 },
    context: { from: 30, to: 31 },
    contextNote:
      "These two verses address believing men first (verse 30) and then believing women (verse 31). Verse 31 ends with a call to all the believers to turn to Allah in repentance.",
    explanation: [
      "Both men and women are told to reduce some of their gaze and to guard their private parts; for the men the verse adds, “That is purer for them.” Verse 31 then gives further guidance to women about adornment and covering. Detailed rulings drawn from verse 31 are a matter for qualified scholars.",
      "The passage begins with men, includes women, and closes by inviting everyone to turn to Allah. Modesty here begins with restraint of the eyes.",
    ],
    practices: [
      L(
        "Be mindful of what you choose to look at — online and offline.",
        "انتبه لما تختار أن تنظر إليه، في الواقع وعلى الإنترنت.",
        "مراقب باش به چه نگاه می‌کنی — در فضای مجازی و بیرون از آن.",
      ),
      L(
        "Step away from content that does not help keep your heart pure.",
        "ابتعد عن محتوى لا يعينك على طهارة القلب.",
        "از محتوایی که به پاکی دلت کمک نمی‌کند فاصله بگیر.",
      ),
      L(
        "End the day by turning to Allah in repentance, as verse 31 invites.",
        "اختم يومك بالتوبة إلى الله كما تدعو الآية ٣١.",
        "روزت را با توبه به سوی خدا به پایان ببر، همان‌گونه که آیهٔ ۳۱ دعوت می‌کند.",
      ),
    ],
    reflection: L(
      "What helped you guard your gaze today, and what made it hard?",
      "ما الذي أعانك على غض بصرك اليوم، وما الذي صعّبه؟",
      "امروز چه چیزی به فروپوشیدن چشمت کمک کرد و چه چیزی آن را سخت کرد؟",
    ),
    review: DRAFT,
  },
  {
    id: "hope-repentance",
    day: 12,
    element: "fountain",
    virtue: L("Hope and repentance", "الرجاء والتوبة", "امید و توبه"),
    arabicTerm: "رَجَاء",
    ref: { surah: 39, from: 53, to: 53 },
    context: { from: 53, to: 55 },
    contextNote:
      "Verses 54–55 call people to return to their Lord and submit to Him, and to follow the best of what was revealed to them, before the punishment comes.",
    explanation: [
      "The verse addresses those “who have transgressed against themselves” and tells them not to despair of the mercy of Allah, for Allah forgives all sins; He is the Forgiving, the Merciful.",
      "The very next verse calls for a response: returning to Allah. Hope here is not complacency; it is the open door through which one turns back.",
    ],
    practices: [
      L(
        "Bring to mind something you regret and turn to Allah sincerely about it.",
        "استحضر أمرًا تندم عليه، وتُب إلى الله منه بصدق.",
        "کاری را که از آن پشیمانی به یاد آور و صادقانه به سوی خدا بازگرد.",
      ),
      L(
        "When a hopeless thought comes, answer it with the words of this verse.",
        "إذا جاءك خاطر يائس، فأجبه بكلمات هذه الآية.",
        "وقتی فکری ناامیدکننده آمد، با واژه‌های این آیه پاسخش را بده.",
      ),
      L(
        "Take one small step toward repairing something you got wrong.",
        "اخطُ خطوة صغيرة لإصلاح خطأ وقعت فيه.",
        "یک گام کوچک برای جبران اشتباهی که کرده‌ای بردار.",
      ),
    ],
    reflection: L(
      "Where in your life do you need to hear “do not despair”? What would returning look like?",
      "في أي جانب من حياتك تحتاج أن تسمع «لا تقنطوا»؟ وكيف تبدو العودة؟",
      "در کجای زندگی‌ات نیاز داری بشنوی «ناامید نشوید»؟ بازگشت چه شکلی دارد؟",
    ),
    review: DRAFT,
  },
  {
    id: "justice",
    day: 13,
    element: "cypress",
    virtue: L("Justice", "العدل", "عدالت"),
    arabicTerm: "قِسْط",
    ref: { surah: 4, from: 135, to: 135 },
    context: { from: 135, to: 135 },
    contextNote:
      "This lesson shows the verse on its own. Open the full surah to read it within Surah An-Nisa.",
    explanation: [
      "The verse calls believers to stand persistently firm in justice, as witnesses for Allah — “even if it be against yourselves or parents and relatives,” and whether the person is rich or poor. It warns against following personal inclination, and against distorting testimony or refusing to give it.",
      "Justice is tested most where we have something at stake: ourselves and the people we love.",
    ],
    practices: [
      L(
        "Admit a mistake you made, even when it is uncomfortable.",
        "اعترف بخطأ ارتكبته، حتى لو كان ذلك محرجًا.",
        "اشتباهی را که کرده‌ای بپذیر، حتی اگر ناخوشایند باشد.",
      ),
      L(
        "Be fair to someone you dislike or disagree with.",
        "كن منصفًا مع من لا تحبه أو تخالفه الرأي.",
        "با کسی که دوستش نداری یا با او هم‌نظر نیستی منصف باش.",
      ),
      L(
        "Give an honest account where bending it would benefit you or someone close.",
        "قل الحقيقة كاملة حيث يكون تحريفها في صالحك أو صالح قريب لك.",
        "جایی که پیچاندن حقیقت به سود تو یا نزدیکانت است، راست و کامل بگو.",
      ),
    ],
    reflection: L(
      "Where did fairness cost you something today?",
      "أين كلّفك الإنصاف شيئًا اليوم؟",
      "امروز انصاف کجا برایت هزینه داشت؟",
    ),
    review: DRAFT,
  },
  {
    id: "parents",
    day: 14,
    element: "fountain",
    virtue: L("Kindness to parents", "بر الوالدين", "نیکی به پدر و مادر"),
    arabicTerm: "بِرُّ الوَالِدَيْن",
    ref: { surah: 17, from: 23, to: 24 },
    context: { from: 23, to: 25 },
    contextNote:
      "Verse 25 says that your Lord is most knowing of what is within yourselves, and that He is Forgiving to those who often return to Him.",
    explanation: [
      "Right after the decree to worship none but Allah comes good treatment of parents. The verse goes into fine detail: when they reach old age, not to say even “uff” to them, not to repel them, and to speak to them a noble word.",
      "Verse 24 asks us to lower to them “the wing of humility out of mercy” and to pray: “My Lord, have mercy upon them as they brought me up [when I was] small.”",
    ],
    practices: [
      L(
        "Speak to your parents — or call them — with a noble, gentle word.",
        "كلّم والديك — أو اتصل بهما — بقول كريم لطيف.",
        "با پدر و مادرت — حضوری یا تلفنی — با سخنی بزرگوارانه و نرم صحبت کن.",
      ),
      L(
        "Do something practical that eases a burden for them.",
        "قم بعمل عملي يخفف عنهما عبئًا.",
        "کاری عملی انجام بده که باری از دوششان بردارد.",
      ),
      L(
        "Make the supplication of verse 24 for them — whether they are living or have passed away.",
        "ادعُ لهما بدعاء الآية ٢٤، أحياءً كانا أو أمواتًا.",
        "دعای آیهٔ ۲۴ را برایشان بخوان، چه در قید حیات باشند چه درگذشته باشند.",
      ),
    ],
    reflection: L(
      "How did you show mercy and humility to your parents today, or remember them?",
      "كيف أظهرت الرحمة والتواضع لوالديك اليوم، أو كيف تذكرتهما؟",
      "امروز چگونه به پدر و مادرت مهربانی و فروتنی نشان دادی یا آن‌ها را یاد کردی؟",
    ),
    review: DRAFT,
  },
  {
    id: "gentle-speech",
    day: 15,
    element: "rose",
    virtue: L("Gentle speech", "القول اللين", "سخن نرم"),
    arabicTerm: "قَوْلٌ لَيِّن",
    ref: { surah: 20, from: 44, to: 44 },
    context: { from: 42, to: 46 },
    contextNote:
      "Allah sends Moses and his brother to Pharaoh, who “has transgressed.” When they say they fear him, Allah answers: “Fear not. Indeed, I am with you both; I hear and I see.”",
    explanation: [
      "Even toward Pharaoh — described in the previous verse as one who has transgressed — Moses and his brother are told to speak with gentle speech, “that perhaps he may be reminded or fear [Allah].”",
      "If gentle speech was commanded toward Pharaoh, it invites reflection on how we speak to the people around us — especially in disagreement.",
    ],
    practices: [
      L(
        "In a disagreement, choose the gentlest words that still say what is true.",
        "في الخلاف، اختر ألين الكلمات التي تبقى صادقة.",
        "در اختلاف، نرم‌ترین واژه‌هایی را برگزین که همچنان حقیقت را می‌گویند.",
      ),
      L(
        "Soften your tone with someone you often speak to sharply.",
        "ليّن نبرتك مع من تحدّثه بحدّة عادةً.",
        "لحنت را با کسی که معمولاً تند با او حرف می‌زنی نرم کن.",
      ),
      L(
        "Reread a message before sending it, and make it kinder.",
        "أعد قراءة رسالتك قبل إرسالها، واجعلها ألطف.",
        "پیامت را پیش از فرستادن دوباره بخوان و مهربان‌ترش کن.",
      ),
    ],
    reflection: L(
      "When did you choose gentle words today, and what changed?",
      "متى اخترت كلمات لينة اليوم، وما الذي تغيّر؟",
      "امروز کی سخن نرم را برگزیدی و چه تغییری ایجاد شد؟",
    ),
    review: DRAFT,
  },
  {
    id: "honesty",
    day: 16,
    element: "cypress",
    virtue: L("Honesty", "الصدق", "راستگویی"),
    arabicTerm: "صِدْق",
    ref: { surah: 9, from: 119, to: 119 },
    context: { from: 117, to: 119 },
    contextNote:
      "Verses 117–118 describe Allah forgiving the Prophet, the Muhajireen and the Ansar, and the three who were left behind — Allah turned to them so they could repent.",
    explanation: [
      "The verse gives two commands: to fear Allah, and to be with those who are true (aṣ-ṣādiqīn). Being “with” the truthful can be read both as keeping their company and as being counted among them.",
      "In its context, it follows the account of people whose repentance Allah accepted.",
    ],
    practices: [
      L(
        "Speak truthfully today, even about small things.",
        "قل الصدق اليوم، حتى في الأمور الصغيرة.",
        "امروز راست بگو، حتی در چیزهای کوچک.",
      ),
      L(
        "Avoid exaggeration when you tell a story.",
        "تجنّب المبالغة حين تروي شيئًا.",
        "هنگام تعریف کردن ماجرا، از اغراق بپرهیز.",
      ),
      L(
        "Spend time with someone whose truthfulness you admire.",
        "اقضِ وقتًا مع شخص تُعجبك صدقيته.",
        "با کسی که راستی‌اش را می‌ستایی وقت بگذران.",
      ),
    ],
    reflection: L(
      "Was there a moment today when the truth was harder to say? What did you choose?",
      "هل مرّت بك لحظة كان قول الحق فيها أصعب؟ ماذا اخترت؟",
      "آیا امروز لحظه‌ای بود که گفتن حقیقت سخت‌تر بود؟ چه انتخابی کردی؟",
    ),
    review: DRAFT,
  },
  {
    id: "keeping-promises",
    day: 17,
    element: "cypress",
    virtue: L("Keeping promises", "الوفاء بالعهد", "وفای به عهد"),
    arabicTerm: "الوَفَاءُ بِالعَهْد",
    ref: { surah: 17, from: 34, to: 34 },
    context: { from: 34, to: 36 },
    contextNote:
      "The verses continue a series of commands: give full measure and weigh with an even balance (35), and do not pursue that of which you have no knowledge (36).",
    explanation: [
      "The verse protects the property of orphans, then commands: “fulfill [every] commitment. Indeed, the commitment is ever [that about which one will be] questioned.”",
      "Commitments are not light words. Each one is something we will be asked about.",
    ],
    practices: [
      L(
        "Keep a promise you made, however small.",
        "أوفِ بوعد قطعته، مهما كان صغيرًا.",
        "به قولی که داده‌ای وفا کن، هر قدر کوچک باشد.",
      ),
      L(
        "Be on time for something you committed to.",
        "التزم بالموعد في أمر تعهّدت به.",
        "در کاری که متعهد شده‌ای سر وقت حاضر شو.",
      ),
      L(
        "Before promising something new, consider honestly whether you can fulfill it.",
        "قبل أن تعد بشيء جديد، فكّر بصدق إن كنت قادرًا على الوفاء به.",
        "پیش از قول تازه، صادقانه بیندیش که آیا می‌توانی به آن وفا کنی.",
      ),
    ],
    reflection: L(
      "Which commitments did you keep today, and which do you need to revisit?",
      "ما العهود التي وفيت بها اليوم، وأيها تحتاج إلى مراجعة؟",
      "امروز به کدام تعهدها وفا کردی و کدام را باید دوباره بررسی کنی؟",
    ),
    review: DRAFT,
  },
  {
    id: "wastefulness",
    day: 18,
    element: "sunflower",
    virtue: L("Avoiding wastefulness", "ترك الإسراف", "پرهیز از اسراف"),
    arabicTerm: "تَرْكُ الإِسْرَاف",
    ref: { surah: 7, from: 31, to: 31 },
    context: { from: 31, to: 32 },
    contextNote:
      "Verse 32 asks who has forbidden the adornment of Allah which He has produced for His servants, and the good things of provision.",
    explanation: [
      "Addressing all the children of Adam, the verse says to take one's adornment at every masjid, and to eat and drink — but not to be excessive, for Allah does not like those who commit excess.",
      "With verse 32, the passage holds a balance: enjoying good provision is not forbidden; excess is what the verse warns against.",
    ],
    practices: [
      L(
        "Take only what you will eat, and avoid throwing food away today.",
        "خذ من الطعام ما ستأكله فقط، وتجنّب رمي الطعام اليوم.",
        "فقط به اندازه‌ای که می‌خوری بردار و امروز غذا دور نریز.",
      ),
      L(
        "Notice one area of excess — spending, screens, shopping — and cut back.",
        "لاحظ جانبًا من الإسراف — في الإنفاق أو الشاشات أو الشراء — وقلّل منه.",
        "یک زمینهٔ زیاده‌روی را — خرج، صفحه‌نمایش، خرید — پیدا کن و کمش کن.",
      ),
      L(
        "Dress in something clean and neat for prayer.",
        "البس ثيابًا نظيفة مرتبة للصلاة.",
        "برای نماز لباسی تمیز و آراسته بپوش.",
      ),
    ],
    reflection: L(
      "Where did you notice excess today, and what helped you find balance?",
      "أين لاحظت الإسراف اليوم، وما الذي أعانك على الاعتدال؟",
      "امروز کجا زیاده‌روی دیدی و چه چیزی کمکت کرد میانه‌رو باشی؟",
    ),
    review: DRAFT,
  },
  {
    id: "evil-with-good",
    day: 19,
    element: "rose",
    virtue: L(
      "Responding to evil with goodness",
      "الدفع بالتي هي أحسن",
      "پاسخ بدی با نیکی",
    ),
    arabicTerm: "ادْفَعْ بِالَّتِي هِيَ أَحْسَن",
    ref: { surah: 41, from: 34, to: 34 },
    context: { from: 33, to: 36 },
    contextNote:
      "Verse 33 praises one who invites to Allah and does righteousness. Verse 35 says none is granted this except those who are patient and have a great portion of good; verse 36 advises seeking refuge in Allah from Satan's suggestions.",
    explanation: [
      "The verse says that the good deed and the bad are not equal, and teaches: repel evil with what is better. It describes a possible result — one with whom there was enmity becoming like a devoted friend.",
      "The following verse is honest that this is hard: only the patient are granted it.",
    ],
    practices: [
      L(
        "Answer a harsh word with a calm and kind one.",
        "قابل الكلمة القاسية بكلمة هادئة طيبة.",
        "به سخن تند با سخنی آرام و مهربان پاسخ بده.",
      ),
      L(
        "Do a good deed for someone who wronged you — only where it is safe and appropriate.",
        "أحسن إلى من أساء إليك، حيث يكون ذلك آمنًا ومناسبًا فقط.",
        "به کسی که به تو بدی کرده نیکی کن — فقط جایی که امن و مناسب است.",
      ),
      L(
        "When provoked, seek refuge in Allah before reacting (verse 36).",
        "عند الاستفزاز، استعذ بالله قبل أن تردّ (الآية ٣٦).",
        "وقتی تحریک شدی، پیش از واکنش به خدا پناه ببر (آیهٔ ۳۶).",
      ),
    ],
    reflection: L(
      "Did someone treat you badly today? How did you respond, and what would “better” have been?",
      "هل أساء إليك أحد اليوم؟ كيف رددت، وما الذي كان سيكون «أحسن»؟",
      "آیا امروز کسی با تو بد رفتار کرد؟ چگونه پاسخ دادی و «بهتر» چه می‌بود؟",
    ),
    review: DRAFT,
  },
  {
    id: "dignity-equality",
    day: 20,
    element: "wildflower",
    virtue: L(
      "Human dignity and equality",
      "الكرامة الإنسانية والمساواة",
      "کرامت و برابری انسان‌ها",
    ),
    arabicTerm: "كَرَامَة",
    ref: { surah: 49, from: 13, to: 13 },
    context: { from: 11, to: 13 },
    contextNote:
      "Verses 11–12 forbid ridicule, insults, offensive nicknames, much assumption, spying and backbiting.",
    explanation: [
      "Addressing all of mankind, the verse reminds us that we were created from male and female and made into peoples and tribes “that you may know one another.” The most noble in the sight of Allah is the most righteous.",
      "Difference between peoples is presented as a reason to know one another — and nobility is measured by righteousness, which Allah knows, not by people or status.",
    ],
    practices: [
      L(
        "Learn something about a culture or background different from your own.",
        "تعرّف على شيء من ثقافة أو خلفية مختلفة عن خلفيتك.",
        "چیزی دربارهٔ فرهنگ یا پیشینه‌ای متفاوت با خودت بیاموز.",
      ),
      L(
        "Show the same respect to everyone you meet, whatever their status.",
        "عامل كل من تقابله بالاحترام نفسه، مهما كانت مكانته.",
        "به هر کسی که می‌بینی همان احترام را بگذار، با هر جایگاهی.",
      ),
      L(
        "Notice a prejudiced thought and set it aside.",
        "لاحظ فكرة متحيزة وانبذها.",
        "فکری از سر پیش‌داوری را ببین و کنارش بگذار.",
      ),
    ],
    reflection: L(
      "Did you notice yourself judging someone by status or background today?",
      "هل لاحظت أنك حكمت على أحد اليوم بحسب مكانته أو أصله؟",
      "آیا امروز متوجه شدی کسی را بر اساس جایگاه یا پیشینه‌اش داوری کرده‌ای؟",
    ),
    review: DRAFT,
  },
  {
    id: "remembrance",
    day: 21,
    element: "sunflower",
    virtue: L("Remembering Allah", "ذكر الله", "یاد خدا"),
    arabicTerm: "ذِكْرُ الله",
    ref: { surah: 13, from: 28, to: 28 },
    context: { from: 27, to: 29 },
    contextNote:
      "Verse 27 says Allah guides to Himself whoever turns back to Him. Verse 29 says those who believe and do righteous deeds have a good state and a good return.",
    explanation: [
      "The verse describes believers “whose hearts are assured by the remembrance of Allah,” and then repeats it as a general truth: “Unquestionably, by the remembrance of Allah hearts are assured.”",
      "Remembrance is presented as a source of reassurance for the heart.",
    ],
    practices: [
      L(
        "Pause three times today to remember Allah — once in a stressful moment.",
        "توقف ثلاث مرات اليوم لذكر الله، إحداها في لحظة ضغط.",
        "امروز سه بار برای یاد خدا درنگ کن — یک بار در لحظه‌ای پرتنش.",
      ),
      L(
        "Recite or listen to a passage of the Quran with attention.",
        "اقرأ أو استمع إلى مقطع من القرآن بانتباه.",
        "بخشی از قرآن را با توجه بخوان یا گوش کن.",
      ),
      L(
        "Notice the state of your heart before and after remembering Allah.",
        "لاحظ حال قلبك قبل ذكر الله وبعده.",
        "حال دلت را پیش و پس از یاد خدا ببین.",
      ),
    ],
    reflection: L(
      "When did you remember Allah today, and how did your heart feel?",
      "متى ذكرت الله اليوم، وكيف كان حال قلبك؟",
      "امروز کی به یاد خدا بودی و دلت چه حالی داشت؟",
    ),
    review: DRAFT,
  },
  {
    id: "seeking-forgiveness",
    day: 22,
    element: "jasmine",
    virtue: L("Seeking forgiveness", "الاستغفار", "استغفار"),
    arabicTerm: "اسْتِغْفَار",
    ref: { surah: 3, from: 135, to: 135 },
    context: { from: 133, to: 136 },
    contextNote:
      "Verses 133–134 describe the righteous who spend in ease and hardship, restrain anger and pardon people; verse 136 says their reward is forgiveness from their Lord and gardens beneath which rivers flow.",
    explanation: [
      "The verse describes people who, when they commit an immorality or wrong themselves, “remember Allah and seek forgiveness for their sins” — and do not persist in what they have done while they know. It asks: “who can forgive sins except Allah?”",
      "The righteous here are not described as people who never err, but as people who turn back when they do.",
    ],
    practices: [
      L(
        "Take a quiet moment to ask Allah's forgiveness for a specific mistake.",
        "خذ لحظة هادئة لتستغفر الله عن خطأ بعينه.",
        "لحظه‌ای آرام برای اشتباهی مشخص از خدا آمرزش بخواه.",
      ),
      L(
        "Stop one thing you know is wrong, instead of continuing it.",
        "أقلع عن أمر تعلم أنه خطأ بدل أن تستمر فيه.",
        "کاری را که می‌دانی نادرست است متوقف کن، به جای ادامه دادنش.",
      ),
      L(
        "If you wronged someone, take a step to make it right.",
        "إن ظلمت أحدًا، فاخطُ خطوة لإصلاح ذلك.",
        "اگر به کسی ستم کرده‌ای، گامی برای جبرانش بردار.",
      ),
    ],
    reflection: L(
      "What do you want to ask forgiveness for today, and what will you not persist in?",
      "على ماذا تريد أن تستغفر اليوم، وما الذي لن تُصرّ عليه؟",
      "امروز برای چه می‌خواهی آمرزش بخواهی و بر چه چیزی پافشاری نخواهی کرد؟",
    ),
    review: DRAFT,
  },
  {
    id: "cooperation",
    day: 23,
    element: "fruit",
    virtue: L("Cooperation in goodness", "التعاون على البر والتقوى", "همکاری در نیکی"),
    arabicTerm: "تَعَاوُن",
    ref: { surah: 5, from: 2, to: 2 },
    context: { from: 1, to: 2 },
    contextNote:
      "Verse 1 opens Surah Al-Ma'idah: “O you who have believed, fulfill [all] contracts.” Verse 2 then speaks about honouring the sacred rites, the sacred month and those coming to the Sacred House.",
    explanation: [
      "Within guidance on the sacred rites, the verse warns not to let hatred of a people — who had obstructed the believers from al-Masjid al-Haram — lead to transgression. Then comes a general principle: “cooperate in righteousness and piety, but do not cooperate in sin and aggression.”",
      "Cooperation is judged by what it supports. And even a real grievance is not permission to transgress.",
    ],
    practices: [
      L(
        "Help with a shared good effort — at home, at work, or in your community.",
        "شارك في عمل خيّر مشترك — في البيت أو العمل أو المجتمع.",
        "در کاری نیک و گروهی کمک کن — در خانه، محل کار یا محله.",
      ),
      L(
        "Gently decline to take part in something harmful.",
        "اعتذر بلطف عن المشاركة في أمر ضار.",
        "با ملایمت از شرکت در کاری زیان‌بار خودداری کن.",
      ),
      L(
        "Be fair toward someone you have a grievance against.",
        "كن منصفًا مع شخص لك عليه مأخذ.",
        "با کسی که از او گله داری منصف باش.",
      ),
    ],
    reflection: L(
      "What good did you help with today, and did you step back from anything harmful?",
      "ما الخير الذي أعنت عليه اليوم، وهل ابتعدت عن شيء ضار؟",
      "امروز در چه کار نیکی کمک کردی و آیا از کاری زیان‌بار فاصله گرفتی؟",
    ),
    review: DRAFT,
  },
  {
    id: "avoiding-arrogance",
    day: 24,
    element: "wildflower",
    virtue: L("Avoiding arrogance", "ترك الكبر", "دوری از تکبر"),
    arabicTerm: "تَرْكُ الكِبْر",
    ref: { surah: 17, from: 37, to: 37 },
    context: { from: 36, to: 38 },
    contextNote:
      "Verse 36 warns against pursuing that of which one has no knowledge. Verse 38 says that the evil of all these things is detested in the sight of your Lord.",
    explanation: [
      "“Do not walk upon the earth exultantly. Indeed, you will never tear the earth [apart], and you will never reach the mountains in height.” The verse sets human pride beside the scale of the earth and the mountains.",
      "It is an invitation to see ourselves in true proportion.",
    ],
    practices: [
      L(
        "Spend a few minutes outside, looking at the sky, hills or trees.",
        "اقضِ دقائق في الخارج متأملًا السماء أو التلال أو الأشجار.",
        "چند دقیقه بیرون برو و به آسمان، تپه‌ها یا درختان نگاه کن.",
      ),
      L(
        "Credit someone else's contribution instead of your own.",
        "انسب الفضل لجهد غيرك بدل جهدك.",
        "سهم دیگری را برجسته کن، نه سهم خودت را.",
      ),
      L(
        "Ask for advice from someone you might normally overlook.",
        "استشر شخصًا قد تتجاهله عادةً.",
        "از کسی که معمولاً نادیده‌اش می‌گیری مشورت بخواه.",
      ),
    ],
    reflection: L(
      "When did pride show up in you today?",
      "متى ظهر الكبر فيك اليوم؟",
      "امروز غرور کجا در تو پیدا شد؟",
    ),
    review: DRAFT,
  },
  {
    id: "reconciliation",
    day: 25,
    element: "fountain",
    virtue: L("Reconciliation", "الإصلاح بين الناس", "آشتی دادن"),
    arabicTerm: "إِصْلَاح",
    ref: { surah: 49, from: 10, to: 10 },
    context: { from: 9, to: 10 },
    contextNote:
      "Verse 9 addresses conflict between two groups of believers and commands making settlement between them with justice: “Indeed, Allah loves those who act justly.”",
    explanation: [
      "“The believers are but brothers, so make settlement between your brothers. And fear Allah that you may receive mercy.” The verse makes reconciliation a responsibility, not merely a kind idea.",
      "Verse 9 adds that settlement is to be made with justice.",
    ],
    practices: [
      L(
        "Reach out to someone you have grown distant from.",
        "تواصل مع شخص ابتعدت عنه.",
        "با کسی که از او دور شده‌ای تماس بگیر.",
      ),
      L(
        "Help two people who are at odds find common ground — fairly.",
        "ساعد شخصين متخاصمين على إيجاد أرضية مشتركة بإنصاف.",
        "به دو نفر که با هم اختلاف دارند کمک کن منصفانه به تفاهم برسند.",
      ),
      L(
        "Let go of being “right” in a small dispute for the sake of peace.",
        "تنازل عن كونك «على حق» في خلاف صغير من أجل الصلح.",
        "در یک اختلاف کوچک، به خاطر آشتی از «حق با من است» بگذر.",
      ),
    ],
    reflection: L(
      "Is there a relationship that needs repair? What first step could you take?",
      "هل هناك علاقة تحتاج إلى إصلاح؟ ما الخطوة الأولى التي يمكنك اتخاذها؟",
      "آیا رابطه‌ای هست که نیاز به ترمیم دارد؟ نخستین گامت چه می‌تواند باشد؟",
    ),
    review: DRAFT,
  },
  {
    id: "sincerity",
    day: 26,
    element: "river",
    virtue: L("Sincerity in worship", "الإخلاص في العبادة", "اخلاص در عبادت"),
    arabicTerm: "إِخْلَاص",
    ref: { surah: 98, from: 5, to: 5 },
    context: { from: 4, to: 5 },
    contextNote:
      "Verse 4 says that those who were given the Scripture did not become divided until after clear evidence had come to them.",
    explanation: [
      "The verse says they were commanded only to worship Allah, “[being] sincere to Him in religion, inclining to truth,” to establish prayer and to give zakah — “and that is the correct religion.”",
      "Sincerity (ikhlāṣ) concerns the direction of the heart: doing what we do for Allah.",
    ],
    practices: [
      L(
        "Before an act of worship or a good deed, pause and set your intention for Allah.",
        "قبل العبادة أو العمل الصالح، توقّف وأخلص نيتك لله.",
        "پیش از عبادت یا کار نیک، درنگ کن و نیتت را برای خدا خالص کن.",
      ),
      L(
        "Do one good deed that no one will know about.",
        "اعمل عملًا صالحًا لا يعلم به أحد.",
        "یک کار نیک انجام بده که هیچ‌کس از آن باخبر نشود.",
      ),
      L(
        "When you want praise for something, gently redirect your intention.",
        "حين ترغب في المديح على عمل، أعد توجيه نيتك بلطف.",
        "وقتی برای کاری دلت ستایش می‌خواهد، نیتت را آرام اصلاح کن.",
      ),
    ],
    reflection: L(
      "Was there something you did today purely for Allah?",
      "هل فعلت اليوم شيئًا خالصًا لله؟",
      "آیا امروز کاری را فقط برای خدا انجام دادی؟",
    ),
    review: DRAFT,
  },
  {
    id: "accountability",
    day: 27,
    element: "olive",
    virtue: L("Personal accountability", "محاسبة النفس", "حسابرسی از خود"),
    arabicTerm: "مُحَاسَبَةُ النَّفْس",
    ref: { surah: 59, from: 18, to: 18 },
    context: { from: 18, to: 19 },
    contextNote:
      "Verse 19 warns: “be not like those who forgot Allah, so He made them forget themselves.”",
    explanation: [
      "“Let every soul look to what it has put forth for tomorrow.” The verse is framed by the command to fear Allah — given twice — and ends: “Allah is Acquainted with what you do.”",
      "It invites honest self-examination: looking at what we are sending ahead.",
    ],
    practices: [
      L(
        "At the end of the day, review what you did and how you did it.",
        "في آخر اليوم، راجع ما فعلت وكيف فعلته.",
        "در پایان روز، آنچه انجام دادی و چگونگی‌اش را مرور کن.",
      ),
      L(
        "Plant something for tomorrow: begin one good habit, however small.",
        "ازرع شيئًا للغد: ابدأ عادة حسنة، مهما كانت صغيرة.",
        "چیزی برای فردا بکار: یک عادت نیک، هر قدر کوچک، را آغاز کن.",
      ),
      L(
        "Correct one thing you noticed in your review.",
        "أصلح أمرًا واحدًا لاحظته في مراجعتك.",
        "یک چیز را که در مرورت دیدی اصلاح کن.",
      ),
    ],
    reflection: L(
      "Looking at today, what have you put forth for tomorrow?",
      "بالنظر إلى يومك، ماذا قدّمت لغدك؟",
      "با نگاه به امروز، چه چیزی برای فردایت پیش فرستادی؟",
    ),
    review: DRAFT,
  },
  {
    id: "perseverance",
    day: 28,
    element: "olive",
    virtue: L("Perseverance", "المصابرة والثبات", "پایداری"),
    arabicTerm: "مُصَابَرَة",
    ref: { surah: 3, from: 200, to: 200 },
    context: { from: 198, to: 200 },
    contextNote:
      "This is the final verse of Surah Al-Imran. Verse 198 speaks of those who feared their Lord, and verse 199 of those among the People of the Scripture who believe and are humbly submissive to Allah.",
    explanation: [
      "The surah closes by gathering several commands together: persevere, endure, remain stationed, and fear Allah “that you may be successful.”",
      "It is a closing call to steadiness — to keep going, and keep holding firm, over time.",
    ],
    practices: [
      L(
        "Continue a good habit you have been struggling to maintain.",
        "واصل عادة حسنة تجاهد للمحافظة عليها.",
        "عادت نیکی را که نگه داشتنش برایت سخت بوده ادامه بده.",
      ),
      L(
        "Finish something you started.",
        "أتمّ شيئًا بدأته.",
        "کاری را که شروع کرده‌ای به پایان برسان.",
      ),
      L(
        "When you are tired, rest briefly and return — rather than giving up.",
        "إذا تعبت، استرح قليلًا ثم عُد، بدل أن تستسلم.",
        "وقتی خسته شدی، کمی بیاسا و بازگرد — نه اینکه رها کنی.",
      ),
    ],
    reflection: L(
      "What are you trying to persevere in, and what keeps you going?",
      "على أي شيء تحاول الثبات، وما الذي يبقيك مستمرًا؟",
      "در چه چیزی می‌کوشی پایدار بمانی و چه چیزی تو را پیش می‌برد؟",
    ),
    review: DRAFT,
  },
  {
    id: "prayer",
    day: 29,
    element: "library",
    virtue: L("Prayer", "الصلاة", "نماز"),
    arabicTerm: "صَلَاة",
    ref: { surah: 29, from: 45, to: 45 },
    context: { from: 44, to: 45 },
    contextNote:
      "Verse 44 says Allah created the heavens and the earth in truth, and that in that is a sign for the believers.",
    explanation: [
      "The verse instructs to recite what has been revealed of the Book and to establish prayer, stating that “prayer prohibits immorality and wrongdoing, and the remembrance of Allah is greater.” It ends: “Allah knows that which you do.”",
      "Prayer is described not only as an act of worship but as something that shapes conduct.",
    ],
    practices: [
      L(
        "Pray one prayer today with extra attention and calm.",
        "صلِّ اليوم صلاة واحدة بحضور وطمأنينة أكبر.",
        "امروز یک نماز را با حضور قلب و آرامش بیشتر بخوان.",
      ),
      L(
        "Recite a short passage of the Quran and reflect on its meaning.",
        "اقرأ مقطعًا قصيرًا من القرآن وتأمّل معناه.",
        "بخشی کوتاه از قرآن را بخوان و در معنایش بیندیش.",
      ),
      L(
        "After a prayer, notice how you act in the hour that follows.",
        "بعد الصلاة، لاحظ كيف تتصرف في الساعة التي تليها.",
        "پس از نماز، ببین در ساعت بعد چگونه رفتار می‌کنی.",
      ),
    ],
    reflection: L(
      "How did prayer shape your actions today?",
      "كيف أثّرت الصلاة في أفعالك اليوم؟",
      "امروز نماز چگونه بر کارهایت اثر گذاشت؟",
    ),
    review: DRAFT,
  },
  {
    id: "al-asr",
    day: 30,
    element: "river",
    virtue: L(
      "Faith, good deeds, truth and patience",
      "الإيمان والعمل الصالح والتواصي بالحق والصبر",
      "ایمان، عمل صالح، حق و صبر",
    ),
    arabicTerm: "العَصْر",
    ref: { surah: 103, from: 1, to: 3 },
    context: { from: 1, to: 3 },
    contextNote: "Surah Al-Asr is three verses long; the whole surah is shown here.",
    explanation: [
      "Allah swears by time, then declares that mankind is in loss — except those who have believed, done righteous deeds, and advised each other to truth and advised each other to patience.",
      "The surah joins inner faith, outward action, and a shared life in which people encourage one another.",
    ],
    practices: [
      L(
        "Reflect on how you spent your time today.",
        "تأمّل كيف قضيت وقتك اليوم.",
        "بیندیش که امروز وقتت را چگونه گذراندی.",
      ),
      L(
        "Encourage someone toward something true and good.",
        "شجّع أحدًا على أمر حق وخير.",
        "کسی را به سوی کاری درست و نیک تشویق کن.",
      ),
      L(
        "Gently encourage someone to be patient — and accept encouragement yourself.",
        "شجّع أحدًا على الصبر بلطف، واقبل التشجيع من غيرك.",
        "کسی را با مهربانی به صبر دعوت کن و خودت هم پذیرای تشویق دیگران باش.",
      ),
    ],
    reflection: L(
      "Looking back over this journey, which of the four qualities in Al-Asr do you most want to grow?",
      "بالنظر إلى هذه الرحلة، أي الصفات الأربع في سورة العصر تريد أن تنميها أكثر؟",
      "با نگاهی به این سفر، کدام‌یک از چهار ویژگی سورهٔ عصر را بیش از همه می‌خواهی در خود پرورش دهی؟",
    ),
    review: DRAFT,
  },
];

export const LESSONS_BY_ID: Record<string, Lesson> = Object.fromEntries(
  LESSONS.map((l) => [l.id, l]),
);
