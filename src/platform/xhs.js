// 打包时替换网页适配器。只调用宿主注入的 API，不引入外部 SDK。
window.islandPlatform = (() => {
  const clientVersion = options => {
    const env = options && options.miniToolEnv
    const build = env && env.buildVersion
    if (typeof build !== 'string' && typeof build !== 'number') return null
    if (!/^[1-9]\d{6,}$/.test(String(build)) || !Number.isSafeInteger(Number(build))) return null
    return Math.floor(Number(build) / 1000)
  }

  // 不让未响应的容器阻塞首页。失败交回调用方，绝不切换持久化后端。
  function call(api, method, options) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(method + ' timeout')), 1800)
      Promise.resolve().then(() => api[method](options)).then(result => {
        clearTimeout(timer)
        if (result && result.errMsg === method + ':ok') resolve(result)
        else reject(new Error(method + ' failed'))
      }, error => {
        clearTimeout(timer)
        reject(error)
      })
    })
  }

  function insets(info) {
    const safe = info.safeArea || {}
    const buttons = info.menuButtons || {}
    const gesture = info.gestureArea || {}
    const px = n => Number.isFinite(n) && n > 0 ? n : 0
    const bottom = b => b && b.width > 0 && b.height > 0 ? px(b.bottom) : 0
    const controls = bottom(buttons.capsule) ||
      Math.max(bottom(buttons.back), bottom(buttons.me), bottom(buttons.share))
    return {
      top: Math.max(px(safe.top), controls),
      bottom: px(info.windowHeight - safe.bottom),
      side: Math.max(px(safe.left), px(info.windowWidth - safe.right), px(gesture.right))
    }
  }

  async function connect(onInsets) {
    const xhs = window.xhs
    const api = xhs && xhs.miniTool
    let version = clientVersion(xhs && xhs.launchOptions)
    if (!version && api && typeof api.getLaunchOptions === 'function') {
      version = clientVersion(await call(api, 'getLaunchOptions'))
    }
    if (version >= 9490 && api && typeof api.getWindowInfo === 'function') {
      let latest = 0
      const measure = async () => {
        const id = ++latest
        try {
          const info = await call(api, 'getWindowInfo')
          if (id === latest) onInsets(insets(info))
        } catch (error) { /* 保留已有的安全边距 */ }
      }
      window.addEventListener('resize', measure)
      measure()
    }
    if (!version || version < 9460 || !api ||
        typeof api.getStorage !== 'function' || typeof api.setStorage !== 'function') {
      throw new Error('小工具存储不可用')
    }
    return {
      fullscreen: false,
      async read(key) {
        const result = await call(api, 'getStorage', { key })
        if (result.data === '' || result.data === null) return null
        if (typeof result.data !== 'string') throw new Error('无效的存储数据')
        return result.data
      },
      async write(key, data) { await call(api, 'setStorage', { key, data }) }
    }
  }
  return { connect }
})()
