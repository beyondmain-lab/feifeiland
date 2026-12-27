// 仅由本地预览入口加载，早于首页读取进度。沿用网页适配器，隔离所有读写。
;(() => {
  'use strict'
  const web = window.islandPlatform
  const prefix = 'preview.finale.'
  window.islandPlatform = {
    async connect(onInsets) {
      const platform = await web.connect(onInsets)
      return Object.assign({}, platform, {
        async read(key) {
          let saved
          try { saved = JSON.parse(await platform.read(prefix + key)) }
          catch (error) { /* 禁止本地存储时仍可进入终章。 */ }
          const state = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
          state.films = ReelRules.ids.filter(id => id !== 'qin')
          state.qin = QinScore.read(state.qin) || {score:0, full:false}
          state.opened = (Array.isArray(state.opened) ? state.opened : []).concat('finale')
          return JSON.stringify(state)
        },
        write(key, data) { return platform.write(prefix + key, data) }
      })
    }
  }
  if (!window.location.hash) window.location.hash = '#finale'
})()
