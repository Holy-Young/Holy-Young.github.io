# Holy Young · 初中信息科技教师个人主页

纯静态、无构建依赖的个人主页与作品集，包含：
- **核心教学与课程作品**（外链至在线平台）
- **创意实验室 · 微工具墙**（同站托管在 `works/` 下的轻量交互网页）

## 目录结构

```text
.
├── index.html              # 主页入口
├── css/style.css           # 样式文件
├── js/main.js              # 页面渲染与交互脚本
├── data/site-config.js     # 个人信息与作品清单配置（日常维护只需改这里）
├── works/                  # 实验室微工具（英文短路径，适合公开部署）
│   ├── warlord-map/        # 北洋军阀割据 · 历史地图拼图
│   ├── ask-the-era/        # 向时代问路
│   └── elevation-temp/     # 綦江 · 海拔与气温
└── 小作品/                 # 原始离线作品备份（未做改动）
```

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

上传或推送到平台时，只需包含 `index.html`、`css/`、`js/`、`data/`、`works/`（无需上传 `小作品/` 备份目录，可减小体积）：

1. **GitHub Pages**（推荐，与你现有的 `mBlockExhibition`、`Python_DVMS` 一致）
   - 在 GitHub `Holy-Young` 账号下新建公开仓库 `holy-young.github.io`；
   - 将上述网站文件推送到 `main` 分支根目录，在仓库 `Settings -> Pages` 中开启 `Deploy from a branch`（`main` / `/ (root)`）；
   - 发布后即可通过 `https://holy-young.github.io/` 访问。
2. **Cloudflare Pages / 腾讯云 EdgeOne Pages**（如果希望国内学生访问更快、且不想用 Git）
   - 在控制台选择“直接上传文件夹 / Direct Upload”，上传整理好的站点目录即可获得公开 HTTPS 链接。
