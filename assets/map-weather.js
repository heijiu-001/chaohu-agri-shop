const descriptions = new Map([
  [0, ['晴空万里', 'sun']], [1, ['云卷云舒', 'cloud']], [2, ['云卷云舒', 'cloud']],
  [3, ['阴云密布', 'cloud']], [45, ['雾气弥漫', 'fog']], [48, ['雾气弥漫', 'fog']],
  [51, ['阴雨绵绵', 'rain']], [53, ['阴雨绵绵', 'rain']], [55, ['阴雨绵绵', 'rain']],
  [61, ['雨声淅沥', 'rain']], [63, ['雨声淅沥', 'rain']], [65, ['雨声淅沥', 'rain']],
  [71, ['雪花飞舞', 'snow']], [73, ['雪花飞舞', 'snow']], [75, ['雪花飞舞', 'snow']],
  [77, ['雪花飞舞', 'snow']], [80, ['阵雨来袭', 'rain']], [81, ['阵雨来袭', 'rain']],
  [82, ['阵雨来袭', 'rain']], [95, ['雷雨交加', 'storm']],
])

const cache = new Map()
let locations
let active
let touchTarget
const observer = new MutationObserver(() => {
  if (active && (!active.region.anchor.isConnected || active.region.anchor.closest('.map-layer-leaving'))) close()
})

function loadLocations() {
  locations ??= fetch('/' + 'data/map-weather-locations.json')
    .then(response => {
      if (!response.ok) throw new Error('天气坐标暂不可用')
      return response.json()
    }).catch(error => {
      locations = undefined
      throw error
    })
  return locations
}

function loadWeather([lng, lat]) {
  const key = lng + ',' + lat
  const previous = cache.get(key)
  if (previous && previous.until > Date.now()) return previous.result
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: lat, longitude: lng, timezone: 'auto',
    current: 'temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m',
  })
  const cached = { until: Infinity }
  cached.result = fetch(url, { signal: AbortSignal.timeout(6500) })
    .then(response => {
      if (!response.ok) throw new Error('天气暂不可用')
      return response.json()
    }).then(({ current }) => {
      if (![current?.temperature_2m, current?.weather_code, current?.relative_humidity_2m, current?.wind_speed_10m]
        .every(Number.isFinite)) throw new Error('天气数据不完整')
      cached.until = Date.now() + 10 * 60 * 1000
      return current
    }).catch(() => {
      cached.until = Date.now() + 30 * 1000
      return null
    })
  cache.set(key, cached)
  return cached.result
}

function regionAt(target) {
  if (!(target instanceof Element)) return null
  const area = target.closest('.origin-map-frame')
  if (!area || target.closest('.map-layer-leaving')) return null
  const city = target.closest('.city-marker')
  if (city) {
    const province = new URLSearchParams(location.search).get('province')
    return { name: city.textContent.trim(), province, city: true, anchor: city }
  }
  const province = target.closest('[data-map-province]')?.dataset.mapProvince
  if (!province) return null
  const anchor = area.querySelector('.china-marker-interactive[data-map-province="' + CSS.escape(province) + '"]')
  return anchor ? { name: province, province, city: false, anchor } : null
}

function close() {
  if (!active) return
  clearTimeout(active.timer)
  active.card.remove()
  active.area.classList.remove('map-weather-active')
  active = undefined
  observer.disconnect()
}

function position(entry) {
  const { card, region } = entry
  const point = region.anchor.getBoundingClientRect()
  const area = entry.area.getBoundingClientRect()
  const gap = 11
  const width = card.offsetWidth
  const height = card.offsetHeight
  const onLeft = point.left + point.width / 2 < area.left + area.width / 2
  const left = point.left - gap - width
  const right = point.right + gap
  const outward = onLeft ? left : right
  const inward = onLeft ? right : left
  const fits = x => x >= gap && x + width <= innerWidth - gap
  const beside = fits(outward) ? outward : fits(inward) ? inward : null
  let x = beside ?? point.left + (point.width - width) / 2
  let y = beside === null ? (point.bottom + gap + height < innerHeight ? point.bottom + gap : point.top - gap - height) : point.top
  x = Math.max(gap, Math.min(x, innerWidth - width - gap))
  y = Math.max(gap, Math.min(y, innerHeight - height - gap))
  card.style.left = x + 'px'
  card.style.top = y + 'px'
}

function renderWeather(entry, weather) {
  if (active !== entry) return
  const { icon, detail } = entry
  if (!weather) {
    detail.textContent = '暂无实时天气'
  } else {
    const [description, animation] = descriptions.get(weather.weather_code) ?? ['天气状况暂未收录', '']
    icon.className = 'map-weather-icon ' + animation
    icon.hidden = !animation
    detail.replaceChildren()
    const condition = document.createElement('p')
    condition.textContent = description === '天气状况暂未收录' ? description : '此地' + description
    const temperature = document.createElement('strong')
    temperature.textContent = '现在 ' + weather.temperature_2m + '°C'
    const details = document.createElement('small')
    details.textContent = '风速 ' + weather.wind_speed_10m + ' km/h · 湿度 ' + weather.relative_humidity_2m + '%'
    detail.append(condition, temperature, details)
  }
  position(entry)
}

function open(region, touch) {
  if (active?.region.anchor === region.anchor && active.touch === touch) {
    if (touch) close()
    return
  }
  close()
  const card = document.createElement('aside')
  card.className = 'map-weather-card' + (touch ? ' is-touch' : '')
  card.setAttribute('aria-label', region.name + '实时天气')
  card.innerHTML = '<div class="map-weather-icon" aria-hidden="true" hidden><i></i><i></i><i></i><i></i></div>' +
    '<div class="map-weather-copy"><strong></strong><div role="status">正在看天气……</div></div>'
  card.querySelector('.map-weather-copy > strong').textContent = region.name
  if (touch) {
    const action = document.createElement('button')
    action.type = 'button'
    action.textContent = region.city ? '筛选该市' : '进入省图'
    action.addEventListener('click', () => {
      close()
      region.anchor.click()
    })
    card.append(action)
  }
  const entry = active = {
    card, region, touch, area: region.anchor.closest('.origin-map-frame'),
    icon: card.querySelector('.map-weather-icon'), detail: card.querySelector('[role="status"]'),
  }
  entry.area.classList.add('map-weather-active')
  document.body.append(card)
  position(entry)
  observer.observe(document.body, { childList: true, subtree: true })
  loadLocations().then(all => {
    if (active !== entry) return
    const province = all[region.province]
    const coords = (region.city && province?.cities[region.name]) || province?.center
    if (!coords) return renderWeather(entry, null)
    const show = () => loadWeather(coords).then(result => renderWeather(entry, result))
    if (touch || cache.get(coords.join(','))?.until > Date.now()) show()
    else entry.timer = setTimeout(show, 180)
  }).catch(() => renderWeather(entry, null))
}

// 天气挂在地图现有点击目标上，地图组件继续负责路由筛选。
document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || event.buttons) return
  const region = regionAt(event.target)
  if (region) open(region, false)
  else if (active && !active.touch) close()
})
document.documentElement.addEventListener('pointerleave', () => { if (active && !active.touch) close() })
document.addEventListener('pointerdown', event => {
  touchTarget = event.pointerType === 'touch'
    ? regionAt(document.elementFromPoint(event.clientX, event.clientY)) : null
}, true)
document.addEventListener('pointercancel', () => { touchTarget = null }, true)
document.addEventListener('click', event => {
  const target = touchTarget
  touchTarget = null
  if ((event.pointerType === 'touch' || (target && event.detail !== 0)) && (target || regionAt(event.target))) {
    event.preventDefault()
    event.stopPropagation()
    open(target || regionAt(event.target), true)
  } else if (!active?.card.contains(event.target)) close()
}, true)
window.addEventListener('resize', close)
window.addEventListener('scroll', () => { if (active) position(active) }, { passive: true })
