// app.json中的注释
// "style": "v2",
  // "renderer": "skyline",
  // "rendererOptions": {
  //   "skyline": {
  //     "defaultDisplayBlock": true,
  //     "defaultContentBox": true,
  //     "tagNameStyleIsolation": "legacy",
  //     "disableABTest": true,
  //     "sdkVersionBegin": "3.0.0",
  //     "sdkVersionEnd": "15.255.255"
  //   }
  // },
//   "componentFramework": "glass-easel",
//   "sitemapLocation": "sitemap.json",
//   "lazyCodeLoading": "requiredComponents"

// app.js
const store = require('./utils/store.js')

App({
  onLaunch() {
    // 初始化本地数据
    store.initData()
  }
})
