// ══════════════════════════════════════════════════════════════
//  FlClash 覆写脚本 · 完整版（日本 + 香港 + 台湾 + 美国 + 德国 + 东南亚 + Oracle）
//
//  规则集（ephore/Broker-Rule → Clash/）
//    ├─ adblock.yaml  → RULE-SET,my-adblock,REJECT   广告（classical）
//    ├─ direct.yaml   → RULE-SET,my-direct,DIRECT    学术直连（classical）
//    ├─ jp.yaml       → RULE-SET,my-jp,🇯🇵 日本专线   券商/开发 + Cloudflare（classical）
//    ├─ hk.yaml       → RULE-SET,my-hk,🇭🇰 香港专线   Stripe/iFAST/Wise（classical）
//    ├─ tw.yaml       → RULE-SET,my-tw,🇨🇳 台湾专线   交易所/钱包/CDN（classical）
//    ├─ us.yaml       → RULE-SET,my-us,🇺🇸 美国专线   AT&T/DIRECTV/Yahoo/Reddit（classical）
//    ├─ de.yaml       → RULE-SET,my-de,🇩🇪 德国专线   N26/Kraken/Coinbase（classical）
//    ├─ sea.yaml      → RULE-SET,my-sea,🌏 东南亚专线  Polymarket（classical）
//    └─ oracle.yaml   → RULE-SET,my-oracle,Oracle     Oracle 甲骨文（classical）
//
//  外部
//    └─ blackmatrix7 → RULE-SET,bm7-ad,REJECT
//
//  ⚠️ 脚本会同时开启 sniffer（域名嗅探）——否则 QUIC/直连 IP 的广告拦不住
//
//  ⚠️ behavior 必须和文件格式匹配：本脚本全部 provider 均为 "classical"
//       （Clash/*.yaml 每行都带 DOMAIN / DOMAIN-SUFFIX 类型前缀）
//       新增规则集时若用裸域名格式，behavior 才写 "domain"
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
      name: "🇩🇪 德国专线",
      type: "select",
      proxies: [
      "🇩🇪 德国 04 家宽",
      "🇩🇪 德国 01",
      "🇩🇪 德国 02",
      "🇩🇪 德国 03",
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
      // Oracle 甲骨文：MESL 订阅全部 172 个节点（含 DIRECT 兜底）
      name: "Oracle",
      type: "select",
      proxies: [
      "DIRECT",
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
      "🇭🇰 香港 13 家宽",
      "🇭🇰 香港 14 家宽",
      "🇭🇰 香港 15 家宽",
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
      "🇸🇬 新加坡 12 家宽",
      "🇨🇳 台湾 01 [0.3X]",
      "🇨🇳 台湾 02",
      "🇨🇳 台湾 03",
      "🇨🇳 台湾 04",
      "🇨🇳 台湾 05 家宽",
      "🇨🇳 台湾 06 家宽",
      "🇨🇳 台湾 07 家宽",
      "🇨🇳 台湾 08 家宽",
      "🇨🇳 台湾 09 家宽",
      "🇲🇴 澳门 家宽",
      "🇵🇭 菲律宾 01",
      "🇵🇭 菲律宾 02 家宽",
      "🇲🇾 马来西亚 01 家宽",
      "🇲🇾 马来西亚 02 家宽",
      "🇲🇾 马来西亚 03 家宽",
      "🇹🇭 泰国 01",
      "🇹🇭 泰国 02 家宽",
      "🇮🇳 印度 01",
      "🇮🇳 印度 02",
      "🇮🇳 印度 03",
      "🇮🇩 印度尼西亚",
      "🇻🇳 越南 家宽",
      "🇰🇭 柬埔寨",
      "🇧🇩 孟加拉国",
      "🇳🇵 尼泊尔",
      "🇲🇳 蒙古国 家宽",
      "🇲🇲 缅甸",
      "🇱🇦 老挝",
      "🇰🇵 朝鲜",
      "🇦🇺 澳大利亚 01 家宽",
      "🇦🇺 澳大利亚 02 家宽",
      "🇦🇺 澳大利亚 03 家宽",
      "🇳🇿 新西兰 家宽",
      "🇯🇵 日本 01 [0.3X]",
      "🇯🇵 日本 02",
      "🇯🇵 日本 03",
      "🇯🇵 日本 04",
      "🇯🇵 日本 05",
      "🇯🇵 日本 06",
      "🇯🇵 日本 07",
      "🇯🇵 日本 08 家宽",
      "🇯🇵 日本 09 家宽",
      "🇯🇵 日本 10 家宽",
      "🇯🇵 日本 11 家宽",
      "🇯🇵 日本 12 家宽",
      "🇰🇷 韩国 01",
      "🇰🇷 韩国 02",
      "🇰🇷 韩国 03 家宽",
      "🇰🇷 韩国 04 家宽",
      "🇰🇷 韩国 05 家宽",
      "🇺🇸 美国 01",
      "🇺🇸 美国 02",
      "🇺🇸 美国 03",
      "🇺🇸 美国 04",
      "🇺🇸 美国 05",
      "🇺🇸 美国 06",
      "🇺🇸 美国 07",
      "🇺🇸 美国 08",
      "🇺🇸 美国 09",
      "🇺🇸 美国 10 家宽",
      "🇺🇸 美国 11 家宽",
      "🇺🇸 美国 12 家宽",
      "🇺🇸 美国 13 家宽",
      "🇺🇸 美国 14 家宽",
      "🇨🇦 加拿大 01 家宽",
      "🇨🇦 加拿大 02 家宽",
      "🇲🇽 墨西哥 01",
      "🇲🇽 墨西哥 02 家宽",
      "🇧🇷 巴西 01",
      "🇧🇷 巴西 02",
      "🇭🇳 洪都拉斯",
      "🇨🇱 智利",
      "🇦🇷 阿根廷 家宽",
      "🇺🇾 乌拉圭 家宽",
      "🇬🇫 法属圭亚那",
      "🇨🇴 哥伦比亚",
      "🇪🇨 厄瓜多尔 家宽",
      "🇵🇪 秘鲁",
      "🇧🇴 玻利维亚",
      "🇩🇪 德国 01",
      "🇩🇪 德国 02",
      "🇩🇪 德国 03",
      "🇩🇪 德国 04 家宽",
      "🇬🇧 英国 01",
      "🇬🇧 英国 02",
      "🇬🇧 英国 03 家宽",
      "🇬🇧 英国 04 家宽",
      "🇫🇷 法国 01",
      "🇫🇷 法国 02",
      "🇫🇷 法国 03 家宽",
      "🇳🇱 荷兰",
      "🇪🇸 西班牙",
      "🇮🇪 爱尔兰",
      "🇮🇹 意大利",
      "🇱🇺 卢森堡",
      "🇨🇭 瑞士",
      "🇩🇰 丹麦",
      "🇫🇮 芬兰",
      "🇸🇪 瑞典",
      "🇳🇴 挪威",
      "🇦🇹 奧地利",
      "🇨🇿 捷克 家宽",
      "🇦🇲 亚美尼亚",
      "🇸🇮 斯洛文尼亚",
      "🇭🇷 克罗地亚",
      "🇮🇸 冰岛",
      "🇹🇷 土耳其 家宽",
      "🇧🇪 比利时",
      "🇵🇹 葡萄牙",
      "🇵🇱 波兰",
      "🇱🇹 立陶宛",
      "🇪🇪 爱沙尼亚",
      "🇱🇻 拉脫维亚",
      "🇭🇺 匈牙利",
      "🇷🇺 俄罗斯",
      "🇺🇦 乌克兰",
      "🇲🇩 摩尔多瓦",
      "🇷🇴 罗马尼亚",
      "🇧🇬 保加利亚",
      "🇷🇸 塞尔维亚",
      "🇲🇰 北马其顿",
      "🇮🇶 伊拉克",
      "🇬🇷 希腊",
      "🇲🇹 马耳他",
      "🇮🇱 以色列",
      "🇹🇿 坦桑尼亚",
      "🇦🇿 阿塞拜疆",
      "🇪🇬 埃及",
      "🇦🇪 迪拜",
      "🇸🇦 沙特阿拉伯",
      "🇺🇿 乌茲別克",
      "🇰🇿 哈萨克 家宽",
      "🇶🇦 卡塔尔",
      "🇹🇯 塔吉克",
      "🇵🇰 巴基斯坦",
      "🇧🇭 巴林 家宽",
      "🇩🇿 阿尔及利亚",
      "🇳🇬 尼日利亚 01",
      "🇳🇬 尼日利亚 02",
      "🇪🇹 埃塞俄比亚 家宽",
      "🇦🇴 安哥拉",
      "🇰🇪 肯尼亚",
      "🇿🇦 南非",
      "🇬🇱 格陵兰岛",
      "🇦🇶 南极洲",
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
      path: "./ruleset/my-adblock.yaml", interval: 3600
    },

    // blackmatrix7 去广告 · 全量版（131,987 条）
    //   精简版 Advertising.yaml            545 条 / 15 KB    ← 以前用的
    //   全量版 Advertising_Classical.yaml  131,987 条 / 4.4 MB ← 现在用的
    //   全量版含 115,185 条 DOMAIN-SUFFIX + 16,257 条 DOMAIN + 428 条 IP-CIDR
    //   想省内存可用 Advertising_Domain.yaml（13.1 万条，无 IP 规则，3.2 MB）
    "bm7-ad": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/release/rule/Clash/Advertising/Advertising_Classical.yaml",
      path: "./ruleset/bm7-ad.yaml", interval: 3600
    },

    // 日本：classical 格式（jp.yaml 已并入 Cloudflare 的 15 个 IP 段）
    "my-jp": {
      type: "http", behavior: "classical", format: "yaml",
      // 全仓库统一走 raw.githubusercontent.com（无 CDN 缓存，推送即生效）
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/jp.yaml",
      path: "./ruleset/my-jp.yaml", interval: 3600
    },

    // 香港：classical 格式（全部 DOMAIN-SUFFIX，无关键字匹配）
    "my-hk": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/hk.yaml",
      path: "./ruleset/my-hk.yaml", interval: 3600
    },

    // 台湾：domain 格式
    "my-tw": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/tw.yaml",
      path: "./ruleset/my-tw.yaml", interval: 3600
    },

    // 美国：domain 格式
    "my-us": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/us.yaml",
      path: "./ruleset/my-us.yaml", interval: 3600
    },

    // 德国：classical 格式（含 DOMAIN-KEYWORD,s2xiwm.）
    "my-de": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/de.yaml",
      path: "./ruleset/my-de.yaml", interval: 3600
    },

    // Oracle 甲骨文：classical 格式（官方站点/文档/云控制台/产品域）
    "my-oracle": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/oracle.yaml",
      path: "./ruleset/my-oracle.yaml", interval: 3600
    },

    // 东南亚：classical 格式（Polymarket 专用域名）
    "my-sea": {
      type: "http", behavior: "classical", format: "yaml",
      url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Clash/sea.yaml",
      path: "./ruleset/my-sea.yaml", interval: 3600
    }
  };

  config["rule-providers"] = Object.assign({}, config["rule-providers"], PROVIDERS);

  // ── 2. 规则顺序（自上而下，命中即停）────────────────────────
  var prepend = [
    "RULE-SET,my-direct,DIRECT",      // ① 学术白名单
    "RULE-SET,my-adblock,REJECT",     // ② 自定义广告
    "RULE-SET,bm7-ad,REJECT",         // ③ blackmatrix7
    "RULE-SET,my-hk,🇭🇰 香港专线",     // ④ 香港：Stripe / iFAST / Wise
    "RULE-SET,my-tw,🇨🇳 台湾专线",     // ⑤ 台湾：交易所 / 钱包 / CDN
    "RULE-SET,my-sea,🌏 东南亚专线",   // ⑥ 东南亚：Polymarket / Hyperliquid / PolyEase / predict.fun / trade.xyz
    "RULE-SET,my-jp,🇯🇵 日本专线",     // ⑦ 日本：券商 / 开发工具
    "RULE-SET,my-us,🇺🇸 美国专线",      // ⑧ 美国：AT&T / DIRECTV / Yahoo / Reddit
    "RULE-SET,my-de,🇩🇪 德国专线",      // ⑨ 德国：N26 / Kraken / Coinbase
    "RULE-SET,my-oracle,Oracle"       // ⑩ Oracle 甲骨文
  ];

  var existing = Array.isArray(config.rules) ? config.rules : [];
  config.rules = prepend.concat(existing);

  return config;
}

// ══════════════════════════════════════════════════════════════
//  bm7-ad 可选清单
//    精简  Advertising.yaml                     545 条    15 KB
//    全量  Advertising_Classical.yaml      131,987 条   4.4 MB  ← 当前
//    全量  Advertising_Domain.yaml         131,442 条   3.2 MB  （无 IP 规则）
//    全量  Advertising_Classical_No_Resolve.yaml  同全量 + no-resolve（更快）
//
//  ⚠️ 首次加载要下 4.4 MB，若 jsDelivr 不通会导致整份配置加载失败。
//     出问题就把 url 换回 Advertising.yaml 即可回滚。
// ══════════════════════════════════════════════════════════════