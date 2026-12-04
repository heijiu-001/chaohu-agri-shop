import { nt as _unref, St as _normalizeClass, k as _openBlock, u as _createElementBlock, l as _createCommentVNode, Ct as _normalizeStyle, s as _createElementVNode, p as _createTextVNode, wt as _toDisplayString, N as _resolveComponent, z as _withCtx, m as _createVNode } from "./runtime-core.esm-bundler-BiwoCpUL.js"

const _hoisted_1 = {
  class: "landing",
  "aria-labelledby": "landing-title"
}
const _hoisted_2 = ["muted", "poster", "src"]
const _hoisted_3 = { class: "landing-copy" }
const _hoisted_4 = { class: "landing-local-time" }
const _hoisted_5 = ["datetime"]
const _hoisted_6 = { class: "landing-greeting" }
const _hoisted_7 = {
  class: "landing-actions",
  "aria-label": "浏览商城"
}
const _hoisted_8 = ["href", "aria-busy"]
const _hoisted_9 = { class: "landing-footer" }
const _hoisted_10 = ["aria-pressed", "title"]
const _hoisted_11 = { "aria-hidden": "true" }

import { o as computed, T as onBeforeUnmount, D as onMounted, Y as ref } from "./runtime-core.esm-bundler-BiwoCpUL.js"
import { a as onBeforeRouteLeave } from "./index-DlHhKwHs.js"

const weekdays = '日一二三四五六'

const landingPage = {
  __name: 'LandingView',
  setup(__props) {

const baseUrl = "/"
const video = ref(null)
const muted = ref(true)
const playing = ref(false)
const failed = ref(false)
const entering = ref(false)
const localTime = ref(new Date())
const greetingPeriods = [
  [5, 9, '早上好'],
  [9, 12, '上午好'],
  [12, 14, '中午好'],
  [14, 18, '下午好'],
]
let clockTimer

const formattedTime = computed(() => {
  const date = localTime.value
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return date.getFullYear() + '年' + (date.getMonth() + 1) + '月' + date.getDate() +
    '日 星期' + weekdays[date.getDay()] + ' ' + hours + ':' + minutes
})
const greeting = computed(() => {
  const hour = localTime.value.getHours()
  const period = greetingPeriods.find(([start, end]) => hour >= start && hour < end)
  return (period?.[2] ?? '晚上好') + '，有什么需要的？'
})

function updateClock() {
  localTime.value = new Date()
}

function startClock() {
  updateClock()
  clockTimer = window.setInterval(updateClock, 1000)
}

function stopClock() {
  window.clearInterval(clockTimer)
}

function showCover() {
  playing.value = false
  failed.value = true
}

function toggleSound() {
  const media = video.value
  if (!media) return
  muted.value = !muted.value
  media.muted = muted.value
  if (media.paused) media.play().catch(() => {})
}

function pauseVideo() {
  video.value?.pause()
}

function enterStore(event) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (entering.value) {
    event.preventDefault()
    return
  }

  // 首次点击直接走链接，浏览器可以立即请求首页 HTML。
  entering.value = true
  pauseVideo()
}

function restoreEntry(event) {
  if (!event.persisted) return
  startClock()
  entering.value = false
  video.value?.play().catch(() => {})
}

onMounted(() => {
  startClock()
  window.addEventListener('pagehide', stopClock)
  window.addEventListener('pageshow', restoreEntry)
  const media = video.value
  if (!media) return
  media.defaultMuted = true
  media.muted = true
  media.play().catch(() => {})
})
onBeforeRouteLeave(pauseVideo)
onBeforeUnmount(() => {
  stopClock()
  window.removeEventListener('pagehide', stopClock)
  window.removeEventListener('pageshow', restoreEntry)
  pauseVideo()
})

return (_ctx, _cache) => {
  const _component_RouterLink = _resolveComponent("RouterLink")

  return (_openBlock(), _createElementBlock("main", _hoisted_1, [
    _createElementVNode("div", {
      class: "landing-film",
      "aria-hidden": "true",
      style: _normalizeStyle({ backgroundImage: 'url(' + _unref(baseUrl) + 'images/landing-hero.jpg)' })
    }, [
      (!failed.value)
        ? (_openBlock(), _createElementBlock("video", {
            key: 0,
            ref_key: "video",
            ref: video,
            class: _normalizeClass(["landing-video", { 'is-playing': playing.value }]),
            autoplay: "",
            muted: muted.value,
            loop: "",
            playsinline: "",
            poster: _unref(baseUrl) + 'images/landing-hero.jpg',
            src: _unref(baseUrl) + 'videos/rural-labor-warm.mp4',
            onPlaying: _cache[0] || (_cache[0] = $event => (playing.value = true)),
            onError: showCover
          }, null, 42 /* CLASS, PROPS, NEED_HYDRATION */, _hoisted_2))
        : _createCommentVNode("v-if", true)
    ], 4 /* STYLE */),
    _cache[6] || (_cache[6] = _createElementVNode("div", {
      class: "landing-shade",
      "aria-hidden": "true"
    }, null, -1 /* CACHED */)),
    _createElementVNode("div", _hoisted_3, [
      _cache[3] || (_cache[3] = _createElementVNode("p", { class: "landing-kicker" }, [
        _createElementVNode("span", { lang: "en" }, "FEEL THE FIELD SLOW DOWN"),
        _createTextVNode(" · 慢下来，走进田间")
      ], -1 /* CACHED */)),
      _createElementVNode("div", _hoisted_4, [
        _createElementVNode("time", {
          datetime: localTime.value.toISOString()
        }, _toDisplayString(formattedTime.value), 9 /* TEXT, PROPS */, _hoisted_5),
        _createElementVNode("p", _hoisted_6, _toDisplayString(greeting.value), 1 /* TEXT */)
      ]),
      _cache[4] || (_cache[4] = _createElementVNode("h1", { id: "landing-title" }, [
        _createTextVNode("走进田间，"),
        _createElementVNode("br"),
        _createTextVNode("新鲜直达餐桌。")
      ], -1 /* CACHED */)),
      _cache[5] || (_cache[5] = _createElementVNode("p", { class: "landing-description" }, [
        _createElementVNode("span", { lang: "en" }, "A moment of freshness. From the field, straight to your table."),
        _createElementVNode("span", null, "一份新鲜，从田间直达你的餐桌。")
      ], -1 /* CACHED */)),
      _createElementVNode("nav", _hoisted_7, [
        _createElementVNode("a", {
          class: "landing-enter",
          href: _unref(baseUrl) + 'home',
          "aria-busy": entering.value,
          onClick: enterStore
        }, [...(_cache[1] || (_cache[1] = [
          _createTextVNode("进入商城 ", -1 /* CACHED */),
          _createElementVNode("span", { "aria-hidden": "true" }, "→", -1 /* CACHED */)
        ]))], 8 /* PROPS */, _hoisted_8),
        _createVNode(_component_RouterLink, {
          class: "landing-origin",
          to: { name: 'farm-origin-map' }
        }, {
          default: _withCtx(() => [...(_cache[2] || (_cache[2] = [
            _createTextVNode("看看产地", -1 /* CACHED */)
          ]))]),
          _: 1 /* STABLE */
        })
      ])
    ]),
    _createElementVNode("div", _hoisted_9, [
      (!failed.value)
        ? (_openBlock(), _createElementBlock("button", {
            key: 0,
            class: "landing-sound",
            type: "button",
            "aria-label": "背景视频声音",
            "aria-pressed": !muted.value,
            title: muted.value ? '开启声音' : '恢复静音',
            onClick: toggleSound
          }, [
            _createElementVNode("span", _hoisted_11, _toDisplayString(muted.value ? '🔇' : '🔊'), 1 /* TEXT */)
          ], 8 /* PROPS */, _hoisted_10))
        : _createCommentVNode("v-if", true)
    ])
  ]))
}
}

}
landingPage.__scopeId = "data-v-e358e707"
export default landingPage
