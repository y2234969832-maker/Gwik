/* ============================================================
   课程数据 · 5 岁英语启蒙 v2
   规则：纯数据、无依赖。改这里的内容，页面自动适配。
   - LETTERS   26 个字母（字母 / 例词 / 表情 / 中文）
   - GROUPS    主题词库（每个主题一组，可自由增删）
   - SENTENCES 日常短句
   - CHAPTERS  章节装配（决定地图上有几关、每关包含哪些内容）
   ============================================================ */

/* ---------- 26 个字母 ---------- */
const LETTERS = [
  { letter:'A', word:'Apple',      emoji:'🍎', zh:'苹果' },
  { letter:'B', word:'Bear',       emoji:'🐻', zh:'小熊' },
  { letter:'C', word:'Cat',        emoji:'🐱', zh:'小猫' },
  { letter:'D', word:'Dog',        emoji:'🐶', zh:'小狗' },
  { letter:'E', word:'Egg',        emoji:'🥚', zh:'鸡蛋' },
  { letter:'F', word:'Fish',       emoji:'🐟', zh:'小鱼' },
  { letter:'G', word:'Goat',       emoji:'🐐', zh:'山羊' },
  { letter:'H', word:'Hat',        emoji:'🎩', zh:'帽子' },
  { letter:'I', word:'Ice',        emoji:'🧊', zh:'冰块' },
  { letter:'J', word:'Juice',      emoji:'🧃', zh:'果汁' },
  { letter:'K', word:'Kite',       emoji:'🪁', zh:'风筝' },
  { letter:'L', word:'Lion',       emoji:'🦁', zh:'狮子' },
  { letter:'M', word:'Moon',       emoji:'🌙', zh:'月亮' },
  { letter:'N', word:'Nest',       emoji:'🪺', zh:'鸟巢' },
  { letter:'O', word:'Orange',     emoji:'🍊', zh:'橙子' },
  { letter:'P', word:'Panda',      emoji:'🐼', zh:'熊猫' },
  { letter:'Q', word:'Queen',      emoji:'👑', zh:'女王' },
  { letter:'R', word:'Rabbit',     emoji:'🐰', zh:'兔子' },
  { letter:'S', word:'Sun',        emoji:'☀️', zh:'太阳' },
  { letter:'T', word:'Tiger',      emoji:'🐯', zh:'老虎' },
  { letter:'U', word:'Umbrella',   emoji:'☂️', zh:'雨伞' },
  { letter:'V', word:'Van',        emoji:'🚐', zh:'面包车' },
  { letter:'W', word:'Water',      emoji:'💧', zh:'水' },
  { letter:'X', word:'Fox',        emoji:'🦊', zh:'狐狸（X 在词尾发 /ks/）' },
  { letter:'Y', word:'Yo-yo',      emoji:'🪀', zh:'溜溜球' },
  { letter:'Z', word:'Zebra',      emoji:'🦓', zh:'斑马' },
];

/* ---------- 主题词库 ---------- */
const GROUPS = [
  {
    id:'animals', group:'动物朋友', icon:'🐾',
    items:[
      { word:'Rabbit',  emoji:'🐰', zh:'兔子' },
      { word:'Elephant',emoji:'🐘', zh:'大象' },
      { word:'Monkey',  emoji:'🐵', zh:'猴子' },
      { word:'Bird',    emoji:'🐦', zh:'小鸟' },
      { word:'Pig',     emoji:'🐷', zh:'小猪' },
      { word:'Cow',     emoji:'🐮', zh:'奶牛' },
      { word:'Chicken', emoji:'🐔', zh:'小鸡' },
      { word:'Duck',    emoji:'🦆', zh:'鸭子' },
    ]
  },
  {
    id:'colors', group:'颜色天地', icon:'🌈',
    items:[
      { word:'Red',    emoji:'🔴', zh:'红色' },
      { word:'Blue',   emoji:'🔵', zh:'蓝色' },
      { word:'Yellow', emoji:'🟡', zh:'黄色' },
      { word:'Green',  emoji:'🟢', zh:'绿色' },
      { word:'Pink',   emoji:'🌸', zh:'粉色' },
      { word:'Black',  emoji:'⚫', zh:'黑色' },
      { word:'White',  emoji:'⚪', zh:'白色' },
      { word:'Purple', emoji:'🟣', zh:'紫色' },
    ]
  },
  {
    id:'numbers', group:'数字 1–10', icon:'🔢',
    items:[
      { word:'One',   emoji:'1️⃣', zh:'一' },
      { word:'Two',   emoji:'2️⃣', zh:'二' },
      { word:'Three', emoji:'3️⃣', zh:'三' },
      { word:'Four',  emoji:'4️⃣', zh:'四' },
      { word:'Five',  emoji:'5️⃣', zh:'五' },
      { word:'Six',   emoji:'6️⃣', zh:'六' },
      { word:'Seven', emoji:'7️⃣', zh:'七' },
      { word:'Eight', emoji:'8️⃣', zh:'八' },
      { word:'Nine',  emoji:'9️⃣', zh:'九' },
      { word:'Ten',   emoji:'🔟', zh:'十' },
    ]
  },
  {
    id:'fruits', group:'甜甜水果', icon:'🍓',
    items:[
      { word:'Apple',     emoji:'🍎', zh:'苹果' },
      { word:'Banana',    emoji:'🍌', zh:'香蕉' },
      { word:'Grape',     emoji:'🍇', zh:'葡萄' },
      { word:'Peach',     emoji:'🍑', zh:'桃子' },
      { word:'Watermelon',emoji:'🍉', zh:'西瓜' },
      { word:'Strawberry',emoji:'🍓', zh:'草莓' },
      { word:'Lemon',     emoji:'🍋', zh:'柠檬' },
      { word:'Pear',      emoji:'🍐', zh:'梨' },
    ]
  },
  {
    id:'body', group:'我的身体', icon:'✋',
    items:[
      { word:'Eye',   emoji:'👀', zh:'眼睛' },
      { word:'Ear',   emoji:'👂', zh:'耳朵' },
      { word:'Nose',  emoji:'👃', zh:'鼻子' },
      { word:'Mouth', emoji:'👄', zh:'嘴巴' },
      { word:'Hand',  emoji:'✋', zh:'手' },
      { word:'Foot',  emoji:'🦶', zh:'脚' },
      { word:'Arm',   emoji:'💪', zh:'手臂' },
      { word:'Leg',   emoji:'🦵', zh:'腿' },
    ]
  },
  {
    id:'family', group:'我的家人', icon:'👨‍👩‍👧',
    items:[
      { word:'Dad',     emoji:'👨', zh:'爸爸' },
      { word:'Mom',     emoji:'👩', zh:'妈妈' },
      { word:'Baby',    emoji:'👶', zh:'宝宝' },
      { word:'Grandma', emoji:'👵', zh:'奶奶' },
      { word:'Grandpa', emoji:'👴', zh:'爷爷' },
      { word:'Family',  emoji:'👨‍👩‍👧', zh:'家人' },
    ]
  },
  {
    id:'food', group:'好吃食物', icon:'🍰',
    items:[
      { word:'Bread',   emoji:'🍞', zh:'面包' },
      { word:'Rice',    emoji:'🍚', zh:'米饭' },
      { word:'Milk',    emoji:'🥛', zh:'牛奶' },
      { word:'Egg',     emoji:'🥚', zh:'鸡蛋' },
      { word:'Cake',    emoji:'🍰', zh:'蛋糕' },
      { word:'Noodles', emoji:'🍜', zh:'面条' },
      { word:'Water',   emoji:'💧', zh:'水' },
      { word:'Juice',   emoji:'🧃', zh:'果汁' },
    ]
  },
  {
    id:'weather', group:'天气心情', icon:'🌤️',
    items:[
      { word:'Sunny',   emoji:'☀️', zh:'晴天' },
      { word:'Rainy',   emoji:'🌧️', zh:'下雨' },
      { word:'Cloudy',  emoji:'☁️', zh:'多云' },
      { word:'Snowy',   emoji:'❄️', zh:'下雪' },
      { word:'Windy',   emoji:'🌬️', zh:'刮风' },
      { word:'Rainbow', emoji:'🌈', zh:'彩虹' },
    ]
  },
  {
    id:'clothes', group:'穿什么呀', icon:'👕',
    items:[
      { word:'T-shirt', emoji:'👕', zh:'T 恤' },
      { word:'Dress',   emoji:'👗', zh:'连衣裙' },
      { word:'Shoes',   emoji:'👟', zh:'鞋子' },
      { word:'Hat',     emoji:'🎩', zh:'帽子' },
      { word:'Socks',   emoji:'🧦', zh:'袜子' },
      { word:'Coat',    emoji:'🧥', zh:'外套' },
    ]
  },
  {
    id:'transport', group:'交通工具', icon:'🚗',
    items:[
      { word:'Car',   emoji:'🚗', zh:'小汽车' },
      { word:'Bus',   emoji:'🚌', zh:'公交车' },
      { word:'Bike',  emoji:'🚲', zh:'自行车' },
      { word:'Train', emoji:'🚆', zh:'火车' },
      { word:'Plane', emoji:'✈️', zh:'飞机' },
      { word:'Boat',  emoji:'⛵', zh:'小船' },
    ]
  },
  {
    id:'school', group:'学校文具', icon:'🎒',
    items:[
      { word:'Book',   emoji:'📖', zh:'书' },
      { word:'Pencil', emoji:'✏️', zh:'铅笔' },
      { word:'Bag',    emoji:'🎒', zh:'书包' },
      { word:'Chair',  emoji:'🪑', zh:'椅子' },
      { word:'Ruler',  emoji:'📏', zh:'尺子' },
      { word:'Crayon', emoji:'🖍️', zh:'蜡笔' },
    ]
  },
  {
    id:'actions', group:'动一动', icon:'🏃',
    items:[
      { word:'Run',   emoji:'🏃', zh:'跑' },
      { word:'Jump',  emoji:'🤸', zh:'跳' },
      { word:'Swim',  emoji:'🏊', zh:'游泳' },
      { word:'Sing',  emoji:'🎤', zh:'唱歌' },
      { word:'Dance', emoji:'💃', zh:'跳舞' },
      { word:'Sleep', emoji:'😴', zh:'睡觉' },
    ]
  },
];

/* ---------- 日常短句 ---------- */
const SENTENCES = [
  { en:'Hello!',              zh:'你好！',         emoji:'👋' },
  { en:'Hi!',                 zh:'嗨！',           emoji:'🙋' },
  { en:'Good morning!',       zh:'早上好！',       emoji:'🌅' },
  { en:'Good afternoon!',     zh:'下午好！',       emoji:'☀️' },
  { en:'Good night!',         zh:'晚安！',         emoji:'🌙' },
  { en:'Thank you!',          zh:'谢谢你！',       emoji:'🙏' },
  { en:"You're welcome.",     zh:'不客气。',       emoji:'😊' },
  { en:'Sorry.',              zh:'对不起。',       emoji:'🥺' },
  { en:'Goodbye!',            zh:'再见！',         emoji:'👋' },
  { en:'See you!',            zh:'回头见！',       emoji:'🫶' },
  { en:'How are you?',        zh:'你好吗？',       emoji:'🙂' },
  { en:"I'm fine, thank you.",zh:'我很好，谢谢。', emoji:'😄' },
  { en:"I'm happy.",          zh:'我很开心。',     emoji:'😊' },
  { en:"I'm sad.",            zh:'我很难过。',     emoji:'😢' },
  { en:"I'm hungry.",         zh:'我饿了。',       emoji:'🍽️' },
  { en:"I'm thirsty.",        zh:'我渴了。',       emoji:'🥤' },
  { en:'I want water.',       zh:'我想喝水。',     emoji:'💧' },
  { en:'I like apples.',      zh:'我喜欢苹果。',   emoji:'🍎' },
  { en:'I love you.',         zh:'我爱你。',       emoji:'❤️' },
  { en:"What's your name?",   zh:'你叫什么名字？', emoji:'🤔' },
  { en:'My name is Amy.',     zh:'我叫艾米。',     emoji:'🧒' },
  { en:"Let's play!",         zh:'我们一起玩吧！', emoji:'🎈' },
  { en:"It's sunny today.",   zh:'今天晴天。',     emoji:'🌞' },
  { en:'Can I have cake?',    zh:'我可以吃蛋糕吗？',emoji:'🍰' },
];

/* ---------- 章节装配 ---------- */
const CHAPTERS = [
  {
    id:'letters', name:'字母 ABC', icon:'🔤', color:'#7c6cff', bg:'#ece9ff',
    desc:'26 个字母和它们的例词',
    lessons: LETTERS.map(l => ({ type:'letter', ...l })),
  },
  {
    id:'animals-colors', name:'动物和颜色', icon:'🐼', color:'#ff8a3d', bg:'#fff1e4',
    desc:'认识小动物，说出颜色',
    lessons: [
      ...GROUPS[0].items.map(it => ({ type:'word', group:GROUPS[0].group, ...it })),
      ...GROUPS[1].items.map(it => ({ type:'word', group:GROUPS[1].group, ...it })),
    ],
  },
  {
    id:'numbers-fruits', name:'数字和水果', icon:'🍓', color:'#ff5f8f', bg:'#ffe9f1',
    desc:'从 1 数到 10，认识甜甜的水果',
    lessons: [
      ...GROUPS[2].items.map(it => ({ type:'word', group:GROUPS[2].group, ...it })),
      ...GROUPS[3].items.map(it => ({ type:'word', group:GROUPS[3].group, ...it })),
    ],
  },
  {
    id:'body-family', name:'身体和家人', icon:'👨‍👩‍👧', color:'#12b886', bg:'#e4f9f0',
    desc:'指一指身体，认识家里人',
    lessons: [
      ...GROUPS[4].items.map(it => ({ type:'word', group:GROUPS[4].group, ...it })),
      ...GROUPS[5].items.map(it => ({ type:'word', group:GROUPS[5].group, ...it })),
    ],
  },
  {
    id:'food-weather', name:'食物和天气', icon:'🍰', color:'#f59f00', bg:'#fff7e0',
    desc:'说说吃的，看看天气',
    lessons: [
      ...GROUPS[6].items.map(it => ({ type:'word', group:GROUPS[6].group, ...it })),
      ...GROUPS[7].items.map(it => ({ type:'word', group:GROUPS[7].group, ...it })),
    ],
  },
  {
    id:'clothes-transport', name:'衣服和车车', icon:'👕', color:'#1c9cf0', bg:'#e6f4ff',
    desc:'穿什么，坐什么车',
    lessons: [
      ...GROUPS[8].items.map(it => ({ type:'word', group:GROUPS[8].group, ...it })),
      ...GROUPS[9].items.map(it => ({ type:'word', group:GROUPS[9].group, ...it })),
    ],
  },
  {
    id:'school-actions', name:'文具和动作', icon:'🎒', color:'#a06bff', bg:'#f2ecff',
    desc:'书包里的东西，一起动一动',
    lessons: [
      ...GROUPS[10].items.map(it => ({ type:'word', group:GROUPS[10].group, ...it })),
      ...GROUPS[11].items.map(it => ({ type:'word', group:GROUPS[11].group, ...it })),
    ],
  },
  {
    id:'sentences', name:'日常短句', icon:'💬', color:'#ff6b6b', bg:'#ffeceb',
    desc:'每天都能说的小句子',
    lessons: SENTENCES.map(s => ({ type:'sentence', ...s })),
  },
];

/* 每章课程总数（供说明/校验用） */
const TOTAL_LESSONS = CHAPTERS.reduce((n, c) => n + c.lessons.length, 0);
