# 余城宇 · Harry Yu — 个人网站

纯静态单页站。无框架、无构建、零第三方请求。

## 本地预览

```powershell
python -m http.server 8000   # http://localhost:8000
```

## 视觉与交互

默认暖纸浅色主题，保留深色主题及中英文切换。保留原版开场星轨、明暗提示、飞机动画、画框展板，以及地图收缩至地球、太阳系、银河和浅色入夜的完整叙事。地图提供平滑缩放、高清轮廓和 15 个旅行手账入口。手机目录保留全部章节，照片与影片弹层支持键盘操作和减少动态效果设置。

- 画廊排版：`css/gallery.css`
- 地图样式与交互：`css/map.css`、`js/worldmap.js`
- 地图到星空的叙事：`js/cosmos.js`、`css/cosmos.css`；统一逐帧调度、缓存布局、原生滚动，减少动态效果时保留三幅静态天文展板
- 天体纹理：`js/cosmos-art.js` 异步解码 `assets/cosmos/` 的本地素材，手机使用较小版本
- 八颗行星：`js/cosmos-bodies.js` 缓存微型精灵，保留木星条纹、土星前后环及方向照明
- 摄影交接：接近宇宙段时异步解码当前、相邻照片与缩略图，避免首次显现时集中解码
- 末段叠化：标题和介绍提前出现，主照片与银河持续重叠并同步缩小，相册控件最后渐入
- 开场、提示与飞机：`js/wisp.js`、`js/ambient.js`
- 共用弹层与滚动锁：`js/dialogs.js`

## 浏览器验证（开发可选）

站点运行不需要 Node 或构建。自动化检查仅在开发时使用 Playwright：

```bash
npm install --prefix /tmp/mysite-qa playwright
NODE_PATH=/tmp/mysite-qa/node_modules node tools/verify_browser.cjs
NODE_PATH=/tmp/mysite-qa/node_modules node tools/verify_map.cjs
NODE_PATH=/tmp/mysite-qa/node_modules node tools/verify_story.cjs
NODE_PATH=/tmp/mysite-qa/node_modules node tools/verify_cosmos.cjs
NODE_PATH=/tmp/mysite-qa/node_modules BROWSER_ENGINE=webkit node tools/verify_cosmos.cjs
NODE_PATH=/tmp/mysite-qa/node_modules node tools/verify_cosmos_motion.cjs
NODE_PATH=/tmp/mysite-qa/node_modules node tools/verify_navigation.cjs
NODE_PATH=/tmp/mysite-qa/node_modules node tools/measure_cosmos.cjs
```

先启动本地预览。检查默认访问 `http://localhost:8000`，可用 `SITE_URL` 指定地址；默认使用 macOS 的 Google Chrome，可用 `CHROME_PATH` 指定其他 Chromium 可执行文件。覆盖 320/390/768/1440px、中英文、明暗主题、完整动画及往返滚动、地图控件、弹层焦点和全部旅行手账入口。导航脚本还支持设置 `NAV_BASE=file:///绝对路径/index.html` 验证直接打开 HTML 的情况。

WebKit 检查需先安装对应浏览器：`/tmp/mysite-qa/node_modules/.bin/playwright install webkit`。浏览器检查建议逐项执行，性能测量时不并行运行其他浏览器。全站独立视觉审查范围、修正项及真实设备测试边界见 [多设备审查记录](docs/superpowers/reviews/2026-09-16-device-review.md)。

`verify_cosmos_motion.cjs` 也接受 `BROWSER_ENGINE=webkit`。它检查滚动与连续缩放的对应关系、卷球时的尺寸递减、正反滚动对称及照片银心/角度/尺寸对齐，覆盖手机竖横屏和矮屏电脑。首张照片的交接参数保存在 `js/data.js` 的 `cosmosFit`，图片内容更换后需重新校准。

`measure_cosmos.cjs` 在测试响应中记录真实动画回调耗时，顺序测量桌面、手机尺寸及 CPU 降速场景，并检查离屏/照片弹层时停绘。原始样本与源码校验值写入 `docs/superpowers/reviews/2026-09-16-cosmos-performance.json`；可用 `COSMOS_PERF_OUTPUT` 指定其他输出位置。这是本机浏览器测量，不代表实体手机帧率。

## 更新内容

- 文案/影片/地点：编辑 `js/data.js`（全站内容唯一来源）
- 加照片：原图放 `assets/raw/<类别>/`，运行 `python tools/optimize.py`，把生成的 base 路径填进 `js/data.js`
- 世界地图加地点：`js/data.js` 的 `locations` 加一条（lat/lon + items）
- 重新生成地图轮廓：`python tools/build_map.py`
- 重新生成天体纹理（开发可选）：`NODE_PATH=/tmp/mysite-qa/node_modules node tools/build_cosmos_art.cjs`；原始绘图保存在 `tools/cosmos-art-source.js`，网站访问时不运行生成器
- 文案改动后重新子集化字体：`python tools/subset_fonts.py`

## 部署（push 即上线）

1. GitHub 建仓并推送：`git remote add origin <repo-url>; git push -u origin main`
2. Cloudflare Pages（主线）：Dashboard → Workers & Pages → 连接该仓库，
   Framework preset = None，Build command 留空，Output dir = `/`
3. GitHub Pages（备线）：仓库 Settings → Pages → Deploy from branch → main / root
4. 自定义域名：在 Cloudflare Pages 绑定（可后续再加）

## 红线（改动前必读）

- 《生日礼物》正片任何形式不得上传/外链（FIRST 世界首映资格）
- 手机号/住址/出生日期/亲属信息不进仓库不上站
- 完整简历（含网页、PDF 和文档中的副本）仅限本地保存
- `assets/raw/` 已 gitignore，原图不入库
