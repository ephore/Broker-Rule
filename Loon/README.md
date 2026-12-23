# Loon 分流规则

与 `Clash/` 目录一一对应，共 **1405 条**规则（逐文件条数与 `Clash/*.yaml` 完全一致，由 `scripts/sync_loon.py --check` 校验）。

| 文件 | 条数 | [Rule] 里指定的策略 | 对应 Clash 文件 |
|---|---|---|---|
| `adblock.list` | 136 | `REJECT` | Clash/adblock.yaml |
| `direct.list` | 61 | `DIRECT` | Clash/direct.yaml |
| `meta.list` | 142 | `Meta` | Clash/Meta.yaml（Meta 系：Facebook / Instagram / WhatsApp / Threads / Meta AI，已剔除 432 条仿冒与停放域名） |
| `jp.list` | 126 | `🇯🇵 日本专线` | Clash/jp.yaml（含 Cloudflare 15 个 IPv4 + 7 个 IPv6 段） |
| `hk.list` | 183 | `🇭🇰 香港专线` | Clash/hk.yaml |
| `tw.list` | 202 | `🇨🇳 台湾专线` | Clash/tw.yaml |
| `us.list` | 334 | `🇺🇸 美国专线` | Clash/us.yaml |
| `de.list` | 83 | `🇩🇪 德国专线` | Clash/de.yaml（N26 / Kraken / Coinbase / Vodafone / UR / 风控 等；2026-12 由 eu 改回 de） |
| `sea.list` | 80 | `🌏 东南亚专线` | Clash/sea.yaml（Polymarket / Hyperliquid / PolyEase / predict.fun / trade.xyz / Maya） |
| `sg.list` | 8 | `🇸🇬 新加坡专线` | Clash/sg.yaml（Qwen 国际站：qwen.ai / qwen.com / qwenchat.com / qwenlm.ai + RockFlow：rockflow.ai / rockflow.tech / rockflow.net / bobby.ai） |
| `uk.list` | 23 | `🇬🇧 英国专线` | Clash/uk.yaml（英国：LemFi / RightCard + Lebara 英国站 + TransferGo；2026-12 从 de.yaml 迁出） |
| `oracle.list` | 24 | `Oracle` | Clash/oracle.yaml（Oracle 甲骨文：主站 / 文档 / 云控制台 / 产品域 / 收购关联网站 / Eloqua·Oracle Infinity） |
| `proxy.list` | 3 | `MESL` | Clash/proxy.yaml（通用代理：没专门地区需求、也不该直连的域名，策略是订阅自带的 MESL 组） |

韩国专线没有独立规则集：原 `Clash/kr.yaml` 一直是空文件（0 条），已于 2026-12 删除；Polymarket 等 Korea 相关域名统一放在 `sea.yaml`。

## 使用方法

把下面这段加到 Loon 配置的 `[Rule]` 段（**顺序不能乱**，自上而下匹配、命中即停；此处顺序与 `Clash/flclash-override-mesl.js` 的 `prepend` 一致（Loon 无 bm7-ad）：direct → adblock → proxy → meta → jp → tw → hk → de → us → sea → sg → uk → oracle）：

```
[Rule]
# ① 学术出版直连
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/direct.list,DIRECT
# ② 自定义去广告
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/adblock.list,REJECT
# ③ blackmatrix7 去广告（如需与 FlClash 完全对齐，再补这一行）
# RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/bm7-ad.list,REJECT

# ④ 通用代理（走 MESL 组）—— 必须排在 jp 之前，Cloudflare IP-CIDR 在 jp.list 里
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/proxy.list,MESL

# ⑤ Meta 系（FB / IG / WhatsApp / Threads / Meta AI）
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/meta.list,Meta

# ⑤–⑫ 分区专线（策略名需与 Loon 配置一致）
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/jp.list,🇯🇵 日本专线
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/tw.list,🇨🇳 台湾专线
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/hk.list,🇭🇰 香港专线
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/de.list,🇩🇪 德国专线
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/us.list,🇺🇸 美国专线
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/sea.list,🌏 东南亚专线
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/sg.list,🇸🇬 新加坡专线
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/uk.list,🇬🇧 英国专线
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Loon/oracle.list,Oracle

# 兜底（FINAL 只能写在配置里）
FINAL,PROXY
```

## 策略名写在 [Rule] 里，不在 .list 里

`.list` 文件**只包含规则本身**（`DOMAIN-SUFFIX,x` / `IP-CIDR,x`），不带策略名。
策略在 `[Rule]` 段的 `RULE-SET,<url>,<策略>` 指定。

## 必做：在 Loon 里建同名策略

`.list` 里的目标策略名必须和 Loon 配置里的一致，否则规则不生效。需要建：

`🇯🇵 日本专线`、`🇭🇰 香港专线`、`🇨🇳 台湾专线`、`🇺🇸 美国专线`、`🇪🇺 欧洲专线`、`🌏 东南亚专线`、`🇸🇬 新加坡专线`、`Oracle`、`Meta`、`MESL`（MESL 是订阅自带组，不用新建）

或者把 `.list` 里的策略名全局替换成你已有的策略名。

## 与 Clash 版的差异

1. **无 `payload:` 包装** —— Loon 的 `.list` 每行就是一条规则
2. **顺序即优先级** —— Clash 版靠脚本 `prepend` 插到最前；Loon 版靠 `[Rule]` 段里的书写顺序，**RULE-SET 必须写在原有规则之前**
3. **`FINAL` 不能写进 .list** —— 只能写在配置的 `[Rule]` 段末尾
4. **Loon 没有覆写脚本机制** —— 改规则只能改 `.list` 或 `[Rule]` 段，没有 FlClash 那种 `main(config)` 注入
5. **`Clash/sea.yaml` 与 `jp.list` 的 Cloudflare 段并存时** —— `sea.list` 排在 `jp.list` 之前的写法只影响两者重叠的域名（目前无重叠），Cloudflare IP 段仍归 `jp.list`

## 转换对照

| Clash 写法 | Loon 写法 |
|---|---|
| `+.example.com`（domain 格式） | `DOMAIN-SUFFIX,example.com` |
| `example.com`（domain 格式） | `DOMAIN,example.com` |
| `DOMAIN-SUFFIX,example.com` | `DOMAIN-SUFFIX,example.com` |
| `DOMAIN,secure.fundsupermart.com` | `DOMAIN,secure.fundsupermart.com` |
| `IP-CIDR,1.2.3.0/24` | `IP-CIDR,1.2.3.0/24` |

策略名不写进 `.list`，由上面 `[Rule]` 段的 `RULE-SET,<url>,<策略>` 指定。

## 注意事项

- `.list` 里**没有注释**（Loon 对规则文件注释的支持依版本而定，为保证解析稳定，注释统一放本 README）
- `jp.list` 含 Cloudflare 的 15 个 IPv4 + 7 个 IPv6 段 → 所有 Cloudflare 站点走日本节点，注意节点负载
- 规则集是**远程引用**，统一走 `raw.githubusercontent.com`（无 CDN 缓存，推送即生效）；直连不通时用代理访问，或临时换 `gcore.jsdelivr.net` 镜像（CDN 有 12–24h 缓存滞后，改规则后别指望立刻生效）

## 同步机制

`Loon/` 是 `Clash/` 的派生产物，**不要单独手改 `.list`**。改完 `Clash/*.yaml` 后执行：

```
python scripts/sync_loon.py          # 从 Clash/*.yaml 重新生成 Loon/*.list
python scripts/sync_loon.py --check  # CI 用：任一文件不同步则退出码 1
```

转换规则：`'+.x.com'`→`DOMAIN-SUFFIX,x.com`，`'x.com'`→`DOMAIN,x.com`，已含类型前缀的行（`IP-CIDR,` 等）原样保留。
