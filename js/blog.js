/* ============================================
   511space 风格个人网站 — 博客系统
   文章列表加载 / 标签筛选 / 文章详情渲染 / 双语
   ============================================ */

(function () {
  'use strict';

  // 获取翻译函数（main.js 暴露到 window.__t）
  function t(key) {
    return (window.__t && window.__t(key)) || key;
  }

  // ========== 工具函数 ==========

  function parseDate(dateStr) {
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return { day: '??', monthYear: '????.??' };
    var day = d.getDate();
    var month = d.getMonth() + 1;
    return {
      day: day < 10 ? '0' + day : '' + day,
      monthYear: d.getFullYear() + '.' + (month < 10 ? '0' + month : '' + month),
    };
  }

  // ========== 博客列表页 ==========

  var postListEl = document.getElementById('post-list');
  var filterTagsEl = document.getElementById('filter-tags');
  var allPosts = [];
  var currentFilter = 'all';

  if (postListEl && filterTagsEl) {
    fetch('posts/posts.json')
      .then(function (res) { return res.json(); })
      .then(function (posts) {
        allPosts = posts;
        initBlogList(posts);
      })
      .catch(function () {
        postListEl.innerHTML = '<p style="text-align:center;color:var(--text-muted);">' + t('blog.loadError') + '</p>';
      });
  }

  function initBlogList(posts) {
    // 重建筛选标签（保留"全部"按钮）
    var allBtn = filterTagsEl.querySelector('[data-filter="all"]');
    filterTagsEl.innerHTML = '';
    if (allBtn) {
      allBtn.className = 'filter-tag active';
      allBtn.textContent = t('blog.all');
      filterTagsEl.appendChild(allBtn);
    } else {
      var btn = document.createElement('button');
      btn.className = 'filter-tag active';
      btn.setAttribute('data-filter', 'all');
      btn.textContent = t('blog.all');
      filterTagsEl.appendChild(btn);
    }

    var allTags = [];
    posts.forEach(function (post) {
      post.tags.forEach(function (tag) {
        if (allTags.indexOf(tag) === -1) allTags.push(tag);
      });
    });

    allTags.forEach(function (tag) {
      var btn = document.createElement('button');
      btn.className = 'filter-tag';
      btn.setAttribute('data-filter', tag);
      btn.textContent = tag;
      filterTagsEl.appendChild(btn);
    });

    renderPostList(posts);

    // 筛选事件
    var filterBtns = filterTagsEl.querySelectorAll('.filter-tag');
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentFilter = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var filtered = currentFilter === 'all'
          ? allPosts
          : allPosts.filter(function (p) { return p.tags.indexOf(currentFilter) !== -1; });
        renderPostList(filtered);
      });
    });
  }

  function renderPostList(posts) {
    if (posts.length === 0) {
      postListEl.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:40px 0;">' + t('blog.noPosts') + '</p>';
      return;
    }

    postListEl.innerHTML = posts.map(function (post, idx) {
      var date = parseDate(post.date);
      var tagsHtml = post.tags.map(function (tag) {
        return '<span class="tag">' + escapeHtml(tag) + '</span>';
      }).join('\n            ');
      var animDir = idx % 2 === 0 ? 'fade-right' : 'fade-left';

      return '<article class="post-item" data-aos="' + animDir + '" data-aos-duration="600" data-aos-delay="' + (idx * 80) + '">'
        + '<div class="post-date">'
        + '<span class="day">' + date.day + '</span>'
        + '<span class="month-year">' + date.monthYear + '</span>'
        + '</div>'
        + '<div class="post-info">'
        + '<h3><a href="post.html?' + (post.slug ? 'slug=' + post.slug : 'id=' + post.id) + '">' + escapeHtml(post.title) + '</a></h3>'
        + '<p class="post-excerpt">' + escapeHtml(post.summary) + '</p>'
        + '<div class="post-meta">' + tagsHtml + '</div>'
        + '</div>'
        + '</article>';
    }).join('');

    if (typeof AOS !== 'undefined' && AOS.refresh) {
      setTimeout(function () { AOS.refresh(); }, 50);
    }
  }

  // 语言切换时重新渲染
  document.addEventListener('langChanged', function () {
    if (allPosts.length > 0) initBlogList(allPosts);
  });

  // ========== 文章详情页 ==========
  //  支持两种访问方式：
  //    ?slug=hello-world  → Decap CMS 格式，直接读取 posts/<slug>.md（含 frontmatter）
  //    ?id=1              → 旧格式，通过 posts.json 查找后读取对应 .md 文件

  var articleContentEl = document.getElementById('article-content');
  var articleTitleEl = document.getElementById('article-title');
  var articleMetaEl = document.getElementById('article-meta');

  if (articleContentEl) {
    var params = new URLSearchParams(window.location.search);
    var postSlug = params.get('slug');
    var postId = params.get('id');

    // ---------- 简单 YAML frontmatter 解析 ----------
    function parseFrontmatter(mdText) {
      var fm = {};
      var body = mdText;
      // 匹配 --- 开头的 frontmatter 块
      var match = mdText.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
      if (match) {
        body = match[2] || '';
        var yaml = match[1];
        // 逐行解析简单 YAML key: value
        var lines = yaml.split('\n');
        var currentKey = null;
        var currentArray = null;
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i];
          var kvMatch = line.match(/^(\w[\w-]*)\s*:\s*(.*)$/);
          if (kvMatch) {
            var key = kvMatch[1];
            var val = kvMatch[2].trim();
            // 去掉引号包裹
            val = val.replace(/^["'](.*)["']$/, '$1');
            if (val === '') {
              // 可能是数组开始
              currentKey = key;
              currentArray = [];
              fm[key] = currentArray;
            } else {
              currentKey = key;
              currentArray = null;
              fm[key] = val;
            }
          } else {
            // 可能是数组元素: "  - value"
            var arrMatch = line.match(/^\s+-\s+(.*)$/);
            if (arrMatch && currentArray) {
              currentArray.push(arrMatch[1].trim().replace(/^["'](.*)["']$/, '$1'));
            }
          }
        }
      }
      return { frontmatter: fm, body: body };
    }

    /**
     * 将文章中提取的元数据渲染到页面头部
     */
    function renderArticleMeta(post) {
      document.title = post.title + ' — ' + (window.__currentLang && window.__currentLang() === 'zh' ? '博客' : 'Blog');
      if (articleTitleEl) articleTitleEl.textContent = post.title;
      if (articleMetaEl) {
        var date = parseDate(post.date);
        var tags = post.tags || [];
        articleMetaEl.innerHTML = date.monthYear + '.' + date.day + ' · ' + tags.map(function (tag) { return '<span class="tag">' + escapeHtml(tag) + '</span>'; }).join('');
        if (post.summary && articleMetaEl) {
          articleMetaEl.innerHTML += '<p style="margin-top:8px;font-style:italic;color:var(--text-muted);">' + escapeHtml(post.summary) + '</p>';
        }
      }
    }

    /**
     * 渲染 Markdown 正文
     */
    function renderBody(mdText) {
      if (typeof marked !== 'undefined') {
        articleContentEl.innerHTML = marked.parse(mdText);
      } else {
        articleContentEl.innerHTML = '<pre style="white-space:pre-wrap;">' + escapeHtml(mdText) + '</pre>';
      }
    }

    // ===== 路由选择 =====

    if (postSlug) {
      // ---- CMS 方式：直接读取 posts/<slug>.md（含 frontmatter）----
      fetch('posts/' + encodeURIComponent(postSlug) + '.md')
        .then(function (res) {
          if (!res.ok) throw new Error('Post file not found: ' + postSlug);
          return res.text();
        })
        .then(function (mdText) {
          var parsed = parseFrontmatter(mdText);
          var fm = parsed.frontmatter;
          var post = {
            title: fm.title || postSlug,
            date: fm.date || '',
            tags: fm.tags || [],
            summary: fm.summary || '',
          };
          renderArticleMeta(post);
          renderBody(parsed.body);
        })
        .catch(function (err) {
          console.error('❌ 加载文章失败 (slug=' + postSlug + '):', err.message);
          articleContentEl.innerHTML = '<p style="text-align:center;color:var(--text-muted);">' + t('post.notFound') + '</p>';
        });

    } else if (postId) {
      // ---- 旧方式：通过 posts.json 查找 ----
      fetch('posts/posts.json')
        .then(function (res) { return res.json(); })
        .then(function (posts) {
          var post = null;
          for (var i = 0; i < posts.length; i++) {
            if (posts[i].id === parseInt(postId, 10)) { post = posts[i]; break; }
          }
          if (!post) {
            articleContentEl.innerHTML = '<p style="text-align:center;color:var(--text-muted);">' + t('post.notFound') + '</p>';
            return;
          }
          renderArticleMeta(post);
          return fetch('posts/' + post.file);
        })
        .then(function (res) {
          if (!res || !res.ok) throw new Error('File load error');
          return res.text();
        })
        .then(function (mdText) {
          // 旧格式 .md 文件可能包含 frontmatter，也可能不包含
          var parsed = parseFrontmatter(mdText);
          renderBody(parsed.body);
        })
        .catch(function () {
          articleContentEl.innerHTML = '<p style="text-align:center;color:var(--text-muted);">' + t('post.loadError') + '</p>';
        });

    } else {
      articleContentEl.innerHTML = '<p style="text-align:center;color:var(--text-muted);">' + t('post.noId') + '</p>';
    }
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
  }

})();
