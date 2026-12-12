'use strict';

/**
 * Read the `inject` config from root _config.yml and register it with
 * Hexo's built-in injector (post-processes HTML before </head> / </body>).
 *
 * Root _config.yml format:
 *   inject:
 *     head:   [ ... ]   -> injected before </head>  (head_end)
 *     bottom: [ ... ]   -> injected before </body>  (body_end)
 */

hexo.extend.filter.register('after_init', function () {
  const injectCfg = hexo.config.inject;
  if (!injectCfg) return;

  const injector = hexo.extend.injector;

  // Global skip link
  injector.register('body_begin', '<a class="skip-link" href="#content-inner">跳到正文</a>');

  // Map 'head' items to head_end (before </head>)
  if (Array.isArray(injectCfg.head)) {
    injectCfg.head.forEach(function (item) {
      if (typeof item === 'string' && item.trim()) {
        injector.register('head_end', item.trim());
      }
    });
  }

  // Map 'bottom' items to body_end (before </body>)
  if (Array.isArray(injectCfg.bottom)) {
    injectCfg.bottom.forEach(function (item) {
      if (typeof item === 'string' && item.trim()) {
        injector.register('body_end', item.trim());
      }
    });
  }
});

// Home page intro — only the first page of the index.
hexo.extend.filter.register('after_render:html', function (str, data) {
  if (!data || data.path !== 'index.html') return str;
  if (str.indexOf('class="terminal-intro"') !== -1) return str;

  const intro = [
    '<section class="terminal-intro" aria-label="Introduction">',
    '  <p class="cmd"><span class="prompt">$</span> whoami</p>',
    '  <p class="out">Zed — reading, writing, coding</p>',
    '  <p class="cmd"><span class="prompt">$</span> ls -la posts</p>',
    '</section>'
  ].join('\n');

  return str.replace(/(<div class="recent-posts[^>]*>)/, '$1\n' + intro);
});
