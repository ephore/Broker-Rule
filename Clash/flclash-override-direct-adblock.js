// ══════════════════════════════════════════════════════════════
//  FlClash 覆写脚本 · 精简版（仅 去广告 + 学术直连）
//
//  规则集
//    ├─ direct.yaml   → RULE-SET,my-direct,DIRECT    学术白名单（classical）
//    ├─ adblock.yaml  → RULE-SET,my-adblock,REJECT   自定义广告（classical）
//    ├─ Matrix-io Ad  → RULE-SET,matrix-ad,REJECT    去广告（domain，22.4 万条）
//    ├─ proxy.yaml    → RULE-SET,my-proxy,proxy      通用代理（classical）
//    └─ Matrix-io     → RULE-SET,matrix-direct,DIRECT 国内直连白名单（domain，10.8 万条）
//
//  与完整版 flclash-override-mesl.js 的区别：
//    不含任何地区专线策略组（日本/香港/台湾/美国/德国/东南亚），
//    不注入 RULE-SET,my-xx,地区专线的分流规则，只做「拦截 + 白名单直连」。
//    其余规则全部原样保留，交给订阅自带的策略处理。
//
//  ⚠️ 脚本会同时开启 sniffer（域名嗅探）——否则 QUIC/直连 IP 的广告拦不住
//
//  ⚠️ behavior 必须和文件格式匹配：
//       classical —— Clash/*.yaml（每行带 DOMAIN / DOMAIN-SUFFIX 类型前缀）
//       domain    —— Matrix-io 的 DIRECT.yaml / Advertising.yaml（裸域名 +.xxx 列表）
//
//  安装（URL 导入，推荐）：
//       底部「配置」→ 右上「覆写脚本」→ ＋ → 加载方式选 URL → 粘贴
//       https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/flclash-override-direct-adblock.js
//       → 保存
//       配置页 → 订阅卡片 ⋮ → 更多 → 覆写 → 选中本脚本 → 确定
//       首页 → 重启连接
//       ⚠️ 必须用 Raw 链接；blob 页链接会报 SyntaxError: unexpected token '<'
//       ⚠️ 只创建不关联到订阅不会生效
//
//  更新：
//       FlClash ≥ 0.9.4 会记住导入 URL 并自动更新，也可手动触发刷新
//       < 0.9.4 为一次性下载，改完需重新「URL 导入」或重新粘贴
//       ✅ 规则集 provider 统一走 raw.githubusercontent.com（无 CDN 缓存，推送即生效）
//         若推送后仍拿旧版，多半是 FlClash 本地 ruleset 缓存，重启连接即可
//         例：https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/adblock.yaml
// ══════════════════════════════════════════════════════════════

function main(config) {
  if (!config || typeof config !== "object") return config;

  // ── 0.4 通用代理组（不写死订阅节点）──────────────────────
  //    目的：proxy.yaml 里的域名走「代理」，但目标组不绑定任何机场的具体组名/节点名。
  //    做法：运行时挑出订阅里的通用组（url-test / fallback 类型，即自动测速/故障转移类），
  //          放进一个名为 proxy 的 select 组；规则 RULE-SET,my-proxy,proxy 指向它。
  //    换任何机场订阅都能用：没有 url-test/fallback 时，退化为「所有非内置组里的第一个」。
  //    ⚠️ 组名用小写 proxy（不要用大写 PROXY：那是 mihomo 内置名，语义不同）。
  (function () {
    var builtin = { DIRECT: 1, REJECT: 1, "REJECT-DROP": 1, PASS: 1, COMPATIBLE: 1, PROXY: 1, GLOBAL: 1 };
    var groups = Array.isArray(config["proxy-groups"]) ? config["proxy-groups"] : [];
    var auto = groups.filter(function (g) {
      return g && !builtin[g.name] && (g.type === "url-test" || g.type === "fallback");
    }).map(function (g) { return g.name; });
    // 自动组优先；没有自动组就取订阅里第一个非内置组；再退一步 DIRECT
    var members = auto.length ? auto : groups.filter(function (g) {
      return g && !builtin[g.name];
    }).slice(0, 1).map(function (g) { return g.name; });
    members = members.concat(["DIRECT"]);
    var g = { name: "proxy", type: "select", proxies: members };
    var i = groups.findIndex(function (x) { return x && x.name === "proxy"; });
    if (i >= 0) groups[i] = g; else groups.unshift(g);
    config["proxy-groups"] = groups;
  })();

  // ── 0.5 开启域名嗅探 ───────────────────────────────────────
  //    作用：让「直连 IP」和「QUIC/HTTP3」的连接也能识别出域名，
  //          否则广告 SDK（自带 DNS / 硬编码 IP / 走 UDP 443）会绕过所有
  //          DOMAIN-SUFFIX 规则 —— 这是开屏广告拦不住的根因。
  config["sniffer"] = {
    enable: true,
    "force-dns-mapping": true,
    "parse-pure-ip": true,
    "override-destination": false,
    sniff: {
      HTTP: { ports: [80, "8080-8880"], "override-destination": true },
      TLS:  { ports: [443, 8443] },
      QUIC: { ports: [443, 8443] }
    }
  };

  // ── 1. 规则集定义 ───────────────────────────────────────────
  var PROVIDERS = {

    "my-direct": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/direct.yaml",
      path: "./ruleset/my-direct.yaml", interval: 86400
    },

    "my-adblock": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/adblock.yaml",
      path: "./ruleset/my-adblock.yaml", interval: 86400
    },

    // Centralmatrix3/Matrix-io · Advertising（去广告主规则集）
    //   223,958 条 / 6.50 MB，纯 "+.域名" 格式 → behavior: domain，无 IP-CIDR。
    //   与 AdBlock.yaml（102,453 条 / 2.78 MB）的关系：Advertising 是超集，
    //   AdBlock 的 84.7% 都在 Advertising 里，另有 13.7 万条 Advertising 独有
    //   （其中 7,381 条落在 .online/.site/.uno/.xyz 等廉价新顶级域）。
    //   已实测：零条两段式父域（不会误伤整段），apple/google/cloudflare/github
    //   /bilibili/qq 等大站均未被收录。
    //   ⚠️ 相比旧 blackmatrix7 Advertising_Classical.yaml（131,987 条）多 9.2 万条；
    //      代价是丢了 bm7 那 428 条 IP-CIDR，硬编码 IP 的广告改由 sniffer
    //      (parse-pure-ip: true) 嗅出域名后匹配，实测影响很小。
    //   想省内存可换 AdBlock.yaml（10.2 万条，覆盖主流广告，尾部长尾较少）。
    "matrix-ad": {
      type: "http", behavior: "domain", format: "yaml",
      url: "https://raw.githubusercontent.com/Centralmatrix3/Matrix-io/master/Ruleset/Clash/Advertising.yaml",
      path: "./ruleset/matrix-ad.yaml", interval: 86400
    },

    // Centralmatrix3/Matrix-io · DIRECT（国内常见站点白名单）
    //   上游 Loon 版：Ruleset/Loon/DIRECT.list   108,732 条（108,170 DOMAIN-SUFFIX + 562 DOMAIN）
    //   这里用同一仓库的 Clash 版：Ruleset/Clash/DIRECT.yaml  2.24 MB / 108,732 条
    //   格式为 behavior: domain（裸域名列表，无类型前缀）—— mihomo 对 domain 行为
    //   按「域名 + 子域」匹配，与上游 Loon 的 DOMAIN-SUFFIX 语义一致；
    //   上游那 562 条精确 DOMAIN 在此同样收录，会被当作后缀匹配，属可接受的放宽。
    //   ⚠️ 首次加载要下 2.24 MB；若 raw.githubusercontent 不通会导致整份配置加载失败，
    //      出问题把 url 换成国内镜像或注释掉本 provider 即可。
    "matrix-direct": {
      type: "http", behavior: "domain", format: "yaml",
      url: "https://raw.githubusercontent.com/Centralmatrix3/Matrix-io/master/Ruleset/Clash/DIRECT.yaml",
      path: "./ruleset/matrix-direct.yaml", interval: 86400
    },

    // 通用代理：classical 格式（由上面的 proxy 组出口，不绑定任何机场节点）
    "my-proxy": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/proxy.yaml",
      path: "./ruleset/my-proxy.yaml", interval: 86400
    }
  };

  config["rule-providers"] = Object.assign({}, config["rule-providers"], PROVIDERS);

  // ── 2. 规则顺序（自上而下，命中即停）────────────────────────
  var prepend = [
    "RULE-SET,my-direct,DIRECT",      // ① 学术白名单
    "RULE-SET,my-adblock,REJECT",     // ② 自定义广告
    "RULE-SET,matrix-ad,REJECT",      // ③ Matrix-io Advertising 去广告（22.4 万条）
    "RULE-SET,matrix-direct,DIRECT",  // ④ Matrix-io 国内直连白名单（10.8 万条）
    "RULE-SET,my-proxy,proxy"         // ⑤ 通用代理（走上面动态建的 proxy 组）
  ];

  var existing = Array.isArray(config.rules) ? config.rules : [];
  config.rules = prepend.concat(existing);

  return config;
}

// ══════════════════════════════════════════════════════════════
//  matrix-ad 备选
//    Advertising.yaml   223,958 条   6.50 MB   ← 当前（覆盖最全）
//    AdBlock.yaml       102,453 条   2.78 MB   （只留核心广告域，省内存）
//    两者同为 behavior: domain，换 URL 即可回滚。
//
//  ⚠️ 首次加载要下 6.5 MB，若 raw.githubusercontent 不通会导致整份配置加载失败。
//     出问题就把 url 换成 AdBlock.yaml，或临时注释掉 matrix-ad provider
//     与 prepend 里对应的 RULE-SET 行。
// ══════════════════════════════════════════════════════════════
