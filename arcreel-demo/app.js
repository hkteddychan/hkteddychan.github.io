/* ArcReel 可点击原型 —— 逻辑层：hash 路由 + 视图渲染 + 模拟交互
   所有数据为示例（见 data.js）；生成任务、费用、渲染均为界面模拟，不调用任何 API。 */
(function () {
  "use strict";
  window.__protoVer = "v3-instrumented";

  var S = window.SAMPLE;
  var state = {
    createdName: null,          // 向导里填的项目名（演示用）
    gen: { "0107": "pending", "0108": "pending" }, // pending | running | done
    genProgress: {},
    used: S.projects[0].used,   // 实际用量（示例数值）
    nextStep: "video",          // video | edit
    render: { kind: "final", version: 1, status: "current", narr: "with", burn: true },
    wizard: { mode: "drama", ratio: "16:9" },
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) { return "¥" + n.toFixed(2); }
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
  function project() {
    return S.projects[0];
  }
  function projectName() {
    return state.createdName || project().name;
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
    var slug = project().slug;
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
    var cards = S.projects.map(function (p) {
      var eps = p.episodes.map(function (e) {
        return '<span class="ep-mini">' + esc(e.title.split(" · ")[0]) + " · " + esc(e.status) + "</span>";
      }).join("");
      return (
        '<article class="card project-card" data-action="open-project" data-slug="' + p.slug + '" tabindex="0" role="link" aria-label="打开项目 ' + esc(p.name) + '">' +
          '<div class="project-card-top"><span class="project-name">' + esc(p.name) + "</span>" +
          '<span class="mode-badge' + (p.mode === "narration" ? " narration" : "") + '">' + esc(p.modeLabel) + "</span></div>" +
          '<div class="project-meta"><span class="chip">画风 · ' + esc(p.style) + '</span><span class="chip">单集目标 ' + esc(p.episodeDuration) + "</span></div>" +
          '<div class="eps-track">' + eps + "</div>" +
          '<div class="project-stats">' +
            '<span class="pstat">集数<b class="num">' + p.episodes.length + "</b></span>" +
            '<span class="pstat">预估（当前脚本）<b class="num">' + money(p.estimate) + '</b></span>' +
            '<span class="pstat">实际用量<b class="num">' + money(p === S.projects[0] ? state.used : p.used) + "</b></span>" +
          "</div>" +
        "</article>"
      );
    }).join("");
    $("#content").innerHTML =
      '<div class="view">' +
        '<div class="view-head"><div><h1 class="view-title">项目</h1>' +
        '<p class="view-sub">将小说、成品剧本或商品素材转化为角色一致、过程可控、成本可追踪且可继续编辑的短视频。</p></div>' +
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
    var genDone = Object.keys(state.gen).every(function (k) { return state.gen[k] === "done"; });
    var videoStatus = genDone ? "全部 8 个已生成" : "共 8 个，已生成 6 个";
    var dot = function (ok) { return '<span class="dot ' + (ok ? "dot-good" : "dot-warn") + '"></span>'; };
    return [
      ["创作灵感与商品", "已填写", true],
      ["集原文", "有集原文", true],
      ["脚本规划", "已确认", true],
      ["正式脚本", "8 个分镜 · 共 76 秒", true],
      ["提示词", "都已编写", true],
      ["资产图", "本集引用的资产都有资产图", true],
      ["分镜图", "全部 8 个已生成", true],
      ["旁白配音", "全部 8 个已生成", true],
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
    var modeLabel = state.createdMode === "narration" ? "旁白/解说" : (state.createdMode === "ad" ? "广告/带货" : "剧情演绎");
    var ratioLabel = state.createdRatio || p.ratio;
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
        '<article class="card asset-card" data-action="open-asset" data-id="' + a.id + '" tabindex="0">' +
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
    var list = S.assets[tab];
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
        '<p class="view-sub">剧情演绎项目先确认脚本规划，再逐集制作（示例）</p></div></div>' +
        '<div class="ep-list">' + rows + "</div>" +
      "</div>";
  }

  /* ---------- 视图：第 1 集 · 脚本时间线（分镜） ---------- */
  function sbRow(s) {
    var st = state.gen[s.id] || s.status;
    var refs = s.refs.map(function (r) {
      var names = { c1: "陈默", c2: "崔判官", c3: "判官·怒", s1: "地府大堂", s2: "轮回走廊", p1: "阎王印", p2: "售后登记簿" };
      return '<span class="chip chip-' + r[1] + '">@' + names[r[0]] + "</span>";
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
    var pending = S.storyboard.filter(function (s) { return (state.gen[s.id] || s.status) === "pending"; }).length;
    var running = S.storyboard.filter(function (s) { return (state.gen[s.id] || s.status) === "running"; }).length;
    var inner;
    if (pending > 0) {
      inner = '<p>还有 <b class="num">' + pending + '</b> 段视频待生成 · 提示词都已编写</p>' +
        '<button class="btn btn-primary" data-action="open-batch">生成 ' + pending + " 段视频…</button>";
    } else if (running > 0) {
      inner = '<p>正在生成 ' + running + " 段视频…（示例模拟）</p>" +
        '<button class="btn" disabled>生成中…</button>';
    } else {
      inner = '<p>全部 8 段视频已生成，第 1 集可以进入剪辑。</p>' +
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
        '<p class="view-sub">8 个分镜 · 共 76 秒 · 引用角色 / 场景 / 道具资产图保证跨镜一致（示例）</p></div>' +
        '<div class="seg-tabs"><a class="is-active" href="#/app/projects/' + p.slug + '/episodes/1">脚本时间线</a>' +
        '<a href="#/app/projects/' + p.slug + '/episodes/1?view=edit">剪辑</a></div></div>' +
        batchBar() +
        '<div class="sb-list">' + S.storyboard.map(sbRow).join("") + "</div>" +
      "</div>";
  }

  /* ---------- 视图：剪辑 ---------- */
  function viewEdit() {
    var p = project();
    var e = S.edit;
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
        '<div class="seg-tabs"><a href="#/app/projects/' + p.slug + '/episodes/1">脚本时间线</a>' +
        '<a class="is-active" href="#/app/projects/' + p.slug + '/episodes/1?view=edit">剪辑</a></div></div>' +
        '<div class="edit-grid">' +
          '<div class="card player-card">' +
            '<div class="player" id="player" aria-label="剪辑预览">' +
              '<span class="scene-label">剪辑预览 · 成片模拟画面（示例占位）</span>' +
              '<span class="subtitle">' + esc(e.subtitleLine) + "</span>" +
              '<button class="play-btn" data-action="play" aria-label="播放">▶</button>' +
            "</div>" +
            '<div class="player-bar"><button class="btn btn-sm" data-action="play" id="play-toggle">播放</button>' +
              '<span class="num" id="player-time">00:00 / 01:16</span><span class="fill"></span>' +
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
    clearInterval(playTimer); playTimer = null;
    var r = parseHash();
    var parts = r.parts; // ["app", "projects", slug, ...]
    viewAssets._open = viewAssets._open || null;
    closeDialogs(true);

    if (parts[0] !== "app") { nav("/app/projects"); return; }
    if (parts[1] === "assets") return viewLibrary();
    if (parts[1] === "settings") return viewSettings();

    if (parts[1] === "projects") {
      if (parts.length === 2) return viewLobby();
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
    var el = ev.target.closest("[data-action], [data-mode], [data-ratio], [data-render], [data-narr]");
    if (!el) return;
    var act = el.getAttribute("data-action");

    if (act === "open-project") {
      if (el.getAttribute("data-slug") !== S.projects[0].slug) {
        toast("原型演示：工作区示例数据仅内置《入职地府后投诉鬼都是我老客户》，其余项目未建。");
        return;
      }
      state.createdName = null; state.createdMode = null; state.createdRatio = null; state.used = S.projects[0].used;
      state.gen = { "0107": "pending", "0108": "pending" };
      state.nextStep = "video";
      nav("/app/projects/" + el.getAttribute("data-slug"));
    }
    if (act === "open-episode") nav("/app/projects/" + project().slug + "/episodes/1");

    if (act === "open-wizard") {
      state.wizard = { mode: "drama", ratio: "16:9" };
      syncWizard();
      $("#dlg-wizard").showModal();
    }
    if (act === "close-wizard") $("#dlg-wizard").close();
    if (act === "create-project") {
      var name = $("#w-name").value.trim() || project().name;
      state.createdName = name;
      state.createdMode = state.wizard.mode;
      state.createdRatio = state.wizard.ratio;
      $("#dlg-wizard").close();
      toast("已创建项目（原型演示：进入示例数据集的工作区）");
      nav("/app/projects/" + project().slug);
      if (location.hash === "#/app/projects/" + project().slug) render();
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
      var pending = S.tiers;
      $("#batch-intro").textContent = pending.length + " 个单元将按下列档位生成。确认之前不会创建任何任务。";
      $("#batch-table").innerHTML =
        '<div class="batch-table">' + pending.map(function (t) {
          return '<div class="batch-row"><span><b class="num">分镜 ' + t.unit + "</b> · " + esc(t.method) +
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
      (window.__hits = window.__hits || []).push("mode-branch:" + el.getAttribute("data-mode"));
      state.wizard.mode = el.getAttribute("data-mode");
      $$("#mode-grid .mode-card").forEach(function (c) {
        c.classList.toggle("is-active", c === el);
        c.setAttribute("aria-checked", c === el ? "true" : "false");
      });
      var ratio = state.wizard.mode === "narration" ? "9:16" : "16:9";
      state.wizard.ratio = ratio;
      $$("#w-ratio .seg-item").forEach(function (s) {
        var on = s.getAttribute("data-ratio") === ratio;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-checked", on ? "true" : "false");
      });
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
          s.classList.toggle("is-active", s === el);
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

  /* ---------- 向导 / 出片 对话框状态 ---------- */
  function syncWizard() {
    $$("#mode-grid .mode-card").forEach(function (c) {
      c.classList.toggle("is-active", c.getAttribute("data-mode") === state.wizard.mode);
    });
    $$("#w-ratio .seg-item").forEach(function (s) {
      s.classList.toggle("is-active", s.getAttribute("data-ratio") === state.wizard.ratio);
    });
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
    S.tiers.forEach(function (t) { state.gen[t.unit] = "running"; state.genProgress[t.unit] = 0; });
    state.used = Math.round((state.used + S.tiers.reduce(function (a, t) { return a + t.cost; }, 0)) * 100) / 100;
    render();
    var p = 0;
    clearInterval(batchTimer);
    batchTimer = setInterval(function () {
      p += 12 + Math.round(Math.random() * 10);
      var allDone = true;
      S.tiers.forEach(function (t) {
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
        S.tiers.forEach(function (t) { state.gen[t.unit] = "done"; });
        clearInterval(batchTimer);
        state.nextStep = "edit";
        render();
        var u = $("#used-cost"); if (u) u.textContent = money(state.used);
        var u2 = $("#used-cost-inline"); if (u2) u2.textContent = money(state.used);
        toast("已提交 2 段视频并全部生成完成（示例模拟）· 实际用量更新为 " + money(state.used));
      }
    }, 420);
  }

  /* ---------- 播放模拟 ---------- */
  var playTimer = null;
  function togglePlay() {
    var player = $("#player");
    var btn = $("#play-toggle");
    var ph = $(".playhead");
    var playing = player.classList.toggle("is-playing");
    btn.textContent = playing ? "暂停" : "播放";
    btn.setAttribute("aria-label", playing ? "暂停" : "播放");
    $(".play-btn").textContent = playing ? "❚❚" : "▶";
    var t = 0;
    clearInterval(playTimer);
    if (playing) {
      playTimer = setInterval(function () {
        t++;
        var pct = Math.min(t / 16 * 100, 100);
        if (ph) ph.style.left = "calc(" + pct + "% - 1px)";
        var m = Math.floor(t / 16 * 76);
        function pad(n) { return String(n).padStart(2, "0"); }
        var pt = $("#player-time"); if (pt) pt.textContent = pad(Math.floor(m / 60)) + ":" + pad(m % 60) + " / 01:16";
        if (pct >= 100) { clearInterval(playTimer); if (player) player.classList.remove("is-playing"); if (btn) btn.textContent = "播放"; var pb = $(".play-btn"); if (pb) pb.textContent = "▶"; }
      }, 500);
    } else if (ph) {
      ph.style.left = "0";
      var pt2 = $("#player-time"); if (pt2) pt2.textContent = "00:00 / 01:16";
    }
  }

  /* ---------- 启动 ---------- */
  if (!location.hash) location.hash = "/app/projects";
  document.addEventListener("DOMContentLoaded", render);
  if (document.readyState !== "loading") render();
})();
