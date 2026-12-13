// 示例数据 —— 全部为示例内容（sample），非真实生成结果；费用数字为演示用示例数值。
// 项目名与题材借自 ArcReel README 的公开案例《入职地府后投诉鬼都是我老客户》，其余人物与文案为编写的示例。
window.SAMPLE = {
  projects: [
    {
      slug: "diyu-complaint",
      name: "《入职地府后投诉鬼都是我老客户》",
      mode: "drama", // drama | narration | ad
      modeLabel: "剧情演绎 16:9",
      ratio: "横屏 16:9",
      style: "国漫厚涂 · 暗色地府美学",
      episodeDuration: "90 秒",
      episodes: [
        { n: 1, title: "第 1 集 · 入职第一天", status: "制作中", progress: 0.8 },
        { n: 2, title: "第 2 集 · 第一个投诉", status: "草稿", progress: 0.1 },
        { n: 3, title: "第 3 集 · 判官的难处", status: "草稿", progress: 0.0 },
      ],
      estimate: 3.2, // 预估（当前脚本），示例数值
      used: 1.86,    // 实际用量，示例数值
    },
    {
      slug: "huqiangbei-walk",
      name: "《沉浸式逛深圳华强北》（示例）",
      mode: "narration",
      modeLabel: "旁白/解说 9:16",
      ratio: "竖屏 9:16",
      style: "实拍感 · 高饱和街拍",
      episodeDuration: "60 秒",
      episodes: [{ n: 1, title: "第 1 集", status: "已完成", progress: 1 }],
      estimate: 1.4,
      used: 1.32,
    },
    {
      slug: "earbuds-ad",
      name: "「云雀 TWS 耳机」带货短片（示例商品）",
      mode: "ad",
      modeLabel: "广告/带货 16:9",
      ratio: "横屏 16:9",
      style: "产品特写 · 干净棚拍",
      episodeDuration: "45 秒",
      episodes: [{ n: 1, title: "主片", status: "草稿", progress: 0.05 }],
      estimate: 2.1,
      used: 0,
    },
  ],

  // ===== 内容类型（可扩充）=====
  // 决定预设比例 / 画风 / 时长 / 资产线索；配合故事线模板即可生成镜头骨架。
  contentTypes: [
    {
      id: "drama", label: "剧情演绎", badge: "剧情演绎 16:9",
      desc: "角色对话与剧情推动画面。适合小说改编等故事型内容。",
      briefSample: "陈默猝死后来到地府，发现连阴间也要走客服流程。他入职「投诉受理科」，发现来投诉的鬼全是自己生前的老客户……（示例创作灵感）",
      ratio: "16:9", duration: "90 秒", style: "国漫厚涂 · 暗色地府美学",
      defaultStructure: "general",
      assets: {
        characters: [{ id: "c1", name: "主角（示例）", role: "主角", desc: "按你的设定生成的主角形象。" }],
        scenes: [{ id: "s1", name: "主场景（示例）", role: "主场景", desc: "故事主要发生的场景。" }],
        props: [{ id: "p1", name: "关键道具（示例）", role: "关键道具", desc: "推动剧情的道具。" }],
      },
    },
    {
      id: "narration", label: "旁白/解说", badge: "旁白/解说 9:16",
      desc: "一条旁白贯穿整集，画面跟随旁白推进。适合解说、纪实与知识类内容。",
      briefSample: "一条旁白带你看完今天的主题：开场先给结论，中段用三个现场细节撑住，结尾提醒下一步要看什么。（示例创作灵感）",
      ratio: "9:16", duration: "60 秒", style: "实拍感 · 高饱和街拍",
      defaultStructure: "general",
      assets: {
        characters: [{ id: "c1", name: "出镜讲述者（示例）", role: "旁白", desc: "出镜讲解的讲述者形象。" }],
        scenes: [{ id: "s1", name: "外景街道（示例）", role: "主场景", desc: "跟拍旁白推进的外景。" }],
        props: [{ id: "p1", name: "资料卡（示例）", role: "信息道具", desc: "知识点补充用的图卡。" }],
      },
    },
    {
      id: "ad", label: "广告/带货", badge: "广告/带货 16:9",
      desc: "单条成片，按目标总时长规划分镜，每个分镜带口播文案。适合带货与创意短片。",
      briefSample: "先用一个具体痛点开场，30 秒讲清产品怎么解决，最后给一个限时行动与风险提示。（示例创作灵感）",
      ratio: "16:9", duration: "45 秒", style: "产品特写 · 干净棚拍",
      defaultStructure: "review",
      assets: {
        characters: [{ id: "c1", name: "出镜主播（示例）", role: "主角", desc: "带货口播的主播形象。" }],
        scenes: [{ id: "s1", name: "棚拍台（示例）", role: "主场景", desc: "干净的产品棚拍场景。" }],
        props: [{ id: "p1", name: "商品本体（示例）", role: "关键道具", desc: "主角商品。" }],
      },
    },
    {
      id: "stock", label: "股票评论", badge: "股评 9:16",
      desc: "行情 → 板块 → 基本面 → 技术面 → 催化剂 → 风险 → 情景 → 结论。适合每日收评、个股深度。",
      briefSample: "今日港股收评：恒指走势、板块轮动、资金流向、三个容易被忽略的风险，最后给纪律提醒。（示例创作灵感）",
      ratio: "9:16", duration: "60 秒", style: "财经新闻台风格 · 数据图表",
      defaultStructure: "opinion",
      assets: {
        characters: [
          { id: "c1", name: "主讲分析师（示例）", role: "主角 · 出镜口播", desc: "西装出镜的分析师形象。" },
          { id: "c2", name: "栏目主持（示例）", role: "配角", desc: "负责开场与总结的栏目主持。" },
        ],
        scenes: [
          { id: "s1", name: "财经直播间（示例）", role: "主场景", desc: "深色调直播间，背景是行情墙。" },
          { id: "s2", name: "数据看板（示例）", role: "过场", desc: "K 线与成交量图表界面。" },
        ],
        props: [
          { id: "p1", name: "K 线走势图（示例）", role: "关键道具", desc: "图表讲解段落的分镜素材。" },
          { id: "p2", name: "财报文件（示例）", role: "证据道具", desc: "基本面段落引用的财报截图。" },
        ],
      },
    },
    {
      id: "horse", label: "赛马评论", badge: "马评 9:16",
      desc: "赛事概览 → 排位 → 步速 → 往绩 → 赔率 → 关键变数 → 策略 → 结论。适合赛前贴士、赛后复盘。",
      briefSample: "周六第三场赛前贴士：排位与步速、往绩与配磅、赔率变化与关键变数，最后给策略与风险声明。（示例创作灵感）",
      ratio: "9:16", duration: "75 秒", style: "赛马转播图表 · 实况数据",
      defaultStructure: "race",
      assets: {
        characters: [
          { id: "c1", name: "赛马主持（示例）", role: "主角 · 出镜", desc: "西装的赛事主持形象。" },
          { id: "c2", name: "马迷视角（示例）", role: "配角", desc: "看台观众视角的过场素材。" },
        ],
        scenes: [
          { id: "s1", name: "赛场看台（示例）", role: "主场景", desc: "绿色跑道与看台。" },
          { id: "s2", name: "直播数据图（示例）", role: "过场", desc: "排位表与同步速图。" },
        ],
        props: [
          { id: "p1", name: "赔率表（示例）", role: "关键道具", desc: "赔率与市场情绪段落使用。" },
          { id: "p2", name: "马匹档案（示例）", role: "证据道具", desc: "往绩、血统与骑练组合。" },
        ],
      },
    },
    {
      id: "custom", label: "自定义内容类型", badge: "自定义",
      desc: "自己命名内容类型（例如「美股收评」「六合彩推介」），再选一个故事线模板，系统即刻生成镜头骨架。",
      briefSample: "自己写内容焦点与故事线；示例：美股收评 / 六合彩推介 / 新品开箱。（示例创作灵感）",
      ratio: "16:9", duration: "60 秒", style: "自定义 · 通用示例画风",
      defaultStructure: "general",
      assets: {
        characters: [{ id: "c1", name: "出镜主持（示例）", role: "主角", desc: "按你填的内容类型生成。" }],
        scenes: [{ id: "s1", name: "主场景（示例）", role: "主场景", desc: "按你填的内容类型生成。" }],
        props: [{ id: "p1", name: "关键道具（示例）", role: "关键道具", desc: "按你填的内容类型生成。" }],
      },
    },
  ],

  // ===== 故事线模板（可扩充）=====
  // 8 个镜头的骨架；{subject} 会替换成你填的内容焦点 / 项目名。
  structures: [
    {
      id: "general", label: "通用叙事线", desc: "开场切入 → 背景 → 转折 → 高潮 → 收尾",
      beats: [
        { label: "开场切入", desc: "用一个具体场景切入{subject}，第一句就讲最值得留意的一点。" },
        { label: "背景与现状", desc: "交代{subject}的背景与现状，给观众一个共同起点。" },
        { label: "核心议题", desc: "点出{subject}真正的核心矛盾或最值得拆解的问题。" },
        { label: "证据与细节", desc: "用具体细节、数字或场景做支撑，让论点站得住。" },
        { label: "转折", desc: "加入转折或相反证据，避免单向灌输。" },
        { label: "反面与风险", desc: "讲清楚坏处与风险边界，建立可信度。" },
        { label: "结论与判断", desc: "收拢论点，讲出结论与看法（示例）。" },
        { label: "收尾与行动", desc: "用一句总结或行动提示收尾，方便观众记住重点。" },
      ],
    },
    {
      id: "opinion", label: "观点评论线", desc: "结论先行 → 事實 → 解讀 → 風險 → 紀律",
      beats: [
        { label: "结论先行", desc: "开场 5 秒直接讲结论：对{subject}的判断是什么。" },
        { label: "今日焦点", desc: "列出{subject}最关键的两三件事，帮观众建立议程。" },
        { label: "关键事实", desc: "围绕{subject}逐条摆事实与数字，先不加入判断，建立可信度。" },
        { label: "亮点解读", desc: "解读{subject}背后的含义，讲出市场通常忽略的一点。" },
        { label: "风险与分歧", desc: "讲{subject}的反面情景与市场分歧，标明不确定的地方。" },
        { label: "多方观点", desc: "对照两种对{subject}的看法，讲出自己偏向哪边及原因。" },
        { label: "结论与纪律", desc: "给出{subject}的结论、操作纪律与下一次要留意的指标。" },
        { label: "收尾", desc: "用一句总结{subject}收尾，方便观众收藏与转发。" },
      ],
    },
    {
      id: "data", label: "数据拆解线", desc: "总览 → 分項 → 趨勢 → 對比 → 情景",
      beats: [
        { label: "数据总览", desc: "一屏讲清{subject}的整体状态与今日变化。" },
        { label: "分项指标", desc: "拆成两三个关键指标逐个讲，画面配对应图表。" },
        { label: "趋势线", desc: "拉时间线看趋势与拐点，点出关键日期。" },
        { label: "同业对比", desc: "同类对象横向对比，讲出相对强弱。" },
        { label: "资金与情绪", desc: "讲资金流向与市场情绪，说明短期压力来源。" },
        { label: "风险提示", desc: "列明数据背后的盲点与风险，不要只讲好。" },
        { label: "情景分析", desc: "牛、基准、熊三个情景，配对应数字区间。" },
        { label: "结论", desc: "用数字总结一句结论与后续要追踪的指标。" },
      ],
    },
    {
      id: "race", label: "赛事分析线", desc: "概览 → 排位 → 步速 → 賠率 → 策略",
      beats: [
        { label: "赛事概览", desc: "一句讲清今日赛事与{subject}的背景。" },
        { label: "排位与骑师", desc: "讲{subject}的排位、骑师、练马师配搭与大热门形势。" },
        { label: "步速与场地", desc: "分析{subject}的步速预测与场地条件对赛果的影响。" },
        { label: "往绩与近况", desc: "用{subject}的往绩、近三场状态与伤停做支撑。" },
        { label: "赔率与市场", desc: "讲{subject}的赔率变化反映了市场什么预期。" },
        { label: "关键变数", desc: "点出一两个真正会改变{subject}赛果的变数。" },
        { label: "策略与选择", desc: "与{subject}相关的下注或观看策略与取舍。" },
        { label: "结论", desc: "一句讲晒{subject}最值得留意的一场与理由。" },
      ],
    },
    {
      id: "review", label: "产品评测线", desc: "开箱 → 功能 → 實測 → 對比 → 建議",
      beats: [
        { label: "开箱外观", desc: "第一镜头直接给{subject}的外观第一印象。" },
        { label: "核心功能", desc: "逐个示范最常用的功能，讲清楚解决什么问题。" },
        { label: "使用场景", desc: "用真实使用场景示范，看流程顺不顺。" },
        { label: "数据实测", desc: "用可量化的测试结果支持评价。" },
        { label: "同类对比", desc: "同价位同类产品对比，讲出差异。" },
        { label: "优缺点", desc: "讲优点也讲缺点，不做过度宣传。" },
        { label: "购买建议", desc: "给出适合哪些人、哪些人不适合的建议。" },
        { label: "收尾", desc: "一句总结加行动提示收尾。" },
      ],
    },
    {
      id: "news", label: "新闻速递线", desc: "要聞 → 時間線 → 說法 → 現場 → 反應 → 展望",
      beats: [
        { label: "突发要闻", desc: "开场直接讲{subject}发生了什么。" },
        { label: "事件时间线", desc: "用时间线还原事情经过。" },
        { label: "官方说法", desc: "引述官方或当事方说法，清楚标明出处。" },
        { label: "现场画面", desc: "用现场画面素材交代环境与影响范围。" },
        { label: "市场反应", desc: "讲市场与社群的即时反应。" },
        { label: "影响分析", desc: "分析对不同持份者的影响。" },
        { label: "后续展望", desc: "讲下一步要留意什么、何时再更新。" },
        { label: "收尾", desc: "一句总结收尾。" },
      ],
    },
  ],

  // 角色 / 场景 / 道具（示例）：一致性通过「资产图 + 版本历史 + 跨镜头引用」体现
  assets: {
    characters: [
      { id: "c1", name: "陈默（示例主角）", type: "character", role: "主角 · 投诉受理科新人", sheet: 3, refs: 6, derived: false, desc: "黑发青年，地府工装马甲，挂着工牌，神态疲惫但嘴硬。" },
      { id: "c2", name: "崔判官（示例）", type: "character", role: "配角 · 判官", sheet: 2, refs: 4, derived: false, desc: "紫袍老者，手持生死簿，表情严肃。" },
      { id: "c3", name: "判官·怒（示例）", type: "character", role: "衍生角色", sheet: 0, refs: 0, derived: true, owner: "崔判官（示例）", desc: "崔判官动怒状态，衍生自本体，沿用描述，资产图待生成。" },
    ],
    scenes: [
      { id: "s1", name: "地府大堂（示例）", type: "scene", role: "主场景", sheet: 2, refs: 5, derived: false, desc: "幽绿灯火的大堂，排队鬼众蜿蜒，投诉窗口挂着旧式号牌。" },
      { id: "s2", name: "轮回走廊（示例）", type: "scene", role: "过场", sheet: 1, refs: 2, derived: false, desc: "转轮灯影的长廊，雾气贴地。" },
    ],
    props: [
      { id: "p1", name: "阎王印（示例）", type: "prop", role: "关键道具", sheet: 1, refs: 3, derived: false, desc: "青铜方印，印钮为獬豸。" },
      { id: "p2", name: "售后登记簿（示例）", type: "prop", role: "笑点道具", sheet: 1, refs: 2, derived: false, desc: "厚得像砖头的登记簿，贴满便利贴。" },
    ],
  },

  // 第 1 集脚本时间线：8 个分镜（示例），其中 2 个待生成视频
  storyboard: [
    { id: "0101", dur: 8, status: "done", prompt: true, desc: "航拍推进：幽绿灯火的地府大堂，鬼众排队蜿蜒到画面外。", refs: [["s1", "scene"]] },
    { id: "0102", dur: 10, status: "done", prompt: true, desc: "陈默抱着纸箱走进大堂，抬头看见「投诉受理科」的旧木牌。", refs: [["c1", "character"], ["s1", "scene"]] },
    { id: "0103", dur: 9, status: "done", prompt: true, desc: "崔判官把阎王印拍在桌上：新来的，先把这批投诉清完。", refs: [["c2", "character"], ["p1", "prop"], ["s1", "scene"]] },
    { id: "0104", dur: 8, status: "done", prompt: true, desc: "特写：陈默翻开售后登记簿，便利贴哗啦啦掉了一地。", refs: [["c1", "character"], ["p2", "prop"]] },
    { id: "0105", dur: 11, status: "done", prompt: true, desc: "蒙太奇：陈默在窗口间来回接单，鬼众的怨气化作弹幕飘过。", refs: [["c1", "character"], ["s1", "scene"]] },
    { id: "0106", dur: 9, status: "done", prompt: true, desc: "走廊过场：轮回灯影扫过陈默疲惫的脸，他咬牙一笑。", refs: [["c1", "character"], ["s2", "scene"]] },
    { id: "0107", dur: 10, status: "pending", prompt: true, desc: "高潮：陈默举起登记簿宣布「今日投诉，全部清零」，满堂寂静。", refs: [["c1", "character"], ["p2", "prop"], ["s1", "scene"]] },
    { id: "0108", dur: 11, status: "pending", prompt: true, desc: "收尾：崔判官动怒起身，镜头推向阎王印，切黑。", refs: [["c2", "character"], ["c3", "character"], ["p1", "prop"]] },
  ],

  // 批量生成档位（示例数值；真实价格取决于项目里配置的供应商与模型）
  tiers: [
    { unit: "0107", method: "图生视频（分镜图作起始画面）", duration: "5 秒", res: "768P", cost: 0.4 },
    { unit: "0108", method: "图生视频（分镜图作起始画面）", duration: "5 秒", res: "768P", cost: 0.4 },
  ],

  edit: {
    timeline: "完整版",
    clips: 8,
    totalSec: 76,
    author: "ArcReel Agent",
    updated: "刚刚修改",
    // 片段宽度按时长比例（总 76s，模拟时间线视图）
    videoClips: [
      { id: "0101", w: 8, hue: 20 },
      { id: "0102", w: 10, hue: 60 },
      { id: "0103", w: 9, hue: 100 },
      { id: "0104", w: 8, hue: 150 },
      { id: "0105", w: 11, hue: 200 },
      { id: "0106", w: 9, hue: 250 },
      { id: "0107", w: 10, hue: 290 },
      { id: "0108", w: 11, hue: 330 },
    ],
    narration: [
      { text: "旁白 01–04", w: 35 },
      { text: "旁白 05–08", w: 65 },
    ],
    bgm: [{ text: "BGM · 地府加班布鲁斯（示例）", w: 100 }],
    subtitleLine: "陈默：今日投诉，全部清零！",
  },
};
