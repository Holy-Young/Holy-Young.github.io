# Holy Young · 初中信息科技教师个人主页

纯静态、无构建依赖的个人主页与作品集，包含：

- **首屏「跟随鼠标的人」**：全屏视频随鼠标横向移动被擦除，画面里的人会跟着转头看向光标
- **核心教学与课程作品**（外链至在线平台）
- **创意实验室 · 微工具墙**（同站托管在 `works/` 下的轻量交互网页）

## 目录结构

```text
.
├── index.html              # 主页入口
├── css/style.css           # 样式文件（明亮极简 · 编辑式排版）
├── js/main.js              # 页面渲染与交互脚本
├── js/hero-video.js        # 首屏视频擦除引擎（跟随鼠标的人）
├── js/motion.js            # 动效引擎（GSAP / ScrollTrigger / Lenis）
├── data/site-config.js     # 个人信息、作品清单与首屏配置（日常维护只需改这里）
├── assets/
│   ├── fonts/              # Smiley Sans / Noto Serif SC
│   ├── screens/            # 作品界面截图
│   └── video/              # 首屏视频（mp4 + webm + 封面）
├── works/                  # 实验室微工具（英文短路径，适合公开部署）
│   ├── warlord-map/        # 北洋军阀割据 · 历史地图拼图
│   ├── ask-the-era/        # 向时代问路
│   └── elevation-temp/     # 綦江 · 海拔与气温
├── design-demos/          # 设计方向草稿（本地保留，不参与发布）
└── design-reference/       # 设计参考项目（不参与构建）
```

## 首屏「跟随鼠标的人」

效果由 `js/hero-video.js` 驱动，配置在 `data/site-config.js` 的 `hero` 段：

```js
hero: {
  ghost: "你好，我是 Holy Young —— 初中信息科技教师",
  typewriter: "把 AI 通识、图形化编程与 Python，变成学生能直接上手的课堂实验。",
  typewriterSpeed: 38,
  pills: [ /* 首屏胶囊按钮 */ ],
  video: {
    mp4: "assets/video/hero-scrub.mp4",
    webm: "assets/video/hero-scrub.webm",
    poster: "assets/video/hero-poster.jpg",
    sensitivity: 0.9   // 横向移动一整个屏幕宽度会擦除多少比例的视频
  }
}
```

### 换成你自己的视频

1. 把新视频放进 `assets/video/`；
2. 生成一份 webm 与一份封面图（保持同样文件名最省事）：

   ```powershell
   ffmpeg -i 你的视频.mp4 -vf "scale=1920:1082" -an -c:v libx264 -crf 27 -preset slow -g 10 -keyint_min 10 -sc_threshold 0 -movflags +faststart assets/video/hero-scrub.mp4
   ffmpeg -i 你的视频.mp4 -vf "scale=1920:1082" -an -c:v libvpx-vp9 -crf 36 -b:v 0 -g 10 -keyint_min 10 -sc_threshold 0 assets/video/hero-scrub.webm
   ffmpeg -ss 1 -i 你的视频.mp4 -frames:v 1 -vf "scale=1600:-1" -q:v 4 assets/video/hero-poster.jpg
   ```

3. 在 `data/site-config.js` 里改 `hero.video` 的三个路径即可。

> `-g 10`（每 10 帧一个关键帧）会让擦除更跟手，代价是文件略大，建议保留。

### 交互说明

| 设备 | 操作 | 行为 |
| --- | --- | --- |
| 桌面 | 左右移动鼠标 | 按 `sensitivity` 擦除视频时间轴，人物跟着转头 |
| 触屏 | 在首屏按住左右拖动 | 同上，灵敏度略高 |
| 任意 | 鼠标静止约 2 秒 | 视频极慢地来回漂移，首屏不会「死」在某一帧 |
| 开启「减少动态效果」 | — | 自动关闭漂移与打字机效果 |

## 日常如何新增作品

1. 如果是**在线作品**：直接打开 `data/site-config.js`，在 `featuredProjects` 或 `labWorks` 数组里追加一条配置即可。
2. 如果是**离线网页作品**：
   - 将作品文件夹复制到 `works/你的英文短名称/`（入口文件命名为 `index.html`）；
   - 在 `data/site-config.js` 的 `labWorks` 数组中新增一条记录，将 `url` 设为 `"works/你的英文短名称/index.html"`。

## 本地预览

由于部分互动网页（如地图或音频课件）在直接双击 `file://` 打开时可能受浏览器本地安全策略限制，推荐使用任意静态服务器预览：

```powershell
python -m http.server 8000
```

然后在浏览器访问 `http://localhost:8000`。

## 公开部署建议

上传或推送到平台时，只需包含 `index.html`、`css/`、`js/`、`data/`、`assets/`、`works/`：

1. **GitHub Pages**（推荐，与你现有的 `mBlockExhibition`、`Python_DVMS` 一致）
   - 在 GitHub `Holy-Young` 账号下新建公开仓库 `holy-young.github.io`；
   - 将上述网站文件推送到 `main` 分支根目录，在仓库 `Settings -> Pages` 中开启 `Deploy from a branch`（`main` / `/ (root)`）；
   - 发布后即可通过 `https://holy-young.github.io/` 访问。
2. **Cloudflare Pages / 腾讯云 EdgeOne Pages**（如果希望国内学生访问更快、且不想用 Git）
   - 在控制台选择“直接上传文件夹 / Direct Upload”，上传整理好的站点目录即可获得公开 HTTPS 链接。
