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
