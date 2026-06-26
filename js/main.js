/* ============================================
   511space 风格个人网站 — 完整功能
   粒子网络 + 自定义光标 + 设置面板 + 暗色切换
   + 音乐播放器 + 中英双语
   ============================================ */

(function () {
  'use strict';

  // [DEBUG] 脚本加载标记 — 打开F12控制台应能看到此行
  console.log('✅ main.js 已加载 — 所有功能模块开始初始化...');

  // 全局错误捕获：避免单个模块崩溃导致后续模块无法加载
  window.addEventListener('error', function (e) {
    console.error('❌ 全局错误:', e.message, '来源:', e.filename, '行:', e.lineno);
  });

  // ================================================================
  //  多语言系统 (i18n)
  //  原理：页面加载时读取 localStorage 中的 'lang' 键
  //        根据值（'zh' 或 'en'）替换所有 [data-i18n] 元素的文字
  //        点击 #lang-toggle 按钮时切换语言并保存偏好
  // ================================================================

  // 中英文翻译词典：key → 中文/英文
  var i18n = {
    zh: {
      'nav.home': '首页',
      'nav.blog': '博客',
      'nav.projects': '作品集',
      'hero.title': '你好，我是 ',
      'hero.subtitle': '写点东西 · 做点东西 · 记录生活',
      'hero.title.default': 'Your Name',
      'section.projects': '精选项目',
      'section.projects.desc': '最近在做的和已完成的一些作品',
      'section.posts': '最新文章',
      'section.posts.desc': '最近的思考和记录',
      'btn.allProjects': '查看所有项目 →',
      'btn.allPosts': '阅读更多文章 →',
      'btn.detail': '查看详情 →',
      'footer.copyright': 'Built with ❤️ and pure HTML/CSS/JS.',
      'settings.title': '网站设置',
      'settings.desc': '修改后自动保存，刷新不会丢失',
      'settings.siteName': '网站名称',
      'settings.heroTitle': 'Hero 标题（首页大字）',
      'settings.subtitle': '一句话介绍',
      'settings.avatar': '头像图片地址',
      'settings.github': 'GitHub 链接',
      'settings.twitter': 'Twitter 链接',
      'settings.email': 'Email',
      'settings.reset': '恢复默认设置',
      'settings.resetConfirm': '确定要恢复默认设置吗？',
      'gallery.label': '画廊',
      'music.noSong': '未选择歌曲',
      'music.noArtist': '点击播放按钮开始',
      'music.noFile': '请将音乐文件（.mp3）放入 assets 文件夹，然后在 playlist 数组中配置路径。\n\n示例：{ src: "assets/my-song.mp3" }',
      'music.playError': '无法播放音频，请检查文件是否存在。',
      'blog.page': '博客',
      'blog.pageDesc': '我的思考和记录',
      'blog.all': '全部',
      'blog.noPosts': '该分类下暂无文章。',
      'blog.loadError': '文章加载失败，请确认 posts/posts.json 文件存在。',
      'projects.page': '作品集',
      'projects.pageDesc': '我做过的项目和作品',
      'projects.noProjects': '暂无项目展示。',
      'projects.loadError': '项目加载失败，请确认 posts/projects.json 文件存在。',
      'post.notFound': '文章不存在。',
      'post.noId': '缺少文章 ID 参数。',
      'post.loadError': '文章加载失败。',
    },
    en: {
      'nav.home': 'Home',
      'nav.blog': 'Blog',
      'nav.projects': 'Projects',
      'hero.title': "Hi, I'm ",
      'hero.subtitle': 'Write · Build · Live',
      'hero.title.default': 'Your Name',
      'section.projects': 'Featured Projects',
      'section.projects.desc': 'Things I am working on and have built',
      'section.posts': 'Latest Posts',
      'section.posts.desc': 'Recent thoughts and notes',
      'btn.allProjects': 'View All Projects →',
      'btn.allPosts': 'Read More Posts →',
      'btn.detail': 'View Details →',
      'footer.copyright': 'Built with ❤️ and pure HTML/CSS/JS.',
      'settings.title': 'Site Settings',
      'settings.desc': 'Changes auto-save, persist after refresh',
      'settings.siteName': 'Site Name',
      'settings.heroTitle': 'Hero Title',
      'settings.subtitle': 'Tagline',
      'settings.avatar': 'Avatar Image URL',
      'settings.github': 'GitHub Link',
      'settings.twitter': 'Twitter Link',
      'settings.email': 'Email',
      'settings.reset': 'Reset to Default',
      'settings.resetConfirm': 'Reset all settings to default?',
      'gallery.label': 'Gallery',
      'music.noSong': 'No Song Selected',
      'music.noArtist': 'Click play to start',
      'music.noFile': 'Please add an .mp3 file to the assets folder and configure the playlist array.\n\nExample: { src: "assets/my-song.mp3" }',
      'music.playError': 'Cannot play audio, please check the file.',
      'blog.page': 'Blog',
      'blog.pageDesc': 'My thoughts and notes',
      'blog.all': 'All',
      'blog.noPosts': 'No posts in this category.',
      'blog.loadError': 'Failed to load posts. Please check posts/posts.json.',
      'projects.page': 'Projects',
      'projects.pageDesc': 'Things I have built',
      'projects.noProjects': 'No projects to show.',
      'projects.loadError': 'Failed to load projects. Please check posts/projects.json.',
      'post.notFound': 'Post not found.',
      'post.noId': 'Missing post ID.',
      'post.loadError': 'Failed to load post.',
    },
  };

  // 当前语言：优先读 localStorage，没有则默认中文 'zh'
  var currentLang = localStorage.getItem('lang') || 'zh';

  // t(key) — 翻译函数：根据当前语言返回对应文字，找不到时回退到中文
  function t(key) {
    return (i18n[currentLang] && i18n[currentLang][key]) || (i18n.zh[key]) || key;
  }

  function applyLanguage() {
    // data-i18n 属性
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var text = t(key);
      if (text) el.textContent = text;
    });

    // data-i18n-placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      el.placeholder = t(key);
    });

    // 语言切换按钮文字
    var langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.textContent = currentLang === 'zh' ? 'EN' : '中';
    }

    // 页面标题
    updatePageTitle();

    // 更新动态内容（博客列表等）
    document.dispatchEvent(new CustomEvent('langChanged', { detail: { lang: currentLang } }));
  }

  function updatePageTitle() {
    var siteName = getConfig().siteName;
    var pageTitle = document.title;
    // 从现有标题提取后缀
    var suffix = '';
    if (pageTitle.indexOf('博客') !== -1 || pageTitle.indexOf('Blog') !== -1) {
      suffix = ' — ' + (currentLang === 'zh' ? '博客' : 'Blog');
    } else if (pageTitle.indexOf('作品集') !== -1 || pageTitle.indexOf('Projects') !== -1) {
      suffix = ' — ' + (currentLang === 'zh' ? '作品集' : 'Projects');
    } else {
      suffix = ' — ' + (currentLang === 'zh' ? '博客 & 作品集' : 'Blog & Portfolio');
    }
    document.title = siteName + suffix;
  }

  function toggleLanguage() {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    localStorage.setItem('lang', currentLang);
    applyLanguage();
    // 重新应用配置以更新标题
    applyConfig(getConfig());
  }

  // 初始化语言
  try {
    applyLanguage();
    console.log('✅ i18n 多语言系统 — 初始化完成，当前语言:', currentLang);
  } catch (e) {
    console.error('❌ i18n 初始化失败:', e.message);
  }

  // ========== 默认配置（硬编码兜底）==========

  var defaults = {
    siteName: 'Your Name',
    heroName: 'Your Name',
    heroSubtitle: '写点东西 · 做点东西 · 记录生活',
    avatar: 'assets/avatar-placeholder.svg',
    github: 'https://github.com',
    twitter: 'https://twitter.com',
    email: 'hello@example.com',
    accentColor: '#C29DA5',
  };

  // 从 data/settings.json 加载的 CMS 设置缓存
  var cmsSettings = null;

  // ========== 读取 / 保存配置 ==========

  function loadConfig() {
    try {
      var saved = localStorage.getItem('site-config');
      if (saved) return JSON.parse(saved);
    } catch (e) { /* ignore */ }
    return {};
  }

  function saveConfig(config) {
    localStorage.setItem('site-config', JSON.stringify(config));
  }

  /**
   * 从 data/settings.json 拉取 CMS 编辑的设置
   * 合并优先级：localStorage > data/settings.json > 硬编码 defaults
   */
  function fetchSiteSettings() {
    return fetch('data/settings.json')
      .then(function (res) {
        if (!res.ok) throw new Error('settings.json not found');
        return res.json();
      })
      .then(function (data) {
        cmsSettings = data;
        // 将 CMS 字段映射到配置 key
        var mapped = {};
        if (data.siteName) mapped.siteName = data.siteName;
        if (data.avatar) mapped.avatar = data.avatar;
        if (data.github) mapped.github = data.github;
        if (data.accentColor) {
          mapped.accentColor = data.accentColor;
          // 动态更新 CSS 变量中的强调色
          document.documentElement.style.setProperty('--pink-strong', data.accentColor);
          document.documentElement.style.setProperty('--accent-text', data.accentColor);
        }
        return mapped;
      })
      .catch(function () {
        // data/settings.json 不存在时静默回退
        cmsSettings = null;
        return null;
      });
  }

  function getConfig() {
    var saved = loadConfig();
    var merged = {};
    Object.keys(defaults).forEach(function (key) {
      // 优先级：localStorage > CMS 设置 > 硬编码默认值
      if (saved[key] !== undefined) {
        merged[key] = saved[key];
      } else if (cmsSettings && cmsSettings[key] !== undefined) {
        merged[key] = cmsSettings[key];
      } else {
        merged[key] = defaults[key];
      }
    });
    return merged;
  }

  // ========== 应用配置到页面 ==========

  function applyConfig(config) {
    var siteNameEl = document.getElementById('site-name');
    if (siteNameEl) siteNameEl.textContent = config.siteName;

    // 页面标题
    updatePageTitle();

    var heroTitleEl = document.getElementById('hero-title');
    if (heroTitleEl) {
      if (heroTitleEl.hasAttribute('data-i18n')) {
        heroTitleEl.textContent = t('hero.title') + config.heroName + ' 👋';
      }
    }

    var heroSubEl = document.getElementById('hero-subtitle');
    if (heroSubEl) {
      if (heroSubEl.hasAttribute('data-i18n-sub')) {
        // 如果用户修改了副标题，用自定义的；否则用 i18n
        var customSub = config.heroSubtitle;
        if (customSub && customSub !== defaults.heroSubtitle && customSub !== 'Write · Build · Live') {
          heroSubEl.textContent = customSub;
        } else {
          heroSubEl.textContent = t('hero.subtitle');
        }
      }
    }

    var avatarEl = document.getElementById('hero-avatar');
    if (avatarEl && config.avatar) avatarEl.src = config.avatar;

    var githubEl = document.querySelector('[data-social="github"]');
    var twitterEl = document.querySelector('[data-social="twitter"]');
    var emailEl = document.querySelector('[data-social="email"]');
    if (githubEl) githubEl.href = config.github;
    if (twitterEl) twitterEl.href = config.twitter;
    if (emailEl) emailEl.href = 'mailto:' + config.email;

    var footerEl = document.getElementById('footer-text');
    if (footerEl) {
      footerEl.textContent = '© ' + new Date().getFullYear() + ' ' + config.siteName + '. ' + t('footer.copyright');
    }
  }

  // ================================================================
  //  设置面板（右下角齿轮 ⚙️）
  //  原理：点击 #settings-gear → openPanel() 给 overlay 和 panel 加 .open
  //        CSS 中 .open 类触发滑入动画（transform: translateX(0)）
  //        点击遮罩/关闭按钮/Esc → closePanel() 移除 .open
  //        输入框内容实时保存到 localStorage 的 'site-config' 键
  // ================================================================

  var gearBtn = document.getElementById('settings-gear');
  var overlay = document.getElementById('settings-overlay');
  var panel = document.getElementById('settings-panel');
  var closeBtn = document.getElementById('settings-close');
  var resetBtn = document.getElementById('settings-reset');

  // 用循环自动生成 cfg- 输入框引用：camelCase key → cfg-kebab-case ID
  var inputKeys = ['siteName', 'heroName', 'heroSubtitle', 'avatar', 'github', 'twitter', 'email'];
  var inputs = {};
  inputKeys.forEach(function (key) {
    inputs[key] = document.getElementById('cfg-' + key.replace(/([A-Z])/g, '-$1').toLowerCase());
  });

  function populateInputs(config) {
    Object.keys(inputs).forEach(function (key) {
      if (inputs[key]) inputs[key].value = config[key] || '';
    });
  }

  function readInputs() {
    var config = {};
    Object.keys(inputs).forEach(function (key) {
      if (inputs[key]) config[key] = inputs[key].value.trim();
    });
    return config;
  }

  function openPanel() {
    populateInputs(getConfig());
    overlay.classList.add('open');
    panel.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closePanel() {
    overlay.classList.remove('open');
    panel.classList.remove('open');
    document.body.style.overflow = '';
  }

  function saveAndApply() {
    saveConfig(readInputs());
    applyConfig(readInputs());
  }

  if (gearBtn) {
    gearBtn.addEventListener('click', openPanel);
    console.log('✅ 设置面板(⚙️) — 已就绪');
  } else {
    console.warn('⚠️ 未找到 #settings-gear 元素！');
  }
  if (closeBtn) closeBtn.addEventListener('click', closePanel);
  if (overlay) overlay.addEventListener('click', closePanel);

  Object.keys(inputs).forEach(function (key) {
    if (inputs[key]) {
      inputs[key].addEventListener('input', saveAndApply);
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (confirm(t('settings.resetConfirm'))) {
        localStorage.removeItem('site-config');
        populateInputs(defaults);
        applyConfig(defaults);
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel && panel.classList.contains('open')) {
      closePanel();
    }
  });

  // ========== 初始化：先加载 CMS 设置，再应用配置 ==========

  fetchSiteSettings()
    .then(function () {
      try {
        applyConfig(getConfig());
        console.log('✅ 设置面板 — 初始化完成（CMS 设置已加载）');
      } catch (e) {
        console.error('❌ 设置面板初始化失败:', e.message);
      }
    })
    .catch(function () {
      // 即使 fetch 失败也继续用默认值
      try {
        applyConfig(getConfig());
        console.log('⚠️ 设置面板 — 使用默认值（CMS 设置不可用）');
      } catch (e) {
        console.error('❌ 设置面板初始化失败:', e.message);
      }
    });

  // ================================================================
  //  暗色/亮色模式切换
  //  原理：在 <html> 上添加/移除 data-theme="dark" 属性
  //        CSS 中 :root[data-theme="dark"] 选择器会覆盖颜色变量
  //        偏好保存在 localStorage 的 'theme' 键中
  // ================================================================

  var themeToggle = document.getElementById('theme-toggle');
  var html = document.documentElement; // <html> 元素，主题属性加在这上面

  var savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    html.setAttribute('data-theme', 'dark');
    if (themeToggle) themeToggle.textContent = '☀️';
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var isDark = html.getAttribute('data-theme') === 'dark';
      if (isDark) {
        html.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        themeToggle.textContent = '🌓';
        console.log('🌓 已切换到亮色模式');
      } else {
        html.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeToggle.textContent = '☀️';
        console.log('☀️ 已切换到暗色模式');
      }
    });
    console.log('✅ 暗色模式切换 — 已就绪（当前:', (html.getAttribute('data-theme') === 'dark' ? '暗色' : '亮色'), '）');
  } else {
    console.warn('⚠️ 未找到 #theme-toggle 元素！');
  }

  // ========== 语言切换 ==========

  var langToggle = document.getElementById('lang-toggle');
  if (langToggle) {
    langToggle.addEventListener('click', toggleLanguage);
    console.log('✅ 语言切换(EN/中) — 已就绪');
  } else {
    console.warn('⚠️ 未找到 #lang-toggle 元素！');
  }

  // ========== 导航栏当前页高亮 ==========

  var currentPath = window.location.pathname;
  var navLinks = document.querySelectorAll('.nav-links a');

  navLinks.forEach(function (link) {
    var href = link.getAttribute('href');
    if (href && currentPath.endsWith(href)) link.classList.add('active');
    if ((currentPath.endsWith('/') || currentPath.endsWith('index.html')) && href === 'index.html') {
      link.classList.add('active');
    }
  });

  // ================================================================
  //  自定义半透明气泡光标
  //  原理：隐藏系统光标（body.custom-cursor-active { cursor: none }）
  //        用 #custom-cursor 这个 <div> 代替光标
  //        mousemove → 更新目标坐标
  //        requestAnimationFrame → 橡皮筋缓动跟随
  //        mouseover/mouseout → 检测是否悬停在可交互元素上 → 放大光标
  //        mousedown/mouseup → 点击时缩小光标
  //  触屏设备自动禁用（pointer: coarse 且无 pointer: fine）
  // ================================================================

  var cursor = document.getElementById('custom-cursor');
  // 只要是桌面设备（非触屏为主）就启用；不再严格要求 hover: hover
  var isTouchOnly = window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches;

  if (cursor && !isTouchOnly) {
    // 启用自定义光标
    document.body.classList.add('custom-cursor-active');
    console.log('✅ 自定义光标 — 已启用（桌面设备）');

    var mouseX = window.innerWidth / 2;
    var mouseY = window.innerHeight / 2;
    var cursorX = mouseX;
    var cursorY = mouseY;

    // 初始化位置到屏幕中央
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';

    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    // ===== 悬停检测 — 使用事件委托 =====
    var hoverSelectors = [
      'a', 'button', 'input', 'textarea', 'select',
      '.filter-tag', '.settings-gear', '.project-card', '.post-item',
      '.gallery-thumb', '.gallery-thumb-placeholder', '.card',
      '.music-btn', '.music-progress', '.music-volume-slider',
      '.btn', '.lang-toggle', '.theme-toggle', '.settings-close',
      '.gallery-thumb', '.gallery-thumb-placeholder',
      '[onclick]', '.music-cover'
    ].join(', ');

    document.addEventListener('mouseover', function (e) {
      var target = e.target;
      // 向上查找是否匹配悬停选择器
      while (target && target !== document.body) {
        if (target.matches && target.matches(hoverSelectors)) {
          cursor.classList.add('hover');
          return;
        }
        target = target.parentElement;
      }
      cursor.classList.remove('hover');
    });

    document.addEventListener('mouseout', function (e) {
      var target = e.target;
      while (target && target !== document.body) {
        if (target.matches && target.matches(hoverSelectors)) {
          // 检查鼠标是否真的离开了该元素
          var related = e.relatedTarget;
          if (!related || !target.contains(related)) {
            cursor.classList.remove('hover');
          }
          return;
        }
        target = target.parentElement;
      }
      cursor.classList.remove('hover');
    });

    // ===== 点击收缩效果 =====
    document.addEventListener('mousedown', function () {
      cursor.classList.add('click');
    });
    document.addEventListener('mouseup', function () {
      cursor.classList.remove('click');
    });
    // 防止拖拽到页面外后松开鼠标导致 class 残留
    document.addEventListener('mouseleave', function () {
      cursor.classList.remove('click');
    });

    // ===== 平滑跟随（橡皮筋缓动）=====
    function animateCursor() {
      cursorX += (mouseX - cursorX) * 0.16;
      cursorY += (mouseY - cursorY) * 0.16;
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();
  } else if (cursor) {
    // 触屏设备：隐藏自定义光标
    cursor.style.display = 'none';
    console.log('⚠️ 自定义光标 — 已禁用（触屏设备）');
  } else {
    console.warn('⚠️ 未找到 #custom-cursor 元素！');
  }

  // ================================================================
  //  Canvas 粒子网络动画
  //  原理：在 #particle-canvas 上绘制 80 个随机漂浮的粒子
  //        粒子之间距离 < 250px 时画半透明连线（平方衰减，近实远虚）
  //        鼠标附近 130px 内的粒子被轻微吸引
  //        isDarkMode() 每帧检测当前主题，切换粒子颜色
  // ================================================================

  var canvas = document.getElementById('particle-canvas');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var particles = [];
    var PARTICLE_COUNT = 80;
    var CONNECT_DIST = 250; // 连线触发距离：从150提升到250，线条更密集
    var MOUSE_RADIUS = 130;
    var mouseParticle = { x: -9999, y: -9999 };

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function createParticle() {
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.6, // 速度振幅提升20%（0.5→0.6）
        vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 2 + 0.8,
        baseR: 0,
      };
    }

    for (var i = 0; i < PARTICLE_COUNT; i++) {
      var p = createParticle();
      p.baseR = p.r;
      particles.push(p);
    }

    document.addEventListener('mousemove', function (e) {
      mouseParticle.x = e.clientX;
      mouseParticle.y = e.clientY;
    });

    function isDarkMode() {
      return html.getAttribute('data-theme') === 'dark';
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      var dark = isDarkMode();
      var pColor = dark ? 'rgba(130, 100, 95, 0.4)' : 'rgba(190, 165, 155, 0.38)';
      var lColor = dark ? 'rgba(120, 95, 90,' : 'rgba(190, 165, 155,';

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];

        var dxm = mouseParticle.x - p.x;
        var dym = mouseParticle.y - p.y;
        var distM = Math.sqrt(dxm * dxm + dym * dym);
        if (distM < MOUSE_RADIUS && distM > 1) {
          var force = (MOUSE_RADIUS - distM) / MOUSE_RADIUS;
          p.vx += (dxm / distM) * force * 0.06;
          p.vy += (dym / distM) * force * 0.06;
          p.r = p.baseR + force * 1.5;
        } else {
          p.r += (p.baseR - p.r) * 0.1;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = canvas.width + 20;
        if (p.x > canvas.width + 20) p.x = -20;
        if (p.y < -20) p.y = canvas.height + 20;
        if (p.y > canvas.height + 20) p.y = -20;

        p.vx *= 0.995;
        p.vy *= 0.995;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = pColor;
        ctx.fill();

        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECT_DIST) {
            // 平方衰减：距离越近线条越亮，越远越快消失，增强层次感
            var ratio = 1 - dist / CONNECT_DIST;
            var opacity = ratio * ratio * 0.35;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = lColor + opacity.toFixed(3) + ')';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animate);
    }

    animate();
  }

  // ========== 音乐播放器 ==========

  var audio = document.getElementById('bg-music');
  var playerEl = document.getElementById('music-player');
  var btnPlay = document.getElementById('btn-play');
  var btnPrev = document.getElementById('btn-prev');
  var btnNext = document.getElementById('btn-next');
  var progressBar = document.getElementById('music-progress-bar');
  var progressFill = document.getElementById('music-progress-fill');
  var currentTimeEl = document.getElementById('music-current');
  var durationEl = document.getElementById('music-duration');
  var volumeSlider = document.getElementById('music-volume');
  var titleEl = document.getElementById('music-title');
  var artistEl = document.getElementById('music-artist');

  var playlist = [
    {
      titleKey: 'music.noSong',
      artistKey: 'music.noArtist',
      src: '',
      cover: 'assets/玫瑰.webp',
    },
  ];

  var currentTrack = 0;

  function formatTime(seconds) {
    if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
    var m = Math.floor(seconds / 60);
    var s = Math.floor(seconds % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function loadTrack(index) {
    if (index < 0 || index >= playlist.length) return;
    currentTrack = index;
    var track = playlist[index];

    if (titleEl) titleEl.textContent = track.title || t(track.titleKey || 'music.noSong');
    if (artistEl) artistEl.textContent = track.artist || t(track.artistKey || 'music.noArtist');

    if (track.src) {
      audio.src = track.src;
      audio.load();
    } else {
      audio.removeAttribute('src');
      if (currentTimeEl) currentTimeEl.textContent = '0:00';
      if (durationEl) durationEl.textContent = '0:00';
      if (progressFill) progressFill.style.width = '0%';
    }
  }

  function togglePlay() {
    if (!audio.src) {
      alert(t('music.noFile'));
      return;
    }
    if (audio.paused) {
      audio.play().catch(function () {
        alert(t('music.playError'));
      });
    } else {
      audio.pause();
    }
  }

  // 语言变更时更新播放器文字
  document.addEventListener('langChanged', function () {
    loadTrack(currentTrack);
  });

  if (btnPlay) btnPlay.addEventListener('click', togglePlay);
  if (btnPrev) {
    btnPrev.addEventListener('click', function () {
      var prev = currentTrack - 1;
      if (prev < 0) prev = playlist.length - 1;
      loadTrack(prev);
      if (audio.src) audio.play();
    });
  }
  if (btnNext) {
    btnNext.addEventListener('click', function () {
      var next = currentTrack + 1;
      if (next >= playlist.length) next = 0;
      loadTrack(next);
      if (audio.src) audio.play();
    });
  }
  if (progressBar) {
    progressBar.addEventListener('click', function (e) {
      if (!audio.src || isNaN(audio.duration)) return;
      var rect = progressBar.getBoundingClientRect();
      var ratio = (e.clientX - rect.left) / rect.width;
      audio.currentTime = ratio * audio.duration;
    });
  }
  if (volumeSlider && audio) {
    volumeSlider.addEventListener('input', function () {
      audio.volume = volumeSlider.value / 100;
    });
    audio.volume = volumeSlider.value / 100;
  }
  if (audio) {
    audio.addEventListener('timeupdate', function () {
      if (isNaN(audio.duration)) return;
      var ratio = (audio.currentTime / audio.duration) * 100;
      if (progressFill) progressFill.style.width = ratio + '%';
      if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
    });
    audio.addEventListener('loadedmetadata', function () {
      if (durationEl) durationEl.textContent = formatTime(audio.duration);
    });
    audio.addEventListener('play', function () {
      if (playerEl) playerEl.classList.add('playing');
      if (btnPlay) btnPlay.textContent = '⏸';
    });
    audio.addEventListener('pause', function () {
      if (playerEl) playerEl.classList.remove('playing');
      if (btnPlay) btnPlay.textContent = '▶';
    });
    audio.addEventListener('ended', function () {
      var next = currentTrack + 1;
      if (next >= playlist.length) next = 0;
      loadTrack(next);
      if (audio.src) audio.play();
    });
  }

  loadTrack(0);

  // ========== 暴露 t 函数到全局 ==========
  window.__t = t;
  window.__currentLang = function () { return currentLang; };

  // [DEBUG] 在导航栏上加一个肉眼可见的标记，证明 JS 已加载
  var brand = document.getElementById('site-name');
  if (brand) {
    brand.title = '✅ JS已加载 — ' + new Date().toLocaleTimeString();
    brand.style.textDecoration = 'underline';
    brand.style.textDecorationColor = '#4CAF50';
    brand.style.textUnderlineOffset = '6px';
    brand.style.textDecorationThickness = '2px';
  }

  console.log('🎉 main.js 全部模块加载完成！');
  console.log('   暗色模式:', html.getAttribute('data-theme') === 'dark' ? '🌙 暗色' : '☀️ 亮色');
  console.log('   当前语言:', currentLang === 'zh' ? '中文' : 'English');
  console.log('   自定义光标:', (cursor && !isTouchOnly) ? '🫧 已启用' : '❌ 已禁用');
  console.log('   如看到此行但功能不生效，请检查上方是否有红色 ❌ 报错');

})();
