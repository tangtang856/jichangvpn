(function () {
  // 1. 移动端导航开关
  var menuBtn = document.getElementById('mobile-menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // 2. 机场推荐场景筛选
  var filterBtns = document.querySelectorAll('[data-filter]');
  var providerCards = document.querySelectorAll('#provider-list [data-scenario]');
  if (filterBtns.length && providerCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-filter') || 'all';
        filterBtns.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        providerCards.forEach(function (card) {
          var match = target === 'all' || card.getAttribute('data-scenario') === target;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  // 3. 机场排行多维度排序（支持降序与价格/单价升序）
  var sortBtns = document.querySelectorAll('[data-sort]');
  var rankTbody = document.querySelector('#ranking-table tbody');
  if (sortBtns.length && rankTbody) {
    sortBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-sort') || 'overall';
        var dir = btn.getAttribute('data-dir') || 'desc';
        sortBtns.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        var rows = Array.prototype.slice.call(rankTbody.querySelectorAll('tr'));
        rows.sort(function (a, b) {
          var va = Number(a.getAttribute('data-' + key) || 0);
          var vb = Number(b.getAttribute('data-' + key) || 0);
          return dir === 'asc' ? va - vb : vb - va;
        });
        rows.forEach(function (row, idx) {
          var cell = row.querySelector('.rank-cell strong');
          if (cell) cell.textContent = '#' + (idx + 1);
          rankTbody.appendChild(row);
        });
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderCards(container, list, basePrefix) {
    if (!list.length) {
      container.innerHTML =
        '<div class="card"><div class="card-body"><p style="margin:0;">未找到匹配内容，请尝试更换关键词或浏览其他栏目。</p></div></div>';
      return;
    }
    container.innerHTML = list
      .map(function (item) {
        var href = basePrefix + item.path;
        return (
          '<article class="card"><div class="card-body">' +
          '<div class="card-meta"><span class="badge">' +
          escapeHtml(item.section) +
          '</span><span>' +
          escapeHtml(item.category) +
          '</span><span>更新于 ' +
          escapeHtml(item.updated) +
          '</span></div>' +
          '<h2 class="card-title"><a href="' +
          escapeHtml(href) +
          '">' +
          escapeHtml(item.title) +
          '</a></h2>' +
          '<p class="card-summary">' +
          escapeHtml(item.summary) +
          '</p>' +
          '<div class="card-footer"><a href="' +
          escapeHtml(href) +
          '">查看详情 →</a></div>' +
          '</div></article>'
        );
      })
      .join('');
  }

  // 4. 站内搜索（兼容 file:// 协议）
  var searchForm = document.getElementById('search-form');
  var searchInput = document.getElementById('search-input');
  var searchStatus = document.getElementById('search-status');
  var searchResults = document.getElementById('search-results');
  if (searchForm && searchInput && searchStatus && searchResults && window.SITE_SEARCH_INDEX) {
    var basePrefix = searchResults.getAttribute('data-base') || '../';
    var indexData = window.SITE_SEARCH_INDEX;

    function runSearch(query) {
      var q = query.trim().toLowerCase();
      var list = q
        ? indexData.filter(function (item) {
            var hay = (
              item.title +
              ' ' +
              item.section +
              ' ' +
              item.category +
              ' ' +
              item.summary +
              ' ' +
              item.tags.join(' ')
            ).toLowerCase();
            return q.split(/\s+/).every(function (term) {
              return hay.indexOf(term) !== -1;
            });
          })
        : indexData;

      searchStatus.textContent = q
        ? '关键词「' + query.trim() + '」共匹配 ' + list.length + ' 条结果：'
        : '当前站内共收录 ' + list.length + ' 条可检索内容：';
      renderCards(searchResults, list, basePrefix);
    }

    var params = new URLSearchParams(window.location.search);
    var initialQ = params.get('q') || '';
    if (initialQ) searchInput.value = initialQ;
    runSearch(initialQ);

    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      runSearch(searchInput.value);
    });
    searchInput.addEventListener('input', function () {
      runSearch(searchInput.value);
    });
  }

  // 5. 标签归档页交互筛选
  var tagBar = document.getElementById('tag-filter-bar');
  var tagResults = document.getElementById('tag-results');
  var tagStatus = document.getElementById('tag-status');
  if (tagBar && tagResults && tagStatus && window.SITE_SEARCH_INDEX) {
    var tagBase = tagResults.getAttribute('data-base') || '../';
    var allItems = window.SITE_SEARCH_INDEX;
    var tagCountMap = {};
    allItems.forEach(function (item) {
      item.tags.forEach(function (t) {
        tagCountMap[t] = (tagCountMap[t] || 0) + 1;
      });
    });

    var sortedTags = Object.keys(tagCountMap).sort(function (a, b) {
      return tagCountMap[b] - tagCountMap[a];
    });

    function selectTag(tag) {
      var buttons = tagBar.querySelectorAll('button');
      buttons.forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-tag') === tag);
      });
      var matched =
        tag === 'ALL'
          ? allItems
          : allItems.filter(function (item) {
              return item.tags.indexOf(tag) !== -1;
            });
      tagStatus.textContent =
        tag === 'ALL'
          ? '显示全部已归档内容（' + matched.length + ' 条）：'
          : '标签「#' + tag + '」下共有 ' + matched.length + ' 条相关内容：';
      renderCards(tagResults, matched, tagBase);
    }

    var html = '<button type="button" class="tag-pill is-active" data-tag="ALL">全部 (' + allItems.length + ')</button>';
    sortedTags.forEach(function (t) {
      html +=
        '<button type="button" class="tag-pill" data-tag="' +
        escapeHtml(t) +
        '">#' +
        escapeHtml(t) +
        ' (' +
        tagCountMap[t] +
        ')</button>';
    });
    tagBar.innerHTML = html;

    tagBar.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-tag]');
      if (!btn) return;
      selectTag(btn.getAttribute('data-tag'));
    });

    var tagParams = new URLSearchParams(window.location.search);
    var initTag = tagParams.get('tag');
    selectTag(initTag && tagCountMap[initTag] ? initTag : 'ALL');
  }
})();

// 6. 阅读进度条、返回顶部悬浮按钮与列表页即时关键词过滤
(function () {
  // 阅读进度条（文章详情页生效）
  if (document.querySelector('.article-card')) {
    var bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    window.addEventListener(
      'scroll',
      function () {
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        bar.style.width = pct + '%';
      },
      { passive: true }
    );
  }

  // 返回顶部按钮
  var fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'fab-top';
  fab.setAttribute('aria-label', '返回顶部');
  fab.textContent = '↑ 顶部';
  document.body.appendChild(fab);

  window.addEventListener(
    'scroll',
    function () {
      fab.classList.toggle('is-visible', window.scrollY > 320);
    },
    { passive: true }
  );
  fab.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 列表页（博客/教程/推荐）分类 + 实时关键词联动过滤
  var liveInput = document.getElementById('list-live-filter');
  var liveStatus = document.getElementById('list-live-count');
  var listContainer = document.getElementById('provider-list');
  if (liveInput && listContainer) {
    var cards = Array.prototype.slice.call(listContainer.querySelectorAll('[data-scenario]'));
    var filterButtons = document.querySelectorAll('[data-filter]');
    var activeCat = 'all';

    function applyListFilter() {
      var q = liveInput.value.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var catOk = activeCat === 'all' || card.getAttribute('data-scenario') === activeCat;
        var textOk = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
        var visible = catOk && textOk;
        card.style.display = visible ? '' : 'none';
        if (visible) shown++;
      });
      if (liveStatus) {
        liveStatus.textContent = '当前显示 ' + shown + ' / ' + cards.length + ' 篇';
      }
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.getAttribute('data-filter') || 'all';
        applyListFilter();
      });
    });

    liveInput.addEventListener('input', applyListFilter);
    applyListFilter();
  }
})();

// 7. 一键复制联系方式按钮
(function () {
  var copyBtns = document.querySelectorAll('.copy-btn[data-copy]');
  copyBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy') || '';
      var orig = btn.textContent;
      function done() {
        btn.textContent = '已复制 ✓';
        setTimeout(function () {
          btn.textContent = orig;
        }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(done).catch(function () {
          fallbackCopy(val);
          done();
        });
      } else {
        fallbackCopy(val);
        done();
      }
    });
  });

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(ta);
  }
})();
