// Pages 与 itch.io 共用。嵌入时由外层页面管理全屏。
window.islandPlatform = {
  async connect() {
    return {
      fullscreen: window.self === window.top,
      async read(key) { return window.localStorage.getItem(key) },
      async write(key, data) { window.localStorage.setItem(key, data) }
    }
  }
}
