/**
 * 核心数据配置模块
 * 包含：
 * 1. 第1屏多重隐藏像素肖像的艺术网格与笔触数据（致敬水平版书籍封面）
 * 2. 第3屏五位受访者的完整访谈原文、Figma精确画布布局参数及像素首字母星座数据
 * 3. 第4屏搜索引擎扁平化代码记录与人性多维切片对照数据（源自竖版书籍正文）
 * 4. 第5屏21张黑白双面翻转卡片完整文案（他人定义 vs 自我定义）
 * 5. 第6屏姓名二进制编码预设灵感词条
 */

window.APP_DATA = {
  // 第3屏背景与第5屏背景共用的像素首字母星座（源自 Figma 原始首屏与第5屏设计元素，按导师建议融合至第3屏）
  floatingLetters: [
    { letter: "A", name: "alexander", x: 15.1, y: 18.0, color: "#e94a3f" },
    { letter: "F", name: "frank", x: 21.2, y: 17.0, color: "#ffffff" },
    { letter: "T", name: "isabella", x: 28.1, y: 6.2, color: "#e94a3f" },
    { letter: "H", name: "henry", x: 52.2, y: 4.5, color: "#ffffff" },
    { letter: "R", name: "rachel", x: 45.0, y: 18.0, color: "#e94a3f" },
    { letter: "N", name: "noah", x: 79.7, y: 11.6, color: "#e5e96d" },
    { letter: "P", name: "daniel", x: 5.5, y: 31.4, color: "#ffffff" },
    { letter: "Q", name: "quinn", x: 25.3, y: 31.4, color: "#e94a3f" },
    { letter: "B", name: "bella", x: 47.3, y: 31.4, color: "#e5e96d" },
    { letter: "U", name: "uriel", x: 56.0, y: 39.7, color: "#e94a3f" },
    { letter: "C", name: "peter", x: 72.5, y: 32.6, color: "#ffffff" },
    { letter: "H", name: "katie", x: 75.6, y: 36.5, color: "#e94a3f" },
    { letter: "O", name: "oliver", x: 90.3, y: 44.9, color: "#ffffff" },
    { letter: "Z", name: "zoe", x: 14.7, y: 50.5, color: "#ffffff" },
    { letter: "D", name: "christopher", x: 31.7, y: 51.2, color: "#e94a3f" },
    { letter: "E", name: "emily", x: 9.5, y: 65.4, color: "#dee269" },
    { letter: "S", name: "sophina", x: 20.0, y: 77.7, color: "#e94a3f" },
    { letter: "G", name: "grace", x: 39.1, y: 59.1, color: "#e5e96d" },
    { letter: "W", name: "wendy", x: 44.6, y: 59.1, color: "#e94a3f" },
    { letter: "J", name: "jessica", x: 55.6, y: 59.1, color: "#ffffff" },
    { letter: "L", name: "lily", x: 63.1, y: 54.8, color: "#dee269" },
    { letter: "M", name: "mia", x: 79.0, y: 57.1, color: "#e94a3f" },
    { letter: "I", name: "taylor", x: 48.1, y: 81.8, color: "#e5e96d" },
    { letter: "Y", name: "yasmine", x: 61.8, y: 78.5, color: "#e94a3f" },
    { letter: "K", name: "ximena", x: 68.4, y: 71.5, color: "#e94a3f" },
    { letter: "V", name: "vincent", x: 82.7, y: 79.8, color: "#dee269" }
  ],

  // 第3屏：5位受访者完整信息与一字不改的原文（姓名源自《VERTICAL印刷版.pdf》）
  interviews: [
    {
      id: "person-3",
      index: "01",
      initial: "M",
      name: "MINJUN KIM",
      origin: "SEOUL // COMMON GIVEN NAME",
      meaning: "“Smart & Handsome” — A parental wish list",
      image: "assets/person_3_web.jpg",
      fallbackImage: "assets/person_3.png",
      // 对应 Figma 节点 330:20 比例坐标 (x:14.3%, y:27.2%, w:12.8%)
      cardClass: "pos-left-mid",
      accent: "#dee269",
      pullQuote: "It's three syllables that sound fine, and my personality doesn't match the wish list.",
      paragraphs: [
        "In Korea my name is about as common as you can get, especially for men my age, so I've always known I was one of many, and honestly I've never really thought of it as something unique to me. My parents chose it because the first syllable means 'smart' or 'quick' and the second means 'handsome' or 'talented,' so it's basically a wish list, which is a very Korean thing to do with a name—it's less about identity and more about what they hoped I'd become.",
        "I've searched it, mostly to see what would come up and whether anything embarrassing was attached to it, and what stayed with me was finding someone with my exact name in a news article about a case—obviously a different person, but near the top of the results, which felt uncomfortable, like something was stuck to my name I couldn't remove, and for a while I was weirdly careful about it.",
        "At work there was another guy with my name in the same department, and people kept mixing up our emails, so I started using my initial in the middle, and honestly it was kind of funny how easily people replaced me with him in their heads. I don't think my name is me at all—it's three syllables that sound fine, and my personality doesn't match the 'smart and handsome' wish list, which I think my parents have quietly accepted by now. It means my parents' hopes, which I appreciate, but it doesn't describe who I am, and I've made peace with that."
      ]
    },
    {
      id: "person-1",
      index: "02",
      initial: "X",
      name: "XIAOYU LIN",
      origin: "CHINA // BORN ON A RAINY DAY",
      meaning: "“Light Rain” — A mother's memory of weather",
      image: "assets/person_1_web.jpg",
      fallbackImage: "assets/person_1.png",
      // 对应 Figma 节点 330:18 比例坐标
      cardClass: "pos-center-left",
      accent: "#e94a3f",
      pullQuote: "People assume I'm gentle because of 'light rain,' and I'm not always that.",
      paragraphs: [
        "Okay, so my name literally means 'light rain'—my mom picked it because I was born on a rainy day, which is such a Chinese mom thing to do, and she's told me that story like a hundred times. I've searched it kind of often, honestly, I think I'm always hoping something interesting comes up, or maybe I'm just nosy.",
        "What stayed with me was this girl with my exact name who had a whole photo diary, and she looked happy in a way that made me feel strange, like I was watching a version of my life I didn't get, which sounds dramatic but that's how it felt at the time. I haven't had real trouble, but once a package got delivered to the wrong person with my name in my building and it took a week to sort out, and there was also this thing in high school where a teacher mixed up my grades with another girl's, which was a whole mess.",
        "Do I think my name is me? No—people assume I'm gentle because of the 'light rain' thing, and I'm not always that, so there's this gap between what people expect and who I actually am, and I think that gap is kind of interesting actually. It means my mom's memory of the day I was born more than anything about me, and I like that it's connected to her, but I don't think it says much about who I am."
      ]
    },
    {
      id: "person-5",
      index: "03",
      initial: "Y",
      name: "YUI SATO",
      origin: "JAPAN // 1,800,000+ SHARED SURNAME",
      meaning: "“Tie & Clothing” — Connection and warmth",
      image: "assets/person_5_web.jpg",
      fallbackImage: "assets/person_5.png",
      // 对应 Figma 节点 330:22 比例坐标
      cardClass: "pos-bottom-center",
      accent: "#dee269",
      pullQuote: "It made me realize how little a name actually tells you about a person.",
      paragraphs: [
        "My surname is the most common one in Japan, so I grew up always being one of several people with it in every class, and I never thought of it as special. My parents chose my given name because the characters mean 'to tie' or 'to connect' and 'clothing,' so together it's about connection and warmth, which they told me once and I've always remembered, though I'm not sure I feel connected or warm most of the time. I've searched my name a few times, and the results were mostly actors and people with the same characters but different readings, which was confusing because the search engine didn't seem to know which one I meant, and it made me realize how little a name actually tells you about a person.",
        "What stayed with me was finding someone with my exact name who went to the university I wanted to get into, and she had all these club photos and looked really happy, and I felt this weird mix of jealousy and curiosity, like I wanted to know what her life was like but also didn't want to look anymore.",
        "I haven't had real trouble, but once a friend tagged the wrong person with my name on social media and for a day or two people thought I had done something I hadn't, which was strange and a little unsettling. I don't think my name is me—it's a common name my parents chose because it sounded nice, and I've met other people with it, so it doesn't feel special or personal. To me it's mostly practical, a label that helps people call me, and I don't think it means much beyond that, though sometimes I wonder if I should feel more attached to it than I do."
      ]
    },
    {
      id: "person-2",
      index: "04",
      initial: "W",
      name: "WEI ZHANG",
      origin: "CHINA // ~300,000 EXACT MATCHES",
      meaning: "“Great / Grand” — A grandfather's heavy hope",
      image: "assets/person_2_web.jpg",
      fallbackImage: "assets/person_2.png",
      // 对应 Figma 节点 330:19 比例坐标
      cardClass: "pos-right-mid",
      accent: "#e94a3f",
      pullQuote: "I always felt like the 'extra' one, like the second version of a name that already belonged to someone else.",
      paragraphs: [
        "My name is about as common as it gets in China—there are probably a million of us, honestly, I've met like five just in my department. My grandfather chose it because the second character means 'great' or 'grand,' so it's this big hope he had for me before I was even born, which is a lot of pressure when you think about it, like I'm supposed to be great or something. I've searched it, mostly out of curiosity, and the results were all over the place—a doctor, an actor, some guy who runs a business, a few people I couldn't even figure out what they do. What stayed with me was finding a blog by someone with my exact name who wrote about failing his exams, and I read the whole thing, which felt weirdly invasive because he has no idea I exist and I was sitting there reading about the worst year of his life.",
        "And then there's the iPartment thing, which honestly is the first thing most people my age think of when they hear my name—there's a character in that show with the same name, and he's kind of a joke character, so for a while in middle school people would call me by his lines or imitate him to tease me, and it got old really fast. I laughed it off most of the time, but there were days when I just wanted to have a name that didn't come with a laugh attached. In school there was also another kid with the same name in the same grade, so teachers always added our class number, and I always felt like the 'extra' one, like the second version of a name that already belonged to someone else. I don't think my name is me—it's three characters my grandfather chose, and I've met enough people with the same ones to know it doesn't belong to me. It means something because it's what my family calls me, and I guess it carries his hope, but I don't feel any deep connection to it, and I don't think it describes who I am at all."
      ]
    },
    {
      id: "person-4",
      index: "05",
      initial: "E",
      name: "EMILY CARTER",
      origin: "UNITED STATES // GREAT-GRANDMOTHER'S ECHO",
      meaning: "“Inherited Label” — A word I answer to",
      image: "assets/person_4_web.jpg",
      fallbackImage: "assets/person_4.png",
      // 对应 Figma 节点 330:21 比例坐标
      cardClass: "pos-top-right",
      accent: "#dee269",
      pullQuote: "She's in Bali with forty thousand followers, and I'm in my dorm eating cereal for dinner.",
      paragraphs: [
        "I've searched my name more times than I'd like to admit, usually when I'm procrastinating instead of writing a paper, and honestly it's become this weird habit where I'll just type it in and see what comes up, like checking a horoscope or something. My mom picked my name because it was her grandmother's name, so there's this whole family thing attached to it that I didn't choose and didn't even know about until I was like fifteen, when my grandma told me at Thanksgiving and I was like, wait, I'm named after someone? Nobody told me?",
        "The thing that stayed with me was finding this girl with my exact name who has a really polished Instagram, forty thousand followers, and I just sat there scrolling through her photos thinking, we're the same age, same name, and her life looks completely different from mine—she's in Bali or something and I'm in my dorm eating cereal for dinner. And the weird part is I felt this strange competitiveness, like I wanted to prove I was the 'real' one, which makes no sense because she doesn't know I exist.",
        "I wouldn't say I've had serious trouble, but once a professor emailed the wrong person with my name and I missed a deadline, which was annoying at the time, and there was also this thing where my bank kept confusing me with another customer with the same name, which was a whole ordeal. I don't think my name is me at all—it's a label my parents picked before they knew what I'd be like, and it doesn't say anything about my personality or what I care about. It means something to my family because of the grandmother thing, and I like that it connects me to her, but to me it's mostly just a word I answer to when someone calls it out."
      ]
    }
  ],

  // 第4屏：搜索引擎的盲人摸象（源自《VERTICAL印刷版.pdf》P4, P7, P18, P19, P20 原文）
  indexRecords: [
    {
      code: "INITIAL_NOT_FOUND // AA007340-12F5A507 // QUERY: 'ZHANG_WEI' // 298,410_HITS",
      flatLabel: "Male, 34 · Drives a truck · Uses an old Android phone",
      elephantPart: "TOUCHED PART 01 // THE TRUNK → “IT IS A SNAKE”",
      humanTruth: "Every Wednesday afternoon he reads newspapers to an blind old man at a nursing home, and keeps dried osmanthus flowers in his glovebox.",
      tag: "RECORD_0x01FF3A"
    },
    {
      code: "IRIS_A968024A-2A3E94F0 // ISSUE5_FOUND // QUERY: 'EMILY_CARTER' // 41,200_HITS",
      flatLabel: "Female, 29 · Bank teller · Apartment 4B",
      elephantPart: "TOUCHED PART 02 // THE EAR → “IT IS A FAN”",
      humanTruth: "After work she goes straight to a basement boxing gym. Her knuckles are taped under her neatly ironed sleeves.",
      tag: "RECORD_0xFFE202"
    },
    {
      code: "DISPLAY_20261117BIM // SERIF_FFE20228 // QUERY: 'KIM_MINJUN' // 38,900_HITS",
      flatLabel: "Male, 24 · Department #02 · Email alias: m.j.kim",
      elephantPart: "TOUCHED PART 03 // THE LEG → “IT IS A TREE”",
      humanTruth: "Searched his name once. Found a lawyer, an indie singer, and a court case that wasn't his. Quietly collects cassette recordings of rain.",
      tag: "RECORD_0xD0AD48"
    },
    {
      code: "NAME_FE03FCFF // FACE_JSTUVWXYZcdef // QUERY: 'YUI_SATO' // 1,120,000_HITS",
      flatLabel: "Female, 33 · Office worker · Tokyo Metro Line",
      elephantPart: "TOUCHED PART 04 // THE SIDE → “IT IS A WALL”",
      humanTruth: "Found a stranger with her exact kanji attending the university she once dreamed of. Closed the tab, then painted until 3 a.m.",
      tag: "RECORD_0x6272D1"
    },
    {
      code: "MEMORY_7F2A9C001B // STATUS_UNKNOWN // QUERY: 'LIN_XIAOYU' // 86,500_HITS",
      flatLabel: "Male, 52 · Night-shift taxi driver · License #4044",
      elephantPart: "TOUCHED PART 05 // THE TAIL → “IT IS A ROPE”",
      humanTruth: "People hear the gentle characters of the name and expect quietness; nobody sees the notebooks of fierce poetry under the seat.",
      tag: "RECORD_0x1C023C"
    },
    {
      code: "PROCESS_0x0000FF3A // END_0x00000000 // SYSTEM_SUMMARY // ERROR_404_WHOLE_PERSON",
      flatLabel: "Search Engine Output: 1,585,010 Flat Entries · 0 Whole Persons",
      elephantPart: "TOUCHED PART 06 // THE TUSK → “IT IS A SPEAR”",
      humanTruth: "“Each of them was right about the part he touched. Each of them was wrong about the whole. A whole person cannot be assembled from three parts.”",
      tag: "AXIOM_0x000000"
    }
  ],

  // 第5屏：21张双面翻转卡片完整文案（01 - 21）
  flipCards: [
    { id: "01", frontWord: "CONFIDENT", frontDesc: "She always knows what she's doing.", backWord: "UNCERTAIN", backDesc: "I'm still figuring things out as I go." },
    { id: "02", frontWord: "QUIET", frontDesc: "She doesn't have much to say.", backWord: "OBSERVANT", backDesc: "I notice more than I express." },
    { id: "03", frontWord: "INDEPENDENT", frontDesc: "She doesn't need anyone.", backWord: "DEPENDENT", backDesc: "Sometimes I wish I had someone to lean on." },
    { id: "04", frontWord: "COLD", frontDesc: "She's difficult to approach.", backWord: "SENSITIVE", backDesc: "I feel things more deeply than I show." },
    { id: "05", frontWord: "PERFECT", frontDesc: "Her life seems effortless.", backWord: "IMPERFECT", backDesc: "Most of what I do is trial and error." },
    { id: "06", frontWord: "INTROVERTED", frontDesc: "She prefers being alone.", backWord: "SELECTIVE", backDesc: "I just need the right people around me." },
    { id: "07", frontWord: "CARELESS", frontDesc: "Nothing really bothers her.", backWord: "OVERTHINKING", backDesc: "I replay even the smallest moments." },
    { id: "08", frontWord: "PRIVILEGED", frontDesc: "Everything comes easily to her.", backWord: "PRESSURED", backDesc: "I feel the weight of expectations." },
    { id: "09", frontWord: "MATURE", frontDesc: "She has everything under control.", backWord: "CHILDLIKE", backDesc: "I'm still learning how to grow up." },
    { id: "10", frontWord: "UNFRIENDLY", frontDesc: "She doesn't like meeting new people.", backWord: "SHY", backDesc: "I just don't know how to start sometimes." },
    { id: "11", frontWord: "AMBITIOUS", frontDesc: "Success is all she cares about.", backWord: "SEARCHING", backDesc: "I don't always know what I want." },
    { id: "12", frontWord: "UNEMOTIONAL", frontDesc: "She rarely shows her feelings.", backWord: "EMOTIONAL", backDesc: "I feel everything, just privately." },
    { id: "13", frontWord: "SOCIAL", frontDesc: "She's surrounded by friends.", backWord: "LONELY", backDesc: "Being around people doesn't always mean feeling connected." },
    { id: "14", frontWord: "STUBBORN", frontDesc: "She never changes her mind.", backWord: "AFRAID", backDesc: "Sometimes I hold on because change scares me." },
    { id: "15", frontWord: "CREATIVE", frontDesc: "Ideas come naturally to her.", backWord: "DOUBTFUL", backDesc: "I question almost everything I make." },
    { id: "16", frontWord: "STRONG", frontDesc: "Nothing can hurt her.", backWord: "FRAGILE", backDesc: "Small things can stay with me for days." },
    { id: "17", frontWord: "DISTANT", frontDesc: "She doesn't care about others.", backWord: "CAUTIOUS", backDesc: "I care, but I don't open up easily." },
    { id: "18", frontWord: "LUCKY", frontDesc: "She always gets what she wants.", backWord: "HARDWORKING", backDesc: "People rarely see what happens behind the scenes." },
    { id: "19", frontWord: "HAPPY", frontDesc: "She's always having a good time.", backWord: "COMPLICATED", backDesc: "Happiness is only one part of what I feel." },
    { id: "20", frontWord: "DECISIVE", frontDesc: "She always knows what she wants.", backWord: "HESITANT", backDesc: "I'm afraid of choosing the wrong thing." },
    { id: "21", frontWord: "DEFINED", frontDesc: "She seems to know exactly who she is.", backWord: "EVOLVING", backDesc: "I'm not the same person I was yesterday." }
  ],

  // 第6屏：快捷姓名体验样本
  sampleNames: [
    "alexander",
    "Emily Carter",
    "张伟",
    "林小雨",
    "김민준",
    "佐藤結衣"
  ]
};
