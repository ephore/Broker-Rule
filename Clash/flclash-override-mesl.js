// ══════════════════════════════════════════════════════════════
//  FlClash 覆写脚本 · 完整版（日本 + 香港 + 台湾 + 美国 + 德国 + 英国 + 东南亚 + Oracle）
//
//  规则集（ephore/Broker-Rule → Clash/）
//    ├─ adblock.yaml  → RULE-SET,my-adblock,REJECT   广告（classical）
//    ├─ direct.yaml   → RULE-SET,my-direct,DIRECT    学术直连（classical）
//    ├─ jp.yaml       → RULE-SET,my-jp,🇯🇵 日本专线   券商/开发 + Cloudflare（classical）
//    ├─ hk.yaml       → RULE-SET,my-hk,🇭🇰 香港专线   Stripe/iFAST/Wise（classical）
//    ├─ tw.yaml       → RULE-SET,my-tw,🇨🇳 台湾专线   交易所/钱包/CDN（classical）
//    ├─ us.yaml       → RULE-SET,my-us,🇺🇸 美国专线   AT&T/DIRECTV/Yahoo/Reddit（classical）
//    ├─ de.yaml       → RULE-SET,my-de,🇩🇪 德国专线   N26/Kraken/Coinbase/Vodafone/UR（classical）
//    ├─ sea.yaml      → RULE-SET,my-sea,🌏 东南亚专线  Polymarket（classical）
//    ├─ sg.yaml       → RULE-SET,my-sg,🇸🇬 新加坡专线   Qwen 国际站（classical）
//    ├─ oracle.yaml   → RULE-SET,my-oracle,Oracle     Oracle 甲骨文（classical）
//    ├─ Meta.yaml     → RULE-SET,my-meta,Meta         Meta 系（FB/IG/WA/Threads，classical）
//    └─ proxy.yaml    → RULE-SET,my-proxy,MESL        通用代理：默认走 MESL 组（classical）
//
//  外部
//    └─ Matrix-io Ad  → RULE-SET,matrix-ad,REJECT  Advertising（domain，22.4 万条）
//
//  ⚠️ 脚本会同时开启 sniffer（域名嗅探）——否则 QUIC/直连 IP 的广告拦不住
//
//  ⚠️ behavior 必须和文件格式匹配：
//       classical —— Clash/*.yaml（每行带 DOMAIN / DOMAIN-SUFFIX 类型前缀）
//       domain    —— Matrix-io 的 Advertising.yaml（裸域名 +.xxx 列表）
//
//  安装（URL 导入，推荐）：
//       底部「配置」→ 右上「覆写脚本」→ ＋ → 加载方式选 URL → 粘贴
//       https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/flclash-override-mesl.js
//       → 保存
//       配置页 → 订阅卡片 ⋮ → 更多 → 覆写 → 选中本脚本 → 确定
//       首页 → 重启连接
//       ⚠️ 必须用 Raw 链接；blob 页链接会报 SyntaxError: unexpected token '<'
//       ⚠️ 只创建不关联到订阅不会生效
//
//  安装（本地粘贴）：
//       工具 → 进阶配置 → 脚本 → 添加 → 粘贴 → 保存 → 同上关联
//
//  更新：
//       FlClash ≥ 0.9.4 会记住导入 URL 并自动更新，也可手动触发刷新
//       < 0.9.4 为一次性下载，改完需重新「URL 导入」或重新粘贴
//       脚本自身的更新地址（raw，用于覆写脚本导入）：
//       https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/flclash-override-mesl.js
//       ✅ 规则集 provider 统一走 raw.githubusercontent.com（无 CDN 缓存，推送即生效）
//         若推送后仍拿旧版，多半是 FlClash 本地 ruleset 缓存，重启连接即可
//         例：https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/sea.yaml
// ══════════════════════════════════════════════════════════════

function main(config) {
  if (!config || typeof config !== "object") return config;

  // ── 0. 自定义策略组 ─────────────────────────────────────────
  //    家宽排前面：住宅 IP 对券商/支付的风控更友好
  //    日本专线已包含 MESL 全部 12 个日本节点
  var GROUPS = [
    {
      name: "🇯🇵 日本专线",
      type: "select",
      proxies: [
      "🇯🇵 日本 01 [0.3X]",
      "🇯🇵 日本 08 家宽",
      "🇯🇵 日本 09 家宽",
      "🇯🇵 日本 10 家宽",
      "🇯🇵 日本 11 家宽",
      "🇯🇵 日本 12 家宽",
      "🇯🇵 日本 01 [0.3X]",
      "🇯🇵 日本 02",
      "🇯🇵 日本 03",
      "🇯🇵 日本 04",
      "🇯🇵 日本 05",
      "🇯🇵 日本 06",
      "🇯🇵 日本 07",
      "DIRECT"
      ]
    },
    {
      name: "🇭🇰 香港专线",
      type: "select",
      proxies: [
      "🇭🇰 香港 13 家宽",
      "🇭🇰 香港 14 家宽",
      "🇭🇰 香港 15 家宽",
      "🇭🇰 香港 01",
      "🇭🇰 香港 02",
      "🇭🇰 香港 03 [0.3X]",
      "🇭🇰 香港 04",
      "🇭🇰 香港 05",
      "🇭🇰 香港 06",
      "🇭🇰 香港 07",
      "🇭🇰 香港 08",
      "🇭🇰 香港 09",
      "🇭🇰 香港 10",
      "🇭🇰 香港 11",
      "🇭🇰 香港 12",
      "DIRECT"
      ]
    },
    {
      name: "🇨🇳 台湾专线",
      type: "select",
      proxies: [
      "🇨🇳 台湾 05 家宽",
      "🇨🇳 台湾 06 家宽",
      "🇨🇳 台湾 07 家宽",
      "🇨🇳 台湾 08 家宽",
      "🇨🇳 台湾 09 家宽",
      "🇨🇳 台湾 01 [0.3X]",
      "🇨🇳 台湾 02",
      "🇨🇳 台湾 03",
      "🇨🇳 台湾 04",
      "DIRECT"
      ]
    },
    {
      name: "🇺🇸 美国专线",
      type: "select",
      proxies: [
      "🇺🇸 美国 10 家宽",
      "🇺🇸 美国 11 家宽",
      "🇺🇸 美国 12 家宽",
      "🇺🇸 美国 13 家宽",
      "🇺🇸 美国 14 家宽",
      "🇺🇸 美国 01",
      "🇺🇸 美国 02",
      "🇺🇸 美国 03",
      "🇺🇸 美国 04",
      "🇺🇸 美国 05",
      "🇺🇸 美国 06",
      "🇺🇸 美国 07",
      "🇺🇸 美国 08",
      "🇺🇸 美国 09",
      "DIRECT"
      ]
    },
    {
      // 德国专线：MESL 订阅的德国节点 + 奥地利（2026-12 由「🇪🇺 欧洲专线」改回）
      //   备注：奥地利节点在订阅里写作「🇦🇹 奧地利」（繁体「奧」，不是「奥」），拼错会在加载时报
      //   "proxy group[..]: 🇩🇪 德国专线: 'xxx' not found"
      //   英国节点已从本组移除（英国走独立的 🇬🇧 英国专线 / uk.yaml）
      name: "🇩🇪 德国专线",
      type: "select",
      proxies: [
      "🇩🇪 德国 04 家宽",
      "🇩🇪 德国 01",
      "🇩🇪 德国 02",
      "🇩🇪 德国 03",
      "🇦🇹 奧地利",
      "DIRECT"
      ]
    },
    {
      // 东南亚 + 澳门：家宽优先（"XX 家宽" 是本订阅里的住宅 IP 命名）
      name: "🌏 东南亚专线",
      type: "select",
      proxies: [
      "🇲🇾 马来西亚 01 家宽",
      "🇲🇾 马来西亚 02 家宽",
      "🇲🇾 马来西亚 03 家宽",
      "🇵🇭 菲律宾 02 家宽",
      "🇻🇳 越南 家宽",
      "🇲🇴 澳门 家宽",
      "🇵🇭 菲律宾 01",
      "🇱🇦 老挝",
      "🇰🇭 柬埔寨",
      "DIRECT"
      ]
    },
    {
      // 新加坡：MESL 订阅全部 12 个新加坡节点，家宽（住宅 IP）优先，DIRECT 兜底
      //   用途：Qwen 国际站（qwen.ai / qwen.com），后端在阿里云新加坡机房
      name: "🇸🇬 新加坡专线",
      type: "select",
      proxies: [
      "🇸🇬 新加坡 12 家宽",
      "🇸🇬 新加坡 01 [0.3X]",
      "🇸🇬 新加坡 02",
      "🇸🇬 新加坡 03",
      "🇸🇬 新加坡 04",
      "🇸🇬 新加坡 05",
      "🇸🇬 新加坡 06",
      "🇸🇬 新加坡 07",
      "🇸🇬 新加坡 08",
      "🇸🇬 新加坡 09",
      "🇸🇬 新加坡 10",
      "🇸🇬 新加坡 11",
      "DIRECT"
      ]
    },
    {
      // 英国专线：MESL 订阅的英国节点（UK），家宽优先
      //   用途：LemFi（英国 FCA EMI）、Lebara 英国站；2026-12 从 de.yaml（原 eu.yaml）迁出的 uk.yaml
      name: "🇬🇧 英国专线",
      type: "select",
      proxies: [
      "🇬🇧 英国 03 家宽",
      "🇬🇧 英国 04 家宽",
      "🇬🇧 英国 01",
      "🇬🇧 英国 02",
      "DIRECT"
      ]
    },
    {
      // Oracle 甲骨文：仅保留 DIRECT + 香港/日本/美国 家宽（13 项）
      //   原因：原 172 节点硬编码名单会与机场改版后的节点名对不上，
      //   触发 "proxy group[N]: Oracle: '🇰🇷 韩国 01' not found" 之类加载失败。
      //   家宽节点（住宅 IP）命名稳定，且 Oracle 云控制台对住宅 IP 更友好。
      name: "Oracle",
      type: "select",
      proxies: [
      "DIRECT",
      "🇭🇰 香港 03 [0.3X]",
      "🇭🇰 香港 13 家宽",
      "🇭🇰 香港 14 家宽",
      "🇭🇰 香港 15 家宽",
      "🇯🇵 日本 08 家宽",
      "🇯🇵 日本 09 家宽",
      "🇯🇵 日本 10 家宽",
      "🇯🇵 日本 11 家宽",
      "🇯🇵 日本 12 家宽",
      "🇺🇸 美国 10 家宽",
      "🇺🇸 美国 11 家宽",
      "🇺🇸 美国 12 家宽",
      "🇺🇸 美国 13 家宽",
      "🇺🇸 美国 14 家宽"
      ]
    },
    {
      // Meta 系（Facebook / Instagram / WhatsApp / Threads / Meta AI）
      //   成员：MESL 订阅里的香港、日本、美国、德国家宽节点 + 香港 03 / 日本 01 低倍率 + DIRECT
      //   家宽（住宅 IP）优先：Meta 风控对数据中心 IP 有额外挑战，
      //   住宅 IP 走登录/注册流程更稳；四个地区覆盖 Meta 全球边缘的常用落点。
      name: "Meta",
      type: "select",
      proxies: [
      "DIRECT",
      "🇭🇰 香港 03 [0.3X]",
      "🇭🇰 香港 13 家宽",
      "🇭🇰 香港 14 家宽",
      "🇭🇰 香港 15 家宽",
      "🇯🇵 日本 01 [0.3X]",
      "🇯🇵 日本 08 家宽",
      "🇯🇵 日本 09 家宽",
      "🇯🇵 日本 10 家宽",
      "🇯🇵 日本 11 家宽",
      "🇯🇵 日本 12 家宽",
      "🇺🇸 美国 10 家宽",
      "🇺🇸 美国 11 家宽",
      "🇺🇸 美国 12 家宽",
      "🇺🇸 美国 13 家宽",
      "🇺🇸 美国 14 家宽",
      "🇩🇪 德国 04 家宽"
      ]
    }
  ];

  if (!Array.isArray(config["proxy-groups"])) config["proxy-groups"] = [];
  GROUPS.forEach(function (g) {
    var i = config["proxy-groups"].findIndex(function (x) {
      return x && x.name === g.name;
    });
    if (i >= 0) config["proxy-groups"][i] = g;
    else config["proxy-groups"].unshift(g);
  });

  // ── 0.4 健康检查地址改成 HTTPS ─────────────────────────────
  //    原因：mihomo 的 URL 测速会「连发两次」——先 HEAD 探一下再正式请求。
  //      · http://cp.cloudflare.com/generate_204 是 captive-portal 探测点，
  //        部分机场会劫持它做跳转 / 登录，且不支持重复 HEAD → 第二次请求
  //        返回非 204，节点被误判为死亡，日志刷
  //        "failed to get the second response ... io: read/write on closed pipe"。
  //      · HTTPS 有 TLS 握手，劫持者拿不到合法证书就没法劫持，测速更可信。
  //    只改「测速地址」，不动业务流量走向。
  var HEALTH_URL = "https://www.gstatic.com/generate_204";
  var HEALTH = {
    enable: true,
    url: HEALTH_URL,
    interval: 300,
    lazy: true,
    timeout: 5000
  };
  config["proxy-groups"] = config["proxy-groups"] || [];
  config["proxy-groups"].forEach(function (g) {
    if (!g || g.name === "GLOBAL") return;
    g["health-check"] = Object.assign({}, HEALTH);
    // 分组级 URL 测试（fallback / url-test 才用，select 无副作用）
    if (g.type === "url-test" || g.type === "fallback") g.url = HEALTH_URL;
    g.interval = g.interval || 300;
  });
  if (Array.isArray(config["proxies"])) {
    config["proxies"].forEach(function (p) {
      if (p) p["health-check"] = Object.assign({}, HEALTH);
    });
  }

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
      path: "./ruleset/my-direct.yaml", interval: 3600
    },

    "my-adblock": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/adblock.yaml",
      path: "./ruleset/my-adblock.yaml", interval: 86400
    },

    // Centralmatrix3/Matrix-io · Advertising（去广告主规则集，替代原 blackmatrix7）
    //   223,958 条 / 6.50 MB，纯 "+.域名" 格式 → behavior: domain，无 IP-CIDR。
    //   与 AdBlock.yaml（102,453 条 / 2.78 MB）的关系：Advertising 是超集，
    //   AdBlock 的 84.7% 都在 Advertising 里，另有 13.7 万条 Advertising 独有。
    //   已实测：零条两段式父域（不会误伤整段），apple/google/cloudflare/github
    //   /bilibili/qq 等大站均未被收录。
    //   ⚠️ 相比原 bm7 Advertising_Classical.yaml（131,987 条）多 9.2 万条，
    //      代价是丢了那 428 条 IP-CIDR，硬编码 IP 的广告改由 sniffer
    //      (parse-pure-ip: true) 嗅出域名后匹配。
    "matrix-ad": {
      type: "http", behavior: "domain", format: "yaml",
      url: "https://raw.githubusercontent.com/Centralmatrix3/Matrix-io/master/Ruleset/Clash/Advertising.yaml",
      path: "./ruleset/matrix-ad.yaml", interval: 86400
    },

    // 日本：classical 格式（jp.yaml 已并入 Cloudflare 的 15 个 IP 段）
    "my-jp": {
      type: "http", behavior: "classical", format: "yaml",
      // 全仓库统一走 raw.githubusercontent.com（无 CDN 缓存，推送即生效）
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/jp.yaml",
      path: "./ruleset/my-jp.yaml", interval: 86400
    },

    // 香港：classical 格式（全部 DOMAIN-SUFFIX，无关键字匹配）
    "my-hk": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/hk.yaml",
      path: "./ruleset/my-hk.yaml", interval: 86400
    },

    // 台湾：domain 格式
    "my-tw": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/tw.yaml",
      path: "./ruleset/my-tw.yaml", interval: 86400
    },

    // 美国：domain 格式
    "my-us": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/us.yaml",
      path: "./ruleset/my-us.yaml", interval: 86400
    },

    // 德国（原 eu）：classical 格式（含 DOMAIN-KEYWORD,s2xiwm.）
    "my-de": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/de.yaml",
      path: "./ruleset/my-de.yaml", interval: 86400
    },

    // 英国：classical 格式（LemFi / Lebara 英国站，2026-12 从 de.yaml 迁出）
    "my-uk": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/uk.yaml",
      path: "./ruleset/my-uk.yaml", interval: 86400
    },

    // Oracle 甲骨文：classical 格式（官方站点/文档/云控制台/产品域）
    "my-oracle": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/oracle.yaml",
      path: "./ruleset/my-oracle.yaml", interval: 86400
    },

    // 东南亚：classical 格式（Polymarket 专用域名）
    "my-sea": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/sea.yaml",
      path: "./ruleset/my-sea.yaml", interval: 86400
    },

    // 新加坡：classical 格式（Qwen 国际站）
    "my-sg": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/sg.yaml",
      path: "./ruleset/my-sg.yaml", interval: 86400
    },

    // Meta 系：classical 格式（FB / IG / WhatsApp / Threads / Meta AI，125 条）
    "my-meta": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/Meta.yaml",
      path: "./ruleset/my-meta.yaml", interval: 86400
    },

    // 通用代理：classical 格式（目前 0 条，按需往 Clash/proxy.yaml 加）
    //   目标策略是订阅自带的 MESL 组（select，173 个节点）——
    //   不是脚本新建的组，所以 GROUPS 里不要定义同名组，否则会把订阅的 MESL 覆盖掉。
    "my-proxy": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/proxy.yaml",
      path: "./ruleset/my-proxy.yaml", interval: 86400
    }
  };

  config["rule-providers"] = Object.assign({}, config["rule-providers"], PROVIDERS);

  // ── 2. 规则顺序（自上而下，命中即停）────────────────────────
  var prepend = [
    "RULE-SET,my-direct,DIRECT",   // ① 学术白名单
    "RULE-SET,my-adblock,REJECT",  // ② 自定义广告
    "RULE-SET,matrix-ad,REJECT",   // ③ Matrix-io Advertising（22.4 万条）
    "RULE-SET,my-proxy,MESL",      // ④ 通用代理：默认走 MESL 组（订阅自带）
                                   //   ⚠️ 必须排在 my-jp 之前 —— 否则 Cloudflare 的 IP-CIDR 会先吃掉
                                   //   proxy.yaml 里的 Cloudflare 托管站（如 hdhaven.com → 104.21.16.1 ∈ 104.16.0.0/13）
    "RULE-SET,my-hk,🇭🇰 香港专线",  // ⑤ 香港：Stripe / iFAST / Wise（排 jp 前：jp 含 Cloudflare IP-CIDR，
                                   //   否则会先吃掉 hk 域名如 cashi.com → 172.64.0.0/13）
    "RULE-SET,my-tw,🇨🇳 台湾专线",  // ⑥ 台湾：交易所 / 钱包 / CDN
    "RULE-SET,my-de,🇩🇪 德国专线",   // ⑦ 德国：N26 / Kraken / Coinbase / Vodafone / UR
    "RULE-SET,my-us,🇺🇸 美国专线",  // ⑧ 美国：AT&T / DIRECTV / Yahoo / Reddit
    "RULE-SET,my-sea,🌏 东南亚专线", // ⑨ 东南亚：Polymarket / Hyperliquid / PolyEase / predict.fun / trade.xyz
    "RULE-SET,my-sg,🇸🇬 新加坡专线", // ⑩ 新加坡：Qwen 国际站
    "RULE-SET,my-uk,🇬🇧 英国专线",   // ⑪ 英国：LemFi / Lebara / TransferGo 英国站
    "RULE-SET,my-jp,🇯🇵 日本专线",  // ⑫ 日本：券商 / 开发工具（含 Cloudflare IP-CIDR，放后面）
    "RULE-SET,my-oracle,Oracle",   // ⑬ Oracle 甲骨文
    "RULE-SET,my-meta,Meta"        // ⑭ Meta：FB / IG / WhatsApp / Threads / Meta AI
  ];

  var existing = Array.isArray(config.rules) ? config.rules : [];
  config.rules = prepend.concat(existing);

  return config;
}

// ══════════════════════════════════════════════════════════════
//  matrix-ad 备选
//    Advertising.yaml   223,958 条   6.50 MB   ← 当前（覆盖最全）
//    AdBlock.yaml       102,453 条   2.78 MB   （只留核心广告域，省内存）
//    两者同为 behavior: domain，换 URL 即可降级。
//
//  ⚠️ 首次加载要下 6.5 MB，若 raw.githubusercontent 不通会导致整份配置加载失败。
//     出问题就把 url 换成 AdBlock.yaml，或临时注释掉 matrix-ad provider
//     与 prepend 里对应的 RULE-SET 行。
// ══════════════════════════════════════════════════════════════
