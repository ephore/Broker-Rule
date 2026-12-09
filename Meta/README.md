# Meta 规则集（Clash / Loon）

Meta（原 Facebook）公司域名规则集，取自 [KaringX/karing-ruleset](https://github.com/KaringX/karing-ruleset)
的 `sing/geo/geosite/meta.json`，转换 + 清洗而来。

| 文件 | 格式 | 条数 |
| --- | --- | --- |
| `Meta/meta.yaml` | Clash classical payload（`payload:` 列表） | 131 |
| `Meta/meta.list` | Loon / Shadowrocket 纯文本 | 131 |

两个文件内容一一对应，全部 CRLF 换行。

## 与 Clash/*.yaml 的关系

**独立体系，不参与 10 个地区分组**（direct / adblock / jp / tw / hk / de / us / sea / sg / oracle）。
`Clash/*.yaml` 按"落地地区"组织（券商、交易所、支付），本目录按"公司"组织，两者互不影响。
要用就直接在配置里 `RULE-SET` 引用，自己指定策略组。

## 上游 → 本地

上游 557 条（`domain` 2 + `domain_suffix` 555），清洗后保留 131 条，剔除 432 条。

**剔除依据**（2026-12-09 实测，不是估计）：

1. **仿冒拼写** —— `facebok.com`、`acebooik.com`、`instagramm.com`、`instagrm.com` 这类。
   逐条 `curl -I` 验证结果：全部 301 到 `https://www.facebook.com/` 或 `https://www.instagram.com/`，
   响应带 `x-fb-debug` 头、正文是「Facebook - 登录或注册」的通用落地页。也就是说这些域名
   **已经被 Meta 自己接管**（抢注防护），访问它们最终仍然落在 `facebook.com`，规则写进去纯属浪费。
2. **历史品牌 / 粉丝站 / 营销站** —— `facebook-texas-holdem.com`、`facebooknude.com`、
   `hackfacebook.com`、`instagramtakipcisatinal.net`、`facebookswagstore.com` 等，
   域名主体已不属于 Meta 现行业务链路。
3. **停放 / 失效** —— 无 A 记录或仅空壳（`whatsapp.org`、`facebook.br`、`oculusconnect.com`…）。
4. **误收的第三方** —— `muse.ai`、`vibes.ai`、`llama.com`、`sportstream.com`、`thefind.com`、
   `fbbmarket.com` 等，不属于 Meta。

**保留的部分**：品牌主域（`meta.com` / `facebook.com` / `instagram.com` / `whatsapp.com` /
`threads.net` / `wa.me`）+ 官方短链（`fb.me` / `fb.watch` / `fb.gg` / `m.me` / `ig.me` / `ocul.us` /
`fburl.com` / `fbwat.ch`）+ 开发者基建（React / Relay / Jest / GraphQL / Hack / HHVM / Flow /
PyTorch / RocksDB / MC Router / Litho / ComponentKit / fastText 等 `*.org *.dev *.io`）+
Meta AI（`meta.ai` / `metaaiusercontent.com` / `metaaivm.com`）+ 老品牌（thefacebook / friendfeed /
Parse / CrowdTangle / Internet.org / Onavo / Oculus VR）。

> 根域无记录但子域有主机的后缀（`facebook.net`、`fbcdn-a.akamaihd.net`、`cdninstagram.com`、
> `igcdn.com`、`oculuscdn.com`、`atmeta.com`、`tfbnw.net`）**刻意保留**：真实主机长在子域上
> （`static.xx.fbcdn.net`、`scontent.xx.fbcdn.net`、`instagram.fxxx-1.fna.fbcdn.net`），
> `DOMAIN-SUFFIX` 按域树匹配，子域照常命中。

## 用法示例

Clash / mihomo：

```yaml
rule-providers:
  meta:
    type: http
    behavior: classical
    format: yaml
    interval: 86400
    url: "https://raw.githubusercontent.com/ephore/Broker-Rule/main/Meta/meta.yaml"

rules:
  - RULE-SET,meta,🤖 AI      # 或你自建的任何策略组
```

Loon：

```
RULE-SET,https://raw.githubusercontent.com/ephore/Broker-Rule/main/Meta/meta.list,META
```

## 重新生成

上游更新后，重新抓 `meta.json` 再走一遍同样的清洗即可；本目录不做自动同步，
避免上游把新一批仿冒域名加回来时静默污染。
