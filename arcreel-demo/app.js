/* ArcReel 可点击原型 —— 逻辑层：hash 路由 + 视图渲染 + 模拟交互
   所有数据为示例（见 data.js）；生成任务、费用、渲染均为界面模拟，不调用任何 API。
   v4：故事线模板化（内容类型 × 故事线模板）、修 4 个会 break 的 bug、内部输入统一 escape。 */
(function () {
  "use strict";
  window.__protoVer = "v5-flexible-storyline";

  var S = window.SAMPLE;
  var STORE_KEY = "arcreel.proto.v5";   // 只存本浏览器，不上网
  var state = {
    active: "diyu-complaint",   // 当前工作区 slug
    scaffold: null,              // 向导新建的项目（生成的工作区数据）
    gen: { "0107": "pending", "0108": "pending" }, // pending | running | done
    genProgress: {},
    used: S.projects[0].used,   // 实际用量（示例数值）
    nextStep: "video",          // video | edit
    render: { kind: "final", version: 1, status: "current", narr: "with", burn: true },
    wizard: { type: "drama", structure: "general", ratio: "16:9", customLabel: "", customBeats: null },
  };

  // 新建项目存 localStorage，刷新后仍可打开（纯前端示例，不发任何请求）
  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ scaffold: state.scaffold }));
    } catch (e) { /* 隐私模式或存储已满：保持内存状态，原型照跑 */ }
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (data && data.scaffold && data.scaffold.project && data.scaffold.project.slug) {
        state.scaffold = data.scaffold;
      }
    } catch (e) { /* 忽略损坏的存档 */ }
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) { return "¥" + (Math.round(Number(n || 0) * 100) / 100).toFixed(2); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-show"); }, 3400);
  }
  window.__protoToast = toast; // 供浏览器控制台演示用

  /* ---------- 路由 ---------- */
  // 内容类型 / 故事线模板：新建项目时选「类型 × 模板」，系统即刻生成镜头骨架
  function typeById(id) {
    for (var i = 0; i < S.contentTypes.length; i++) if (S.contentTypes[i].id === id) return S.contentTypes[i];
    return S.contentTypes[0];
  }
  function structureById(id) {
    for (var i = 0; i < S.structures.length; i++) if (S.structures[i].id === id) return S.structures[i];
    return S.structures[0];
  }
  function fillTemplate(tpl, vars) {
    return String(tpl == null ? "" : tpl).replace(/\{(\w+)\}/g, function (m, k) {
      return vars && vars[k] != null ? vars[k] : m;
    });
  }
  /* ---------- 自定义故事线：模板可以照用，也可以直接改写 ---------- */
  function beatsToText(beats) {
    return (beats || []).map(function (b) { return b.label + "：" + b.desc; }).join("\n");
  }
  function parseBeats(text) {
    var out = [];
    String(text == null ? "" : text).split(/\r?\n/).forEach(function (line) {
      var s = line.trim();
      if (!s) return;
      var idx = s.search(/[：:]/);
      var label = idx > 0 ? s.slice(0, idx).trim() : "";
      var desc = idx > 0 ? s.slice(idx + 1).trim() : s;
      if (!desc) return;
      out.push({ label: label || ("镜头 " + (out.length + 1)), desc: desc });
    });
    return out.slice(0, 12);
  }
  function customBeatsValid() {
    var cb = state.wizard.customBeats;
    return !!(cb && cb.length >= 3);
  }
  function activeStructure() {
    var base = structureById(state.wizard.structure);
    if (customBeatsValid()) {
      return { id: base.id + "-custom", label: "自定义故事线（改自「" + base.label + "」）", beats: state.wizard.customBeats };
    }
    return base;
  }
  function fillBeatsEditor(draft) {
    var ta = $("#w-beats");
    if (!ta) return;
    ta.value = draft ? beatsToText(draft) : beatsToText(structureById(state.wizard.structure).beats);
  }
  function fmtTime(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function allProjects() {
    return state.scaffold ? S.projects.concat([state.scaffold.project]) : S.projects.slice();
  }
  function workspaceFor(slug) {
    if (state.scaffold && state.scaffold.project.slug === slug) return state.scaffold;
    if (slug === S.projects[0].slug) {
      return { project: S.projects[0], storyboard: S.storyboard, tiers: S.tiers, assets: S.assets, edit: S.edit };
    }
    return null;
  }
  function workspace() { return workspaceFor(state.active) || workspaceFor(S.projects[0].slug); }
  function project() { return workspace().project; }
  function projectName() { return project().name; }
  function storyboard() { return workspace().storyboard; }
  function tiers() { return workspace().tiers; }
  function assetsOf() { return workspace().assets; }
  function editOf() { return workspace().edit; }
  function genStatus(s) { return state.gen[s.id] || s.status; }
  function totalSec() {
    return storyboard().reduce(function (a, s) { return a + s.dur; }, 0);
  }

  function parseHash() {
    var h = location.hash.replace(/^#/, "") || "/app/projects";
    var q = {};
    var qi = h.indexOf("?");
    if (qi >= 0) {
      h.slice(qi + 1).split("&").forEach(function (kv) {
        var p = kv.split("=");
        q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || "");
      });
      h = h.slice(0, qi);
    }
    var parts = h.split("/").filter(Boolean);
    return { parts: parts, query: q };
  }

  function nav(to) { location.hash = to; }

  var wsTabs = [
    ["", "项目概览"], ["episodes", "分集"], ["characters", "角色"],
    ["scenes", "场景"], ["props", "道具"],
  ];
  function wsNav(active) {
    var slug = esc(project().slug);
    return '<nav class="ws-nav" aria-label="工作区导航">' + wsTabs.map(function (t) {
      var href = "#/app/projects/" + slug + (t[0] ? "/" + t[0] : "");
      return '<a href="' + href + '" class="' + (t[0] === active ? "is-active" : "") + '">' + t[1] + "</a>";
    }).join("") + "</nav>";
  }

  function crumb(items) {
    $("#breadcrumb").innerHTML = items.map(function (it, i) {
      var last = i === items.length - 1;
      return (i ? '<span class="sep">/</span>' : "") + (last ? "<b>" + esc(it) + "</b>" : "<span>" + esc(it) + "</span>");
    }).join("");
    $$(".side-nav a").forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-nav") === (items[0] === "项目" ? "projects" : items[0] === "资产库" ? "assets" : ""));
    });
  }

  /* ---------- 视图：项目大厅 ---------- */
  function viewLobby() {
    crumb(["项目"]);
    var cards = allProjects().map(function (p) {
      var eps = p.episodes.map(function (e) {
        return '<span class="ep-mini">' + esc(e.title.split(" · ")[0]) + " · " + esc(e.status) + "</span>";
      }).join("");
      var isActive = p.slug === state.active && !!workspaceFor(p.slug);
      return (
        '<article class="card project-card" data-action="open-project" data-slug="' + esc(p.slug) + '" tabindex="0" role="link" aria-label="打开项目 ' + esc(p.name) + '">' +
          '<div class="project-card-top"><span class="project-name">' + esc(p.name) + "</span>" +
          '<span class="mode-badge' + (p.mode === "narration" ? " narration" : "") + '">' + esc(p.modeLabel) + "</span></div>" +
          '<div class="project-meta"><span class="chip">画风 · ' + esc(p.style) + '</span><span class="chip">单集目标 ' + esc(p.episodeDuration) + "</span>" +
          (p.structureLabel ? '<span class="chip">故事线 · ' + esc(p.structureLabel) + "</span>" : "") + "</div>" +
          '<div class="eps-track">' + eps + "</div>" +
          '<div class="project-stats">' +
            '<span class="pstat">集数<b class="num">' + p.episodes.length + "</b></span>" +
            '<span class="pstat">预估（当前脚本）<b class="num">' + money(p.estimate) + '</b></span>' +
            '<span class="pstat">实际用量<b class="num">' + money(isActive ? state.used : p.used) + "</b></span>" +
          "</div>" +
        "</article>"
      );
    }).join("");
    $("#content").innerHTML =
      '<div class="view">' +
        '<div class="view-head"><div><h1 class="view-title">项目</h1>' +
        '<p class="view-sub">内容类型可扩展：剧情、旁白、广告、股票评论、赛马评论，或自定义类型 · 全部为示例数据。</p></div>' +
        '<button class="btn btn-primary" data-action="open-wizard">＋ 新建项目</button></div>' +
        '<div class="lobby-grid">' + cards + "</div>" +
        '<p class="start-hint">点击右上角「新建项目」或「导入 ZIP」开始创作 · 本页数据均为示例</p>' +
      "</div>";
  }

  /* ---------- 视图：资产库 / 设置（未建） ---------- */
  function viewLibrary() {
    crumb(["资产库"]);
    $("#content").innerHTML =
      '<div class="view"><div class="view-head"><div><h1 class="view-title">资产库</h1>' +
      '<p class="view-sub">跨项目复用的角色、场景与道具</p></div></div>' +
      '<div class="card stub"><h3>资产库还是空的（原型未建）</h3>' +
      '<p>可以在项目里点「加入资产库」，或直接在这里新建。本原型只演示项目内的角色 / 场景 / 道具一致性。</p></div></div>';
  }
  function viewSettings() {
    crumb(["设置"]);
    $("#content").innerHTML =
      '<div class="view"><div class="view-head"><div><h1 class="view-title">设置</h1>' +
      '<p class="view-sub">原型未建 · 真实产品在此配置 ArcReel Agent 以及文本、图像、视频和配音能力</p></div></div>' +
      '<div class="card stub"><h3>此处未建</h3><p>静态原型只演示创作主流程，不包含供应商配置。</p></div></div>';
  }

  /* ---------- 视图：项目概览 ---------- */
  function wfRows() {
    var sb = storyboard();
    var doneCount = sb.filter(function (s) { return genStatus(s) === "done"; }).length;
    var genDone = doneCount === sb.length;
    var videoStatus = genDone ? ("全部 " + sb.length + " 个已生成") : ("共 " + sb.length + " 个，已生成 " + doneCount + " 个");
    var dot = function (ok) { return '<span class="dot ' + (ok ? "dot-good" : "dot-warn") + '"></span>'; };
    return [
      ["创作灵感与商品", "已填写", true],
      ["集原文", "有集原文", true],
      ["脚本规划", "已确认", true],
      ["正式脚本", sb.length + " 个分镜 · 共 " + totalSec() + " 秒", true],
      ["提示词", "都已编写", true],
      ["资产图", "本集引用的资产都有资产图", true],
      ["分镜图", "全部 " + sb.length + " 个已生成", true],
      ["旁白配音", "全部 " + sb.length + " 个已生成", true],
      ["视频", videoStatus, genDone],
      ["剪辑", "1 条剪辑时间线", true],
    ].map(function (r) {
      return '<div class="wf-row"><span class="wf-name">' + r[0] + '</span>' +
        '<span class="wf-status" id="wf-video-status">' + dot(r[2]) + esc(r[1]) + "</span></div>";
    }).join("");
  }

  function viewOverview() {
    var p = project();
    crumb(["项目", projectName()]);
    var modeLabel = p.typeLabel || p.modeLabel;
    var ratioLabel = p.ratio;
    var nextBtn = state.nextStep === "video"
      ? '<button class="btn btn-sm btn-primary" data-action="goto-timeline">生成 2 段视频…</button>'
      : '<button class="btn btn-sm btn-primary" data-action="goto-edit">剪辑</button>';
    $("#content").innerHTML =
      '<div class="view">' + wsNav("") +
        '<div class="view-head"><div><h1 class="view-title">' + esc(projectName()) + '</h1>' +
        '<p class="view-sub">项目概览 · 制作进度（示例数据）</p></div></div>' +
        '<div class="overview-grid">' +
          '<div class="card wf-panel"><h3>制作进度 <span class="muted" style="font-weight:400;font-size:12.5px">· 第 1 集</span></h3>' +
            '<p class="hint">下一步：' + (state.nextStep === "video" ? "生成 2 段视频" : "剪辑成片") + '</p>' +
            '<div class="wf-rows" id="wf-rows">' + wfRows() + "</div>" +
            '<div class="wf-row"><span class="wf-name"></span><span class="wf-status"></span><span class="wf-action">' + nextBtn + "</span></div>" +
          "</div>" +
          '<div class="side-cards">' +
            '<div class="card info-card"><h4>项目信息</h4>' +
              '<div class="kv"><span class="k">创作类型</span><span>' + esc(modeLabel) + "</span></div>" +
              '<div class="kv"><span class="k">故事线模板</span><span>' + esc(p.structureLabel || "通用叙事线") + "</span></div>" +
              '<div class="kv"><span class="k">画面比例</span><span>' + esc(ratioLabel) + "</span></div>" +
              '<div class="kv"><span class="k">单集目标时长</span><span class="num">' + esc(p.episodeDuration) + "</span></div>" +
              '<div class="kv"><span class="k">画风</span><span>' + esc(p.style) + "</span></div>" +
            "</div>" +
            '<div class="card info-card"><h4>费用（示例数值，真实取决于所配置的供应商与模型）</h4>' +
              '<div class="cost-row"><span class="k muted">预估（当前脚本）</span><span class="num cost-big">' + money(p.estimate) + "</span></div>" +
              '<div class="cost-row"><span class="k muted">实际用量 · 第 1 集</span><span class="num" id="used-cost">' + money(state.used) + "</span></div>" +
              '<p class="hint">生成前看预估，调用后看实际用量；重新生成会再次向供应商计费。</p>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>";
  }

  /* ---------- 视图：资产（角色/场景/道具） ---------- */
  function assetGrid(list, type) {
    return '<div class="asset-grid">' + list.map(function (a) {
      var sheetTag = a.sheet > 0
        ? '<span class="tag">资产图 v' + a.sheet + " · 最新</span>"
        : '<span class="tag tag-pending">资产图待生成</span>';
      var derTag = a.derived ? '<span class="tag tag-derivative">衍生 · ' + esc(a.owner) + "</span>" : "";
      return (
        '<article class="card asset-card" data-action="open-asset" data-id="' + esc(a.id) + '" tabindex="0">' +
          '<div class="asset-thumb ' + type + '">资产图（示例占位图）</div>' +
          '<div class="asset-body">' +
            '<span class="asset-name">' + esc(a.name) + " " + derTag + "</span>" +
            '<span class="muted" style="font-size:12px">' + esc(a.role) + "</span>" +
            sheetTag +
            '<div class="asset-meta"><span>被 <b class="num">' + a.refs + "</b> 个分镜引用</span><span>生成历史 v1–v" + Math.max(a.sheet, 1) + "</span></div>" +
          "</div>" +
        "</article>"
      );
    }).join("") + "</div>";
  }

  function assetDetail(a) {
    if (!a) return "";
    var impact = "重新生成后，用到它的 " + a.refs + " 张分镜图、" + a.refs + " 段视频会转为过期。";
    return (
      '<section class="card asset-detail" id="asset-detail">' +
        '<div class="asset-detail-head"><div><h3 style="margin:0;font-size:15px">' + esc(a.name) +
        ' <span class="chip chip-' + a.type + '">' + ({ character: "角色", scene: "场景", prop: "道具" }[a.type]) + "</span></h3>" +
        '<p class="hint">' + esc(a.desc) + "</p></div>" +
        '<div><button class="btn btn-sm" data-action="regen-asset">重新生成资产图</button></div></div>' +
        '<div class="history">' +
          '<div class="history-item is-current"><b class="num">v' + Math.max(a.sheet, 1) + '</b> 当前版本 · 刚刚生成 · ArcReel Agent<div class="muted">跨镜头复用：引用它的分镜共用这张资产图，保证角色 / 场景 / 道具在镜头间一致。</div></div>' +
          '<div class="history-item"><b class="num">v' + Math.max(a.sheet - 1, 1) + '</b> 上一版本 · 可对比、可回滚</div>' +
          '<div class="history-item"><b class="num">v1</b> 首次生成</div>' +
        "</div>" +
        (a.derived ? '<p class="hint warn-hint">衍生资产图待生成：生成衍生图需要本体资产图，也可以直接上传。</p>'
                   : '<p class="hint">' + esc(impact) + '（原型演示，不会真的重新生成）</p>') +
      "</section>"
    );
  }

  function viewAssets(tab) {
    var p = project();
    crumb(["项目", projectName(), { characters: "角色", scenes: "场景", props: "道具" }[tab]]);
    var list = assetsOf()[tab];
    var openId = viewAssets._open;
    var open = list.filter(function (a) { return a.id === openId; })[0];
    var tabs = [["characters", "角色"], ["scenes", "场景"], ["props", "道具"]].map(function (t) {
      return '<button class="btn btn-sm ' + (t[0] === tab ? "btn-primary" : "") + '" data-action="asset-tab" data-tab="' + t[0] + '">' + t[1] + "</button>";
    }).join("");
    $("#content").innerHTML =
      '<div class="view">' + wsNav(tab) +
        '<div class="view-head"><div><h1 class="view-title">' + ({ characters: "角色", scenes: "场景", props: "道具" }[tab]) + '</h1>' +
        '<p class="view-sub">跨镜头复用参考素材，保留生成历史以便对比与回滚 · 点击卡片查看一致性与历史（示例）</p></div>' +
        '<div class="asset-tabs">' + tabs + "</div></div>" +
        assetGrid(list, tab.replace(/s$/, "")) +
        assetDetail(open) +
      "</div>";
  }

  /* ---------- 视图：分集 ---------- */
  function viewEpisodes() {
    var p = project();
    crumb(["项目", projectName(), "分集"]);
    var rows = p.episodes.map(function (e) {
      var cls = e.status === "制作中" ? "status-running" : e.status === "已完成" ? "status-good" : "status-warn";
      return '<div class="card ep-row" data-action="open-episode" tabindex="0" role="link" aria-label="打开第 ' + e.n + ' 集">' +
        '<span class="ep-num num">第 ' + e.n + " 集</span>" +
        '<span class="ep-desc">' + esc(e.title.split(" · ")[1] || "") + "</span>" +
        '<span class="status-line ' + cls + '"><span class="dot ' + (e.status === "制作中" ? "dot-running" : e.status === "已完成" ? "dot-good" : "dot-muted") + '"></span>' + esc(e.status) + "</span>" +
        '<span class="muted num" style="font-size:12px">' + Math.round(e.progress * 100) + "%</span>" +
      "</div>";
    }).join("");
    $("#content").innerHTML =
      '<div class="view">' + wsNav("episodes") +
        '<div class="view-head"><div><h1 class="view-title">分集</h1>' +
        '<p class="view-sub">任何内容类型都先确认脚本规划，再逐集制作（示例）</p></div></div>' +
        '<div class="ep-list">' + rows + "</div>" +
      "</div>";
  }

  /* ---------- 视图：第 1 集 · 脚本时间线（分镜） ---------- */
  function sbRow(s) {
    var st = state.gen[s.id] || s.status;
    var nameMap = {};
    ["characters", "scenes", "props"].forEach(function (k) {
      (assetsOf()[k] || []).forEach(function (a) { nameMap[a.id] = a.name; });
    });
    var refs = s.refs.map(function (r) {
      return '<span class="chip chip-' + esc(r[1]) + '">@' + esc(nameMap[r[0]] || r[0]) + "</span>";
    }).join("");
    var side;
    if (st === "running") {
      side = '<span class="status-line status-running"><span class="dot dot-running"></span>生成中</span>' +
             '<span class="task-chip task-running">视频</span>' +
             '<div class="progress"><i style="width:' + (state.genProgress[s.id] || 0) + '%"></i></div>';
    } else if (st === "done") {
      side = '<span class="status-line status-good"><span class="dot dot-good"></span>已生成视频</span>' +
             '<span class="task-chip task-done">已完成</span><span class="num">' + s.dur + " 秒 · 768P</span>";
    } else {
      side = '<span class="status-line status-warn"><span class="dot dot-warn"></span>待生成</span>' +
             '<span class="num">' + s.dur + " 秒 · 图生视频</span>";
    }
    return '<div class="card sb-row" id="sb-' + s.id + '">' +
      '<div class="sb-thumb">分镜图 ' + s.id + "（示例占位图）</div>" +
      '<div class="sb-main"><div class="sb-id num">分镜 ' + s.id + " · 提示词 " + (s.prompt ? "已编写" : "待编写") + "</div>" +
      '<div class="sb-desc">' + esc(s.desc) + "</div>" +
      '<div class="sb-refs">' + refs + "</div></div>" +
      '<div class="sb-side">' + side + "</div>" +
    "</div>";
  }

  function batchBar() {
    var p = project();
    var pending = storyboard().filter(function (s) { return genStatus(s) === "pending"; }).length;
    var running = storyboard().filter(function (s) { return genStatus(s) === "running"; }).length;
    var inner;
    if (pending > 0) {
      inner = '<p>还有 <b class="num">' + pending + '</b> 段视频待生成 · 提示词都已编写</p>' +
        '<button class="btn btn-primary" data-action="open-batch">生成 ' + pending + " 段视频…</button>";
    } else if (running > 0) {
      inner = '<p>正在生成 ' + running + " 段视频…（示例模拟）</p>" +
        '<button class="btn" disabled>生成中…</button>';
    } else {
      inner = '<p>全部 ' + storyboard().length + " 段视频已生成，第 1 集可以进入剪辑。</p>" +
        '<button class="btn btn-primary" data-action="goto-edit">剪辑</button>';
    }
    return '<div class="card batch-bar">' + inner +
      '<span class="muted num" style="font-size:12px">实际用量 <b id="used-cost-inline">' + money(state.used) + "</b>（示例数值）</span></div>";
  }

  function viewTimeline() {
    var p = project();
    crumb(["项目", projectName(), "第 1 集", "脚本时间线"]);
    $("#content").innerHTML =
      '<div class="view">' + wsNav("episodes") +
        '<div class="view-head"><div><h1 class="view-title">第 1 集 · 脚本时间线</h1>' +
        '<p class="view-sub">' + storyboard().length + " 个分镜 · 共 " + totalSec() + " 秒 · 引用角色 / 场景 / 道具资产图保证跨镜一致（示例）</p></div>" +
        '<div class="seg-tabs"><a class="is-active" href="#/app/projects/' + esc(p.slug) + '/episodes/1">脚本时间线</a>' +
        '<a href="#/app/projects/' + esc(p.slug) + '/episodes/1?view=edit">剪辑</a></div></div>' +
        batchBar() +
        '<div class="sb-list">' + storyboard().map(sbRow).join("") + "</div>" +
      "</div>";
  }

  /* ---------- 视图：剪辑 ---------- */
  function viewEdit() {
    var p = project();
    var e = editOf();
    crumb(["项目", projectName(), "第 1 集", "剪辑"]);
    var total = e.totalSec;
    var videoClips = e.videoClips.map(function (c) {
      return '<div class="clip clip-video" style="width:' + (c.w / total * 100) + '%;--unit-hue:' + c.hue + '" title="视频单元 ' + c.id + '">' + c.id + "</div>";
    }).join("");
    var narrClips = e.narration.map(function (c, i) {
      var left = i === 0 ? 0 : e.narration[0].w;
      return '<div class="clip clip-narration" style="left:' + (left / total * 100) + "%;width:" + (c.w / total * 100) + '%">' + esc(c.text) + "</div>";
    }).join("");
    var bgm = e.bgm.map(function (c) {
      return '<div class="clip clip-bgm" style="left:0;width:100%">' + esc(c.text) + "</div>";
    }).join("");
    var subs = [12, 38, 66].map(function (l) {
      return '<div class="clip" style="left:' + l + "%;width:6%;background:color-mix(in oklab, var(--media-audio) 55%, transparent)\"></div>";
    }).join("");

    $("#content").innerHTML =
      '<div class="view">' + wsNav("episodes") +
        '<div class="view-head"><div><h1 class="view-title">第 1 集 · 剪辑视图</h1>' +
        '<p class="view-sub">剪辑时间线「完整版」· <span class="num">' + e.clips + " 个片段</span> · 共 <span class=\"num\">" + e.totalSec + ' 秒</span>（示例）</p></div>' +
        '<div class="seg-tabs"><a href="#/app/projects/' + esc(p.slug) + '/episodes/1">脚本时间线</a>' +
        '<a class="is-active" href="#/app/projects/' + esc(p.slug) + '/episodes/1?view=edit">剪辑</a></div></div>' +
        '<div class="edit-grid">' +
          '<div class="card player-card">' +
            '<div class="player" id="player" aria-label="剪辑预览">' +
              '<span class="scene-label">剪辑预览 · 成片模拟画面（示例占位）</span>' +
              '<span class="subtitle">' + esc(e.subtitleLine) + "</span>" +
              '<button class="play-btn" data-action="play" aria-label="播放">▶</button>' +
            "</div>" +
            '<div class="player-bar"><button class="btn btn-sm" data-action="play" id="play-toggle">播放</button>' +
              '<span class="num" id="player-time">' + fmtTime(0) + " / " + fmtTime(e.totalSec) + '</span><span class="fill"></span>' +
              "<span>烧入字幕已开启</span></div>" +
          "</div>" +
          '<div class="side-cards">' +
            '<div class="card tl-card">' +
              '<div class="tl-head"><span class="tl-name">' + esc(e.timeline) + ' <span class="pill pill-primary">第 1 版</span></span>' +
              '<span class="muted" style="font-size:12px">' + esc(e.author) + " · " + esc(e.updated) + "</span></div>" +
              '<div class="tracks">' +
                '<div class="track"><span class="track-name">视频</span><div class="track-lane">' + videoClips + '<div class="playhead" aria-hidden="true"></div></div></div>' +
                '<div class="track"><span class="track-name">旁白</span><div class="track-lane">' + narrClips + "</div></div>" +
                '<div class="track"><span class="track-name">字幕</span><div class="track-lane">' + subs + "</div></div>" +
                '<div class="track"><span class="track-name">BGM</span><div class="track-lane">' + bgm + "</div></div>" +
              "</div>" +
              '<p class="hint">片段之间默认硬切；可以在时间线上调整顺序与音乐淡入淡出（原型仅展示）。</p>' +
            "</div>" +
            '<div class="card info-card"><h4>出片</h4>' +
              '<div class="kv"><span class="k">交付物</span><span>成片 / 剪映草稿</span></div>' +
              '<div class="kv"><span class="k">产物状态</span><span id="render-state">第 1 版 · 已是最新</span></div>' +
              '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' +
                '<button class="btn btn-primary" data-action="open-render">出片</button>' +
                '<button class="btn" data-action="agent-edit">让 Agent 协助剪辑</button>' +
              "</div>" +
              '<p class="hint">「让 Agent 协助剪辑」仅预填到右侧对话框，不会立即执行（原型为演示提示）。</p>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>";
  }

  /* ---------- 渲染入口 ---------- */
  function render() {
    var r = parseHash();
    var parts = r.parts; // ["app", "projects", slug, ...]
    // The playback timer only makes sense inside the edit view: #player-time
    // lives there.  Leaving the view must stop the interval, otherwise it
    // keeps writing to a missing element and throws every 500ms.
    var staysInEdit =
      parts[0] === "app" &&
      parts[1] === "projects" &&
      parts[3] === "episodes" &&
      parts[4] === "1" &&
      r.query.view === "edit";
    if (!staysInEdit) stopPlaybackTimer();
    viewAssets._open = viewAssets._open || null;
    closeDialogs(true);

    if (parts[0] !== "app") { nav("/app/projects"); return; }
    if (parts[1] === "assets") return viewLibrary();
    if (parts[1] === "settings") return viewSettings();

    if (parts[1] === "projects") {
      if (parts.length === 2) return viewLobby();
      var slug = parts[2];
      var ws = workspaceFor(slug);
      if (!ws) return viewNotFound(slug);
      state.active = slug;
      if (parts.length === 3) return viewOverview();
      if (parts[3] === "characters") return viewAssets("characters");
      if (parts[3] === "scenes") return viewAssets("scenes");
      if (parts[3] === "props") return viewAssets("props");
      if (parts[3] === "episodes") {
        if (parts.length === 4) return viewEpisodes();
        if (parts[4] === "1") return r.query.view === "edit" ? viewEdit() : viewTimeline();
      }
    }
    nav("/app/projects");
  }
  function viewNotFound(slug) {
    crumb(["项目", "未找到"]);
    $("#content").innerHTML =
      '<div class="view"><div class="view-head"><div><h1 class="view-title">未找到项目</h1>' +
      '<p class="view-sub">项目「' + esc(slug) + '」不存在，或该示例工作区未建。新建的项目只保存在本浏览器；清除浏览器数据后会失去。</p></div>' +
      '<button class="btn" data-action="goto-projects">← 返回项目列表</button></div></div>';
  }

  window.addEventListener("hashchange", render);

  function closeDialogs(silent) {
    ["dlg-wizard", "dlg-batch", "dlg-render"].forEach(function (id) {
      var d = document.getElementById(id);
      if (d && d.open) d.close();
    });
    if (!silent) { /* noop */ }
  }

  /* ---------- 交互 ---------- */
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-action], [data-mode], [data-type], [data-ratio], [data-render], [data-narr]");
    if (!el) return;
    var act = el.getAttribute("data-action");

    if (act === "open-project") {
      var slug = el.getAttribute("data-slug");
      if (!workspaceFor(slug)) {
        toast("原型演示：工作区示例数据仅内置《入职地府后投诉鬼都是我老客户》与你新建的项目，其余项目未建。");
        return;
      }
      state.active = slug;
      state.used = slug === S.projects[0].slug ? S.projects[0].used : 0;
      state.gen = {};
      state.genProgress = {};
      state.nextStep = "video";
      nav("/app/projects/" + slug);
    }
    if (act === "goto-projects") nav("/app/projects");
    if (act === "open-episode") nav("/app/projects/" + project().slug + "/episodes/1");

    if (act === "open-wizard") {
      state.wizard = { type: "drama", structure: "general", ratio: "16:9", customLabel: "", customBeats: null };
      fillStructureSelect();
      fillBeatsEditor(null);
      syncWizard();
      updateWizardPreview();
      $("#dlg-wizard").showModal();
    }
    if (act === "close-wizard") $("#dlg-wizard").close();
    if (act === "create-project") {
      var name = $("#w-name").value.trim();
      var focus = ($("#w-focus") && $("#w-focus").value.trim()) || "";
      var brief = ($("#w-brief") && $("#w-brief").value.trim()) || "";
      var style = ($("#w-style") && $("#w-style").value.trim()) || "";
      var duration = ($("#w-duration") && $("#w-duration").value) || "";
      var customLabel = ($("#w-custom-type") && $("#w-custom-type").value.trim()) || "";
      var scaffold = buildScaffold({
        type: state.wizard.type,
        structure: state.wizard.structure,
        structureRef: activeStructure(),
        customLabel: customLabel,
        name: name,
        focus: focus,
        brief: brief,
        style: style,
        duration: duration,
        ratio: state.wizard.ratio
      });
      state.scaffold = scaffold;
      saveState();
      state.active = scaffold.project.slug;
      state.used = 0;
      state.gen = {};
      state.genProgress = {};
      state.nextStep = "video";
      $("#dlg-wizard").close();
      toast("已按「" + scaffold.project.typeLabel + " × " + scaffold.project.structureLabel + "」生成项目与 " + scaffold.storyboard.length + " 个镜头骨架（示例：纯前端、零 API、零费用；只保存在本浏览器）");
      nav("/app/projects/" + scaffold.project.slug);
      if (location.hash === "#/app/projects/" + scaffold.project.slug) render();
    }
    if (act === "asset-tab") { viewAssets._open = null; nav("/app/projects/" + project().slug + "/" + el.getAttribute("data-tab")); }
    if (act === "open-asset") {
      viewAssets._open = el.getAttribute("data-id");
      render();
      var d = $("#asset-detail");
      if (d) d.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    if (act === "regen-asset") toast("重新生成这张资产图？原型演示：不会真的提交，也不会计费。");

    if (act === "goto-timeline") nav("/app/projects/" + project().slug + "/episodes/1");
    if (act === "goto-edit") nav("/app/projects/" + project().slug + "/episodes/1?view=edit");

    if (act === "open-batch") {
      var pending = tiers();
      $("#batch-intro").textContent = pending.length + " 个单元将按下列档位生成。确认之前不会创建任何任务。";
      $("#batch-table").innerHTML =
        '<div class="batch-table">' + pending.map(function (t) {
          return '<div class="batch-row"><span><b class="num">分镜 ' + esc(t.unit) + "</b> · " + esc(t.method) +
            '<br><span class="muted num">' + esc(t.duration) + " · " + esc(t.res) + '</span></span>' +
            '<span class="num">约 ' + money(t.cost) + "</span></div>";
        }).join("") +
        '<div class="batch-total"><span>合计（示例数值）</span><b class="num">约 ' + money(pending.reduce(function (a, t) { return a + t.cost; }, 0)) + "</b></div></div>";
      $("#batch-cost-note").textContent = "报价不可用的单元不会计入；另有未定价单元时会在确认前提示。";
      $("#dlg-batch").showModal();
    }
    if (act === "close-batch") $("#dlg-batch").close();
    if (act === "confirm-batch") {
      $("#dlg-batch").close();
      startVideoBatch();
    }

    if (act === "play") togglePlay();
    if (act === "agent-edit") toast("让 Agent 协助剪辑：原型演示，仅示意入口，不会真的执行。");
    if (act === "open-render") openRender();
    if (act === "close-render") $("#dlg-render").close();

    if (el.closest("#mode-grid")) {
      var typeId = el.getAttribute("data-type");
      (window.__hits = window.__hits || []).push("type-branch:" + typeId);
      state.wizard.type = typeId;
      var t = typeById(typeId);
      state.wizard.structure = t.defaultStructure;
      state.wizard.customBeats = null;
      state.wizard.ratio = t.ratio === "9:16" ? "9:16" : "16:9";
      fillBeatsEditor(null);
      var nameEl0 = $("#w-name");
      if (nameEl0 && state.wizard.autoName !== false) nameEl0.value = "《" + t.label + "（示例）》";
      var briefEl0 = $("#w-brief");
      if (briefEl0 && state.wizard.autoBrief !== false && t.briefSample) briefEl0.value = t.briefSample;
      var styleEl = $("#w-style");
      if (styleEl) styleEl.value = t.style;
      var durEl = $("#w-duration");
      if (durEl) {
        for (var i = 0; i < durEl.options.length; i++) {
          if (durEl.options[i].value === t.duration || durEl.options[i].text === t.duration) { durEl.value = durEl.options[i].value; break; }
        }
      }
      syncWizard();
      updateWizardPreview();
    }
    if (el.closest("#w-ratio")) {
      state.wizard.ratio = el.getAttribute("data-ratio");
      $$("#w-ratio .seg-item").forEach(function (s) {
        s.classList.toggle("is-active", s === el);
        s.setAttribute("aria-checked", s === el ? "true" : "false");
      });
    }
    if (el.closest("#dlg-render") && (el.hasAttribute("data-render") || el.hasAttribute("data-narr"))) {
      (window.__hits = window.__hits || []).push("render-branch:" + el.getAttribute("data-render") + ":" + el.getAttribute("data-narr"));
      if (el.hasAttribute("data-render")) {
        state.render.kind = el.getAttribute("data-render");
        $$('#dlg-render [data-render]').forEach(function (c) {
          c.classList.toggle("is-active", c === el);
          c.setAttribute("aria-checked", c === el ? "true" : "false");
        });
      } else {
        state.render.narr = el.getAttribute("data-narr");
        $$('#dlg-render [data-narr]').forEach(function (s) {
          var on = s === el;
          s.classList.toggle("is-active", on);
          s.setAttribute("aria-checked", on ? "true" : "false");
        });
      }
      syncRenderDialog();
    }
  });

  // 键盘可达：项目卡 / 分镜行 / 资产卡 Enter 触发
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    var el = ev.target.closest('.project-card[data-action], .ep-row[data-action], .asset-card[data-action]');
    if (el) { ev.preventDefault(); el.click(); }
  });

  // 向导：内容焦点 / 自定义类型名称 / 故事线模板 → 实时更新镜头骨架预览
  document.addEventListener("input", function (ev) {
    if (ev.target.id === "w-focus" || ev.target.id === "w-custom-type" || ev.target.id === "w-name") updateWizardPreview();
    if (ev.target.id === "w-name") state.wizard.autoName = false;
    if (ev.target.id === "w-brief") state.wizard.autoBrief = false;
    if (ev.target.id === "w-custom-type" && state.wizard.autoName !== false) {
      var cn = $("#w-name");
      var cl = ev.target.value.trim();
      if (cn) cn.value = "《" + (cl || "自定义内容类型") + "（示例）》";
    }
    if (ev.target.id === "w-beats") {
      state.wizard.customBeats = parseBeats(ev.target.value);
      updateWizardPreview();
    }
  });
  document.addEventListener("change", function (ev) {
    if (ev.target.id === "w-structure") {
      state.wizard.structure = ev.target.value;
      state.wizard.customBeats = null;
      fillBeatsEditor(null);
      updateWizardPreview();
    }
  });

  /* ---------- 向导 / 出片 对话框状态 ---------- */
  function syncWizard() {
    $$("#mode-grid .mode-card").forEach(function (c) {
      var on = c.getAttribute("data-type") === state.wizard.type;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-checked", on ? "true" : "false");
    });
    $$("#w-ratio .seg-item").forEach(function (s) {
      var on = s.getAttribute("data-ratio") === state.wizard.ratio;
      s.classList.toggle("is-active", on);
      s.setAttribute("aria-checked", on ? "true" : "false");
    });
    var custom = $("#w-custom-type");
    if (custom) custom.disabled = state.wizard.type !== "custom";
    var sel = $("#w-structure");
    if (sel && sel.value !== state.wizard.structure) sel.value = state.wizard.structure;
  }

  /* ---------- 故事线引擎：内容类型 × 故事线模板 ---------- */
  function fillStructureSelect() {
    var sel = $("#w-structure");
    if (!sel) return;
    sel.innerHTML = S.structures.map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.label) + " · " + esc(s.desc) + "</option>";
    }).join("");
    sel.value = state.wizard.structure;
  }

  function wizardSubject() {
    var focus = ($("#w-focus") && $("#w-focus").value || "").trim();
    if (focus) return focus;
    var custom = ($("#w-custom-type") && $("#w-custom-type").value || "").trim();
    if (custom) return custom;
    var name = ($("#w-name") && $("#w-name").value || "").trim();
    if (name) return name;
    return typeById(state.wizard.type).label;
  }

  function updateWizardPreview() {
    var box = $("#w-preview");
    if (!box) return;
    var t = typeById(state.wizard.type);
    var st = activeStructure();
    var subject = wizardSubject();
    var warn = "";
    if (state.wizard.customBeats && !customBeatsValid()) {
      warn = '<p class="hint" style="color:#b45309">自定义故事线至少要 3 个镜头；现在先沿用原模板骨架，补到 3 行就会照你的版本生成。</p>';
    }
    var rows = st.beats.map(function (b, i) {
      return '<li><span class="num">' + ("0" + (101 + i)) + "</span>" +
        '<span class="sb-label">' + esc(b.label) + "</span>" +
        '<span class="sb-desc">' + esc(fillTemplate(b.desc, { subject: subject })) + "</span></li>";
    }).join("");
    box.innerHTML =
      '<div class="preview-head"><span class="chip">' + esc(t.label) + "</span>" +
      '<span class="chip">' + esc(st.label) + "</span>" +
      '<span class="chip">' + esc(t.ratio) + " · " + esc(t.duration) + "</span>" +
      '<span class="muted">' + st.beats.length + " 个镜头骨架 · 点「创建项目」即刻生成（示例数据，零 API）</span></div>" +
      warn +
      '<ol class="preview-list">' + rows + "</ol>";
  }

  function buildScaffold(opts) {
    var type = typeById(opts.type);
    var st = opts.structureRef || structureById(opts.structure);
    var customLabel = (opts.customLabel || "").trim();
    var typeLabel = type.id === "custom" ? (customLabel || "自定义内容类型") : type.label;
    var subject = (opts.focus || "").trim() || (type.id === "custom" ? customLabel : "") || (opts.name || "").trim() || typeLabel;
    var slug = type.id + "-" + Math.random().toString(36).slice(2, 7);
    var durs = [8, 10, 9, 8, 11, 9, 10, 11];
    function mkAssets(list, sheet, refs) {
      return (list || []).map(function (a) {
        return {
          id: a.id,
          name: a.name,
          type: a.id.charAt(0) === "c" ? "character" : (a.id.charAt(0) === "s" ? "scene" : "prop"),
          role: a.role,
          desc: a.desc,
          sheet: sheet,
          refs: refs,
          derived: false
        };
      });
    }
    var chars = mkAssets(type.assets.characters, 2, 4);
    var scenes = mkAssets(type.assets.scenes, 2, 5);
    var props = mkAssets(type.assets.props, 1, 3);
    var shots = st.beats.map(function (b, i) {
      var refs = [];
      if (i % 3 !== 2 && chars.length) refs.push([chars[i % chars.length].id, "character"]);
      if (i % 2 === 0 && scenes.length) refs.push([scenes[(i / 2 | 0) % scenes.length].id, "scene"]);
      if (i % 4 === 3 && props.length) refs.push([props[i % props.length].id, "prop"]);
      return {
        id: "0" + (101 + i),
        dur: durs[i % durs.length],
        status: i < 6 ? "done" : "pending",
        prompt: true,
        desc: fillTemplate(b.desc, { subject: subject }),
        refs: refs
      };
    });
    var total = shots.reduce(function (a, s) { return a + s.dur; }, 0);
    function beatLabel(i, fallback) {
      return st.beats[i] ? st.beats[i].label : fallback;
    }
    var episodes = [
      { n: 1, title: "第 1 集 · " + beatLabel(0, "开场") + "＋" + beatLabel(3, "推进"), status: "制作中", progress: 0.8 },
      { n: 2, title: "第 2 集 · " + beatLabel(4, "转折") + "＋" + beatLabel(7, "收尾"), status: "草稿", progress: 0.1 }
    ];
    var units = shots.slice(6).map(function (s) {
      return { unit: s.id, method: "图生视频（分镜图作起始画面）", duration: "5 秒", res: "768P", cost: 0.4 };
    });
    var videoClips = shots.map(function (s, i) { return { id: s.id, w: s.dur, hue: 20 + i * 40 }; });
    var ratioLabel = opts.ratio === "9:16" ? "竖屏 9:16" : "横屏 16:9";
    return {
      project: {
        slug: slug,
        name: opts.name || ("《" + typeLabel + "（示例）》"),
        mode: type.id,
        modeLabel: type.badge,
        typeLabel: typeLabel,
        structureLabel: st.label,
        desc: type.desc,
        ratio: ratioLabel,
        style: opts.style || type.style,
        episodeDuration: opts.duration || type.duration,
        episodes: episodes,
        estimate: 2.4,
        used: 0,
        brief: opts.brief || ""
      },
      storyboard: shots,
      tiers: units,
      assets: { characters: chars, scenes: scenes, props: props },
      edit: {
        timeline: "完整版",
        clips: shots.length,
        totalSec: total,
        author: "ArcReel Agent",
        updated: "刚刚创建 · 示例",
        videoClips: videoClips,
        narration: [
          { text: "旁白 01–04", w: 35 },
          { text: "旁白 05–08", w: 65 }
        ],
        bgm: [{ text: "BGM · " + typeLabel + "节奏（示例）", w: 100 }],
        subtitleLine: typeLabel + " · " + subject + "（示例）"
      }
    };
  }

  function syncRenderDialog() {
    var isDraft = state.render.kind === "draft";
    $("#render-draft-fields").classList.toggle("is-hidden", !isDraft);
    $("#render-submit").textContent = isDraft ? "导出剪映草稿" : "渲染成片";
    var rs = $("#render-status");
    if (state.render.status === "running") {
      rs.innerHTML = '<span class="dot dot-running"></span> ' + (isDraft ? "正在导出剪映草稿…" : "正在渲染成片…");
    } else if (state.render.status === "done") {
      rs.innerHTML = '<span class="dot dot-good"></span> 已完成，可以下载 <button class="btn btn-sm" data-action="download-render" style="margin-left:8px">下载</button>';
    } else {
      rs.innerHTML = '<span class="dot dot-good"></span> 第 ' + state.render.version + " 版 · 已是最新";
    }
  }

  function openRender() {
    state.render.status = "current";
    syncRenderDialog();
    $("#dlg-render").showModal();
  }

  document.addEventListener("click", function (ev) {
    if (ev.target.closest("[data-action=download-render]")) {
      toast("静态原型：不会生成真实文件。真实产品在此下载 MP4 成片或剪映草稿目录。");
    }
  });

  $("#render-submit").addEventListener("click", function () {
    var isDraft = state.render.kind === "draft";
    state.render.status = "running";
    syncRenderDialog();
    $("#render-submit").disabled = true;
    setTimeout(function () {
      state.render.status = "done";
      state.render.version += 0; // 保持第 1 版（演示）
      syncRenderDialog();
      $("#render-submit").disabled = false;
      var label = isDraft ? "剪映草稿" : "成片";
      var rs2 = $("#render-state");
      if (rs2) rs2.textContent = "第 1 版 · 刚刚生成";
      toast(isDraft
        ? "剪映草稿已导出（原型演示）：真实产品会写入剪映草稿目录，在剪映里打开继续精修。"
        : "成片渲染完成（原型演示）：真实产品会输出可直接发布的 MP4。");
    }, 2400);
  });

  /* ---------- 模拟视频生成 ---------- */
  var batchTimer = null;
  function startVideoBatch() {
    tiers().forEach(function (t) { state.gen[t.unit] = "running"; state.genProgress[t.unit] = 0; });
    state.used = Math.round((state.used + tiers().reduce(function (a, t) { return a + t.cost; }, 0)) * 100) / 100;
    render();
    var p = 0;
    clearInterval(batchTimer);
    batchTimer = setInterval(function () {
      p += 12 + Math.round(Math.random() * 10);
      var allDone = true;
      tiers().forEach(function (t) {
        if (state.gen[t.unit] !== "done") {
          state.genProgress[t.unit] = Math.min(p, 100);
          allDone = false;
        }
        var row = $("#sb-" + t.unit);
        if (row) {
          var prog = row.querySelector(".progress > i");
          if (prog) prog.style.width = Math.min(p, 100) + "%";
        }
      });
      if (p >= 100) {
        tiers().forEach(function (t) { state.gen[t.unit] = "done"; });
        clearInterval(batchTimer);
        state.nextStep = "edit";
        render();
        var u = $("#used-cost"); if (u) u.textContent = money(state.used);
        var u2 = $("#used-cost-inline"); if (u2) u2.textContent = money(state.used);
        toast("已提交 " + tiers().length + " 段视频并全部生成完成（示例模拟）· 实际用量更新为 " + money(state.used));
      }
    }, 420);
  }

  /* ---------- 播放模拟 ---------- */
  var playTimer = null;
  function stopPlaybackTimer() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
  }
  function togglePlay() {
    var player = $("#player");
    var btn = $("#play-toggle");
    var ph = $(".playhead");
    var total = editOf().totalSec;
    var playDur = 16; // 原型用 16 秒播完整条时间线
    var playing = player.classList.toggle("is-playing");
    btn.textContent = playing ? "暂停" : "播放";
    btn.setAttribute("aria-label", playing ? "暂停" : "播放");
    $(".play-btn").textContent = playing ? "❚❚" : "▶";
    var t = 0;
    clearInterval(playTimer);
    if (playing) {
      playTimer = setInterval(function () {
        t++;
        var pct = Math.min(t / playDur * 100, 100);
        if (ph) ph.style.left = "calc(" + pct + "% - 1px)";
        var m = Math.floor(t / playDur * total);
        function pad(n) { return String(n).padStart(2, "0"); }
        // Self guard: if the edit view is gone the element is gone too, so
        // stop the timer instead of throwing on every tick.
        var timeEl = $("#player-time");
        if (!timeEl) { stopPlaybackTimer(); return; }
        timeEl.textContent = pad(Math.floor(m / 60)) + ":" + pad(m % 60) + " / " + fmtTime(total);
        if (pct >= 100) { stopPlaybackTimer(); player.classList.remove("is-playing"); btn.textContent = "播放"; $(".play-btn").textContent = "▶"; }
      }, 500);
    } else if (ph) {
      ph.style.left = "0";
      $("#player-time").textContent = "00:00 / " + fmtTime(total);
    }
  }

  /* ---------- 启动 ---------- */
  loadState();
  if (!location.hash) location.hash = "/app/projects";
  if (document.readyState !== "loading") render();
  else document.addEventListener("DOMContentLoaded", render);
})();
