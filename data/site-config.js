/**
 * 个人主页配置文件（Holy Young）
 * ------------------------------------------------------------
 * 以后新增、修改作品或调整个人简介时，只需编辑本文件即可。
 * 离线小作品建议放到 works/ 目录下，并将 url 设为 "works/目录名/index.html"。
 * 作品界面截图放在 assets/screens/ 下，用 cover 字段指定；留空则显示「界面截图待补」。
 */
window.SITE_CONFIG = {
  profile: {
    name: "Holy Young",
    role: "初中信息科技教师",
    tagline: "用技术点亮课堂，让每个创意都有回响",
    bio: "专注于初中信息科技课程建设与数字化教学实践，围绕人工智能通识、图形化编程与 Python 入门设计互动课堂，也喜欢用轻量网页工具把抽象知识变得可感、可玩。",
    email: "3104195269@qq.com",
    focusAreas: [
      {
        title: "人工智能通识",
        desc: "以生活案例与体验式实验理解 AI 原理、应用边界与信息伦理"
      },
      {
        title: "图形化编程",
        desc: "依托慧编程（mBlock）等工具，培养计算思维与创意表达能力"
      },
      {
        title: "Python 程序设计",
        desc: "从问题拆解到代码实践，带领初中生平滑迈入文本编程世界"
      }
    ]
  },

  // 首屏：跟随鼠标移动的人
  // ------------------------------------------------------------
  // video 里的路径可直接换成你自己的视频（建议 mp4 + webm 两份）。
  // sensitivity：横向移动一整个屏幕宽度，视频会被擦除的比例（0~1）。
  hero: {
    ghost: "你好，我是 Holy Young —— 初中信息科技教师",
    typewriter: "把 AI 通识、图形化编程与 Python，变成学生能直接上手的课堂实验。",
    typewriterSpeed: 38,
    pills: [
      { label: "浏览教学作品", href: "#projects" },
      { label: "进入微工具墙", href: "#lab" },
      { label: "试试历史互动课", href: "works/ask-the-era/index.html", external: true },
      { label: "复制邮箱", action: "copy", variant: "solid" }
    ],
    video: {
      mp4: "assets/video/hero-scrub.mp4",
      webm: "assets/video/hero-scrub.webm",
      poster: "assets/video/hero-poster.jpg",
      sensitivity: 0.9
    }
  },

  // 核心教学与课程作品（在线项目）
  featuredProjects: [
    {
      id: "dvms-score",
      title: "机房积分管理系统",
      status: "在线运行",
      category: "课堂管理 · 过程性评价",
      description: "服务于信息科技机房日常教学的积分与表现记录系统，支持课堂任务激励与班级学情跟进，让课堂评价更直观高效。",
      tags: ["机房管理", "教学评价", "Web 应用"],
      url: "https://dvms-score.app.workbuddy.host/?sharecode=6RJAJUSUWR",
      coverType: "score",
      cover: "assets/screens/dvms-score.png",
      // 分享链接必须带 ?sharecode=... ，否则访客会看到「链接不完整」
    },
    {
      id: "mblock-exhibition",
      title: "慧编程课例展示",
      status: "在线运行",
      category: "图形化编程 · 课例集",
      description: "集中展示基于慧编程（mBlock）设计的初中信息科技课堂案例与学生创意作品，呈现从积木逻辑到硬件/动画交互的实践过程。",
      tags: ["图形化编程", "mBlock", "教学案例"],
      url: "https://holy-young.github.io/mBlockExhibition/",
      coverType: "blocks",
      cover: "assets/screens/mblock.png"
    },
    {
      id: "python-dvms",
      title: "Python 入门课学习网站",
      status: "在线运行",
      category: "Python 教学 · 互动站点",
      description: "专为初中生打造的 Python 零基础入门学习站，梳理核心语法与课堂练习路径，帮助学生课上同步跟随、课后自主巩固。",
      tags: ["Python", "初中信息科技", "课程网站"],
      url: "https://holy-young.github.io/Python_DVMS/",
      coverType: "python",
      cover: "assets/screens/python-dvms.png"
    }
  ],

  // 创意实验室 · 微工具墙（同站托管的轻量交互网页）
  labWorks: [
    {
      id: "warlord-map",
      title: "北洋军阀割据 · 历史地图拼图",
      badge: "跨学科 · 历史互动",
      description: "将奉、皖、直、晋、滇、桂六大派系势力版图化为可拖拽拼图块，支持自动吸附、提示高亮与完成校验，把静态地图变成动脑动手的历史小游戏。",
      tags: ["拖拽交互", "历史拼图", "本地运行"],
      url: "works/warlord-map/index.html",
      accent: "amber",
      cover: "assets/screens/warlord-map.png"
    },
    {
      id: "ask-the-era",
      title: "向时代问路",
      badge: "跨学科 · 历史情境演绎",
      description: "围绕三条救国道路展开的分支互动叙事课件，融合情境对话、语音旁白与思考问答，引导学生在历史抉择中主动思辨。",
      tags: ["互动叙事", "语音旁白", "分支课件"],
      url: "works/ask-the-era/index.html",
      accent: "crimson",
      cover: "assets/screens/ask-the-era.png"
    },
    {
      id: "elevation-temp",
      title: "綦江 · 海拔与气温",
      badge: "跨学科 · 地理可视化",
      description: "基于地图的地理数据探索工具，支持点击任意点位查看海拔与气温变化，切换等高线、等温线、地形晕渲图层并观察沿线地形剖面。",
      tags: ["地理信息", "等温线/等高线", "剖面图"],
      url: "works/elevation-temp/index.html",
      accent: "teal",
      cover: "assets/screens/elevation-temp.png"
    }
  ]
};
