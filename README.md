# 王俊崴 Wang Junwei — 个人作品集

> 作曲 / 影视配乐 / 声音设计 · 2026

<p>
  <img src="docs/preview-desktop.jpg" alt="桌面版预览：首页" width="68%">
  <img src="docs/preview-mobile.jpg" alt="手机版预览：首页" width="24%">
</p>

<p>
  <img src="docs/preview-about.jpg" alt="关于区：新肖像与 Hip-Hop / 国风 创作重心" width="32%">
  <img src="docs/preview-archive.jpg" alt="视觉档案：三张设计海报" width="32%">
  <img src="docs/preview-covers.jpg" alt="音频作品：纯几何波形封面" width="32%">
</p>

一个以**作品**为先的作曲家个人网站：35 件作品按 5 种风格归类，可筛选、搜索、连续播放；电影作品以影院弹窗打开。纯静态 HTML / CSS / JavaScript，无框架、无构建步骤、无第三方运行时依赖。

- 中文 / English 全站切换（包括作品说明、筛选、播放器、弹窗、配色面板）
- 6 套以青色、普鲁士蓝、紫色为基调的配色，可实时切换并记住选择
- 自制 SVG logo、内嵌波形播放器、进度拖动、上一首/下一首、音量、系统媒体键
- 网易云音乐人主页直达（穆之 MlinzWine）
- 视觉档案：The Composer's Silence、声影合辑、新声创作社 3 张设计图
- 履历：项目、工作、教育、校园与证书；包含本班班长、校电视台剪辑部核心成员、录音师协会赛事获奖等
- 联系方式：QQ 邮箱与微信号 MlinzWine（复制微信号）
- 新肖像与 OFF-SCREEN 个人照片 20 张（来自桌面「个人照片」文件夹，方形缩略图 + 灯箱相册）；纯几何音频封面（按每首作品的波形生成）
- 所有字体自托管；所有作品与海报存放在项目内
- 适合长期迭代：项目内容与 UI 分离，GitHub Actions 自动发布

---

## 当前内容

| 项目 | 数量 |
| --- | --- |
| 全部作品 | 35 |
| 音频作品 | 30（WAV 12 / MP3 18） |
| 影像作品 | 5（MP4） |
| 风格分类 | 影视与管弦 10 / 舞台与室内乐 4 / 电子与实验 5 / 流行·说唱·摇滚 7 / 氛围与声音设计 9 |
| 网易云已发行封面 | 9 |
| 配色方案 | 6 |
| OFF-SCREEN 个人照片 | 20（另有主肖像 1 张） |

去重规则：同一作品同时存在 WAV 与 MP3 副本时，优先保留 **WAV**（例如 `aigc音乐/` 下的无损母带）。`aigc音乐_副本`、`转格式工程` 等重复目录没有重复入库。影像只选了一个可用于网页的版本。

另外发现并合并了 2 组**文件名不同但文件内容完全相同**的音频：

- `伴奏.mp3` 与 `Irene 昭君.mp3` → 保留《Irene · 昭君》，旧名作为搜索别名；
- `王超越毕联.mp3` 与 `摇滚实验.mp3` → 保留《摇滚实验》，旧名作为搜索别名，并把「王超越毕联」写进作品说明。

因此最终为 **35 张完全独立的作品卡片**。旧文件名写在对应条目的 `aliases` 字段里，搜索「伴奏」「王超越毕联」仍能找到它们。以后若有真正独立的伴奏或另一个版本，再补入即可。

### 作品区界面

![作品区](docs/preview-works.jpg)

> 影像作品《大明劫》的 978 MB 源文件本身带有「样片」水印；网页版沿用该版本。等最终版出来，替换 `assets/media/video/damingjie.mp4` 与 `assets/img/posters/damingjie.webp` 即可。

### OFF-SCREEN 个人相册

<p>
  <img src="docs/preview-photos.jpg" alt="OFF-SCREEN 20 张个人照片相册" width="64%">
  <img src="docs/preview-photo-lightbox.jpg" alt="个人照片灯箱：国风" width="34%">
</p>

> 20 张全部来自桌面「个人照片」文件夹；带「即梦AI / AI生成」水印的《望远镜》《场记板》《夜影》三张已裁掉水印边缘。照片墙是 5 列方形缩略图（随屏幕缩到 4 / 3 / 2 列），点击打开灯箱，可用左右键、按钮或触摸滑动切换；主肖像仍使用同一张照片的 4:5 裁切。

### 视频版本

- **大明劫**：从硬盘上的 978 MB 1080p 源文件重新压制，1080p / 30 fps / H.264 / AAC，约 97 MiB；受 GitHub 单文件 100 MiB 上限限制，码率约 1 Mbps。源画面仍带「样片」水印。
- **白鹿原**：从 4K（3836×2160）452 MB 源文件重新压制到 1080p / 5.1 Mbps / 30 fps，约 92 MiB。
- **后天**：从 1080p 155 MB 源文件重新压制到 1080p / 5.8 Mbps / 30 fps，约 87 MiB；源文件自带旧站点水印，网页版沿用。
- **现代音乐实验**：从 1024×464 源文件重新压制，保留原生分辨率，约 8.7 MiB。
- **妖猫传**：硬盘中未找到比 640×368 更大的版本；保留现有最高清版本。
- 所有网页视频均为 H.264 + AAC + faststart，适配浏览器播放与 Range 拖动。
- 如果以后想把《大明劫》进一步提升到接近源文件的码率，可改为两段式（例如每段约 95 MiB / 2 Mbps）或 HEVC 版本；当前单文件版本是为了同时满足单文件 100 MiB 与 GitHub Pages 约 1 GB 的站点上限。

---

## 预览

### 推荐：本地 Range 服务器

```bash
cd wang-junwei-portfolio
node tools/serve.mjs --open
# 默认 http://127.0.0.1:8080/
# 指定端口 + 自动打开浏览器：
node tools/serve.mjs 8766 --open
```

需要 Node.js 18+。这个零依赖小服务器支持 **HTTP Range**，所以大 WAV / MP4 的进度拖动、从中间播放才不会失效。

> 直接双击 `index.html` 也能看到大部分内容，但 Chrome 会因 `file://` 的 CORS 政策拒绝加载自托管字体，部分浏览器的大文件拖动也可能不工作。正式预览与交付请用 `tools/serve.mjs` 或线上部署。

### 线上部署

推荐 GitHub Pages，见下文。

---

## 发布到 GitHub Pages

1. 你的 GitHub 用户名已确认是 **weijingwen676**。在 GitHub 新建一个空仓库，例如 `weijingwen676.github.io`（免费短地址）或 `wang-junwei-portfolio`（以后接 `mlinzwine.com`）；不要勾选 README / .gitignore / License。免费账户的 GitHub Pages 需要公开仓库；如果只想私密保存，需要相应套餐或改用其他托管。
2. 本目录交付时**已经初始化 Git 仓库**（`main` 分支，已有提交）。连接你的远程仓库并 push：

```bash
git config user.name "你的名字"
git config user.email "你的 GitHub 邮箱"
git remote add origin https://github.com/<你的用户名>/wang-junwei-portfolio.git
git push -u origin main
```

首次提交的作者暂用占位信息；如果想把作者改成你的 GitHub 身份，先配置好上面的 `user.name` / `user.email`，再执行：

```bash
git commit --amend --reset-author --no-edit
```

如果以后你把文件复制到一个没有 `.git` 的目录 / zip 里，则先用完整流程初始化：

```bash
git init -b main
git add .
git commit -m "Create Wang Junwei portfolio"
git branch -M main
git remote add origin https://github.com/<你的用户名>/wang-junwei-portfolio.git
git push -u origin main
```

3. 打开仓库 **Settings → Pages → Build and deployment**，把 **Source** 选为 **GitHub Actions**。
   仓库已带 `.github/workflows/pages.yml`，之后每次 push 到 `main` 都会自动检查并部署。
4. 等 Actions 里的 `Deploy to GitHub Pages` 完成，访问：

```text
https://<你的用户名>.github.io/wang-junwei-portfolio/
```

如果仓库名是 `<你的用户名>.github.io`，则地址直接是 `https://<你的用户名>.github.io/`。

> 网站文件约 820 MB（GitHub Pages 站点上限约 1 GB）；单个文件必须小于 100 MiB（当前最大的 `bfa-cypher.wav` 约 99.9 MiB、`damingjie.mp4` 约 97.2 MiB，均在限制内）。首次 push 会比较慢；网页视频换成高码率版本后，如果继续大量扩展，建议把新作品另存为 320 kbps MP3 / 更高压缩视频，或把大文件放到 Releases 作为下载。

> 本机系统 `git` 目前可能报 `xcrun: error: invalid active developer path`，这是缺少 Xcode Command Line Tools 导致的。可先在终端运行 `xcode-select --install`，或安装 GitHub Desktop（File → Add Local Repository 选择本目录 → Publish repository）。本目录的 `.git` 已经准备好，不需要重新 `git init`。

### 部署后建议做两件事

- 在仓库 **Settings → Social preview** 上传 `assets/img/og-cover.jpg`，否则分享卡片不一定好看。
- 把 `index.html` 中两处相对路径的 `og:image` / `twitter:image` 改成部署后的完整地址（社交平台通常要求绝对 URL）：

```html
<meta property="og:image" content="https://<你的用户名>.github.io/wang-junwei-portfolio/assets/img/og-cover.jpg">
<meta name="twitter:image" content="https://<你的用户名>.github.io/wang-junwei-portfolio/assets/img/og-cover.jpg">
```

### 换成 mlinzwine.com 这样的短地址

GitHub Pages 默认地址会形如 `https://<用户名>.github.io/wang-junwei-portfolio/`。想要简单直白的网址，有两步可选：

1. **免费方案**：你的 GitHub 用户名是 `weijingwen676`。把 Pages 仓库命名为 `weijingwen676.github.io`，地址就是 `https://weijingwen676.github.io/`；如果仓库仍叫 `wang-junwei-portfolio`，则地址为 `https://weijingwen676.github.io/wang-junwei-portfolio/`。
2. **自定义域名方案**：购买 `mlinzwine.com`（2026-12-21 通过 Verisign WHOIS 查询当前没有匹配记录，购买前请以注册商为准）。
   - DNS：`A` 记录 `@` 指向 `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`；`CNAME` 记录 `www` 指向 `<你的GitHub用户名>.github.io`。
   - 在仓库 **Settings → Pages → Custom domain** 填入 `mlinzwine.com` 并保存，DNS 检查通过后开启 **Enforce HTTPS**。
   - 在项目根目录放一个内容为 `mlinzwine.com` 的 `CNAME` 文件（GitHub 通常会自动生成；使用 Actions 部署时建议保留在仓库里）。
   - 域名接好后，再把 `og:image`、`twitter:image` 和 canonical 更新为 `https://mlinzwine.com/...`。

域名注册与 DNS 解析需要你这边完成；购买后把域名发我，我可以继续把 CNAME、canonical 和分享卡片地址全部接好。

---

## 文件结构

```text
wang-junwei-portfolio/
├── index.html               页面结构与全部静态内容
├── assets/
│   ├── css/styles.css       视觉、6 套配色 token、响应式、动效
│   ├── js/
│   │   ├── works-data.js    35 件作品的数据（最常改的文件）
│   │   ├── content.js       链接、配色文案、履历、专辑、中英文文案
│   │   └── app.js           播放器、筛选、搜索、弹窗、i18n、主题
│   ├── img/
│   │   ├── logo-mark.svg / logo-mark-dark.svg
│   │   ├── favicon.svg / apple-touch-icon.png
│   │   ├── og-cover.jpg
│   │   ├── portrait.jpg
│   │   ├── gallery/         3 张视觉档案设计图（WebP）
│   │   ├── photos/          20 张 OFF-SCREEN 个人照片（WebP）
│   │   ├── posters/         5 张影像海报（WebP）
│   │   └── albums/          9 张网易云发行封面（WebP）
│   ├── fonts/               自托管 WOFF2 字体 + OFL 授权文件
│   ├── media/
│   │   ├── audio/           30 个音频文件（12 WAV + 18 MP3）
│   │   └── video/           5 个 MP4（faststart）
│   └── docs/Wang-Junwei-CV-zh.pdf
├── docs/                    桌面 / 手机 / 关于 / 作品 / 音频封面 / 视觉档案 / 相册 / 灯箱预览图
├── tools/
│   ├── serve.mjs            Range 本地服务器
│   └── check-site.mjs       发布前完整性检查
├── .github/workflows/pages.yml
├── robots.txt
├── README.md
├── .gitignore / .gitattributes / .nojekyll
```

---

## 怎么改内容

| 想改什么 | 改哪里 |
| --- | --- |
| 增加 / 删除作品、改作品标题与文案 | `assets/js/works-data.js` |
| 邮箱、微信号、网易云链接 | `assets/js/content.js` → `SITE.links` |
| 联系区直连邮箱 / 微信 | `SITE.links.email` 与 `SITE.links.wechat`，填写后自动显示，微信可一键复制 |
| 关于、能力、获奖、履历、专辑 | `assets/js/content.js` → `SITE` 与 `I18N` |
| 简历 PDF | 替换 `assets/docs/Wang-Junwei-CV-zh.pdf` |
| 个人照片 | 替换 `assets/img/portrait.jpg`（建议 4:5 竖版；当前为选定的深蓝西装肖像） |
| OFF-SCREEN 个人照片 | 替换 `assets/img/photos/*.webp`，并更新 `index.html` 中 photos 区的图片、alt 与说明；灯箱会自动按 DOM 顺序取图 |
| 视觉档案图片 | 替换 `assets/img/gallery/*.webp`，并更新 `index.html` 里 archive 区的文件名与说明 |
| 配色名称 / 说明 / 色块 | `assets/js/content.js` → `SITE.palettes` + `assets/css/styles.css` 顶部 `html[data-palette="..."]` 变量 |
| 首页标题、导航等界面词 | `assets/js/content.js` → `I18N.zh` / `I18N.en` |
| 社交分享图 | 替换 `assets/img/og-cover.jpg`（1200×630），并更新 meta 绝对地址 |
| 配色初始化 / 主题色 | `html[data-palette]` CSS 变量；`app.js` 无需改 |

### 新增一件作品

1. 把文件放进 `assets/media/audio/` 或 `assets/media/video/`。文件名建议用英文小写 + 连字符，避免空格。
2. 在 `assets/js/works-data.js` 的数组里复制一条同类条目，修改以下字段：

```json
{
  "id": "new-work",
  "title": { "zh": "新作品", "en": "New Work" },
  "desc": { "zh": "一句中文说明。", "en": "One-line description." },
  "category": "screen",
  "tags": ["film", "orchestral"],
  "kind": "audio",
  "src": "assets/media/audio/new-work.wav",
  "duration": 125.4,
  "format": "WAV",
  "wave": [12, 45, 62, 30]
}
```

- `category` 只能是 `screen` / `stage` / `electronic` / `pop` / `ambient`。
- `tags` 可从 `content.js` 的 `SITE.tags` 里选；新标签要先在那里加上中英文。
- `duration` 是秒数。
- `wave` 是 0–100 的振幅数组，可省略：省略后播放器和封面会自动生成占位波形。若要有真实波形，需要从音频分析得到；当前版本可以直接让助手补跑一次媒体分析。
- `aliases` 可选，用于保留同一作品的旧名 / 别名，仍可被搜索到。
- 影像作品额外要有 `"poster"` 与 `"posterPosition"`；格式为 `"video"` / `"MP4"`。

3. 运行检查：

```bash
node tools/check-site.mjs
```

4. 提交并 push；Pages 会自动更新。

### 新增专辑封面

在 `SITE.albums` 里新增对象（`id` 使用网易云专辑 ID），并把对应封面图存为 `assets/img/albums/<id>.webp`。链接会自动指向 `https://music.163.com/#/album?id=<id>`。

### 修改个人照片 / 简历

直接替换同名文件即可。`portrait.jpg` 在页面上是 4:5 裁切，当前版本为你选定的深蓝西装肖像；OFF-SCREEN 的 20 张照片在 `assets/img/photos/`，有新照片可直接替换或续加。

---

## 设计与技术说明

- **视觉**：深海蓝 / 铜绿 / 暗紫 / 鸢尾 / 青瓷象牙 / 群青冷银六套主题，由 CSS 变量驱动；默认普鲁士蓝 + 香槟金。细颗粒、同心声波环、香槟金细线、中文宋体大标题与 Cormorant Garamond 英文衬线。
- **Logo**：以网名 **MlinzWine** 设计的 **Mw 连笔 + 酒滴水滴 + 同心声波圆环**；页眉、favicon、App 图标与 OG 分享图同源，页眉小字与联系区圆环同时使用完整网名。
- **字体**：Cormorant Garamond、Manrope、Noto Serif SC（思源宋体），均为 SIL OFL，授权文件在 `assets/fonts/`。中文字体为了加载速度只保留了当前页面用到的字（约 289 KB）；以后新增的字如果不在子集里会自动回退到系统宋体，不会出现乱码；需要完全统一时可让助手重新生成字库子集。
- **播放器**：使用单个 `HTMLAudioElement`；切歌保留队列；`prefers-reduced-motion` 会关闭装饰动效；Media Session 在支持的浏览器里显示系统媒体控制。
- **无障碍**：键盘可达、跳转链接、对话框原生焦点管理、可读的 `aria-label`；已用 axe-core 做过一轮审计并修复了对比度问题。
- **筛选 / 搜索**：搜索同时匹配中英文标题、描述、标签与文件格式，但不会因为类别名把整组作品都匹配出来；类别由筛选按钮控制。
- **语言**：默认跟随浏览器语言（中文浏览器为中文，其余为英文），手动切换后写入 `localStorage`。
- **主题**：主题选择写入 `localStorage`；刷新不闪烁。
- **无第三方请求**：没有外链字体、CDN 或分析脚本；只有点击后跳转到网易云音乐。

---

## 检查命令

```bash
node tools/check-site.mjs
```

会检查：

- 作品 ID、文件、海报、分类、标签、时长、波形数据
- 中英文文案 key 是否一一对应
- 页面中引用的本地文件是否存在
- HTML 是否有重复 id
- 是否有接近 GitHub 单文件限制的大文件
- 是否有内容完全相同的重复作品文件
- 社交媒体 / 联系信息相关提醒

当前检查结果：

- 35 件作品：30 音频 / 5 影像
- 中英文各 188 条界面文案
- 0 个错误
- 2 个提醒：`bfa-cypher.wav` 约 99.9 MiB、`damingjie.mp4` 约 97.2 MiB，均接近 GitHub 100 MiB 限制

---

## 还需要你补充的信息

1. **GitHub 仓库与推送授权**：已确认你的 GitHub 用户名是 `weijingwen676`，主页目前还没有仓库。需要新建一个空仓库（免费短地址可用 `weijingwen676.github.io`；想用 `mlinzwine.com` 则先购买域名），并完成一次推送授权：安装 GitHub Desktop 登录，或生成一个只对该仓库有 Contents 写权限、短期有效的 fine-grained token。
2. **《大明劫》最终版**：当前源文件为带「样片」水印的版本。
3. **详细版简历（可选）**：网站履历已依据最新简历补全；下载的 PDF 仍是原有 2 页设计版。如需同步，可发一份最新 PDF。
4. **录音师协会奖项等级（可选）**：目前按“中国录音师协会 2025 声音设计与作品创新技能大赛 · 获奖”列出；拿到具体等级后可补上。

---

## 版权与来源

- 全部音乐、影像、文字与简历内容：© 王俊崴 / Wang Junwei（穆之 MlinzWine）。未经许可请勿转载或商用。
- 网易云发行封面：来自网易云音乐人「穆之MlinzWine」公开主页（用户本人发行作品）。
- 字体：Cormorant Garamond（Christian Thalmann）、Manrope（Mikhail Sharanda）、Noto Serif SC（Google / Adobe），SIL Open Font License 1.1；授权文件在 `assets/fonts/`。
- 头像、简历、作品与视觉档案图片来自用户提供的素材；部分影像经过网页转码，原始文件未被修改。
- 视觉档案图片：The Composer's Silence（2026）、声影合辑（2025）、新声创作社（2025），来自用户电脑的图片文件夹。
- 个人照片：来自用户桌面「个人照片」文件夹；20 张全部放入 OFF-SCREEN，其中三张的 AI 生成水印已裁掉，主肖像使用同一批的深蓝西装照。
