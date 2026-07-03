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
