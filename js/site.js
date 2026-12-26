'use strict'

const $ = selector => document.querySelector(selector)
const $$ = selector => Array.from(document.querySelectorAll(selector))

function element(tag, cls, text) {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text !== undefined) node.textContent = text
  return node
}

// Content strings always enter the page as text. Only local, static SVG paths are markup.
const symbols = {
  ...paths,
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  'arrow-up': '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  github: '<path stroke="none" fill="currentColor" d="M12 .6A11.5 11.5 0 0 0 8.36 23c.58.1.79-.25.79-.55v-2.14c-3.21.7-3.89-1.35-3.89-1.35-.52-1.34-1.28-1.69-1.28-1.69-1.04-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.74.41-1.25.74-1.54-2.56-.29-5.25-1.28-5.25-5.7 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.47.11-3.05 0 0 .97-.31 3.17 1.18a11.13 11.13 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.43-2.7 5.4-5.27 5.69.42.36.78 1.06.78 2.14v3.14c0 .3.21.66.8.55A11.5 11.5 0 0 0 12 .6Z"/>',
}

function icon(key) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('class', 'icon')
  svg.innerHTML = symbols[key] || symbols.compass
  return svg
}

function overview() {
  document.title = site.name + ' · 项目与作者'
  $$('[data-name]').forEach(node => node.textContent = site.name)
  $('#tagline').textContent = site.tagline
  $('#intro').textContent = site.description
  $('#scope').textContent = site.scope
  site.stats.forEach(stat => {
    const item = element('div', 'stat')
    const name = element('dt')
    const value = element('dd', '', stat.value)
    const symbol = element('span', 'stat-mark')
    symbol.append(icon(stat.icon))
    name.append(symbol,element('span','stat-label',stat.label))
    value.append(element('span', 'unit', stat.unit))
    item.append(name, value)
    $('#stats').append(item)
  })
}

function features() {
  const tabs = $('#tabs')
  const panels = $('#panes')
  const choose = index => {
    Array.from(tabs.children).forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index))
      tab.tabIndex = i === index ? 0 : -1
      panels.children[i].hidden = index !== i
    })
  }
  site.features.forEach((feature, i) => {
    const tab = element('button', 'switch', feature.name)
    tab.prepend(icon(feature.icon))
    tab.id = 'tab-' + i
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-controls', 'feature-' + i)
    tab.addEventListener('click', () => choose(i))
    tab.addEventListener('keydown', e => {
      const last = tabs.children.length - 1
      const moves = {ArrowLeft: i ? i-1 : last, ArrowRight: i === last ? 0 : i+1, Home:0, End:last}
      if (!Object.hasOwn(moves, e.key)) return
      e.preventDefault()
      choose(moves[e.key])
      tabs.children[moves[e.key]].focus()
    })
    tabs.append(tab)
    const pane = element('article', 'pane')
    pane.hidden = i !== 0
    pane.id = 'feature-' + i
    pane.setAttribute('role', 'tabpanel')
    pane.setAttribute('aria-labelledby', tab.id)
    const text = element('div', 'feature-copy')
    const stamp = element('div', 'stamp')
    stamp.append(icon(feature.icon))
    const info = element('p', 'detail', feature.detail)
    info.prepend(icon('check'))
    text.append(stamp, element('h3', '', feature.title), element('p', '', feature.text), info)
    const media = element('div', feature.images.length > 1 ? 'screens phones' : 'screens')
    feature.images.forEach(item => {
      const button = element('button', 'preview')
      button.setAttribute('aria-label', '放大查看' + item.alt)
      const image = new Image()
      image.alt = item.alt
      image.loading = 'lazy'
      image.src = './assets/preview/' + item.src
      const cue = element('span', 'cue')
      cue.append(icon('expand'))
      button.append(image, cue)
      button.addEventListener('click', () => enlarge(image))
      media.append(button)
    })
    pane.append(text, media)
    panels.append(pane)
  })
  choose(0)
}

function enlarge(image) {
  const frame = $('#zoom')
  const body = $('.zoomBody')
  const picture = new Image()
  picture.src = image.src
  picture.alt = image.alt
  body.replaceChildren(picture)
  $('#caption').textContent = image.alt
  function switchSize(actual) {
    body.classList.toggle('actual', actual)
    $('#size').setAttribute('aria-label', actual ? '适应屏幕' : '查看原图')
    $('#size').replaceChildren(icon(actual ? 'minus' : 'plus'))
    body.scrollTo(0,0)
  }
  switchSize(false)
  $('#size').onclick = picture.onclick = () => switchSize(!body.classList.contains('actual'))
  $('#dismiss').onclick = () => frame.close()
  frame.onclick = e => {
    if (e.target === frame) frame.close()
  }
  frame.showModal()
}

function changelog() {
  const latest = releases[0]
  if (!latest) {
    $('#updates').hidden = true
    $$('a[href="#updates"]').forEach(node => node.hidden = true)
    return
  }
  const chip = $('#latest')
  chip.hidden = false
  chip.href = '#v' + latest.version
  chip.append(element('span', 'signal'), document.createTextNode('当前版本  v' + latest.version), icon('chevron-right'))
  const toggleAll = $('#all')
  const entries = []
  const sync = () => {
    toggleAll.textContent = entries.every(row => row.open) ? '收起全部' : '展开全部'
  }
  releases.forEach((release, i) => {
    const row = element('details', 'release')
    row.id = 'v' + release.version
    row.open = i === 0
    const summary = element('summary')
    const ver = element('div', 'ver', 'v' + release.version)
    if (!i) ver.append(element('span', 'new', '最新'))
    const time = element('time', '', release.date.replaceAll('-', '.'))
    time.dateTime = release.date
    summary.append(ver, element('strong', '', release.title), time, icon('chevron-down'))
    const list = element('ul', 'changes')
    for (const [kind, description] of release.changes) {
      const line = element('li')
      const label = element('span', 'tag', kind)
      label.dataset.kind = kind
      line.append(label,element('span', '', description))
      list.append(line)
    }
    row.append(summary, list)
    row.addEventListener('toggle', sync)
    entries.push(row)
    $('#timeline').append(row)
  })
  toggleAll.hidden = entries.length < 2
  toggleAll.onclick = () => {
    const open = entries.some(row => !row.open)
    entries.forEach(row => row.open = open)
    sync()
  }
  function showLinkedVersion() {
    const selected = entries.find(row => '#' + row.id === location.hash)
    if (selected) {
      selected.open = true
      selected.scrollIntoView({block:'start', behavior:'instant'})
    }
  }
  chip.addEventListener('click', () => { entries[0].open = true })
  window.addEventListener('hashchange',showLinkedVersion)
  showLinkedVersion()
}

function profile() {
  const author = site.author
  $('#hello').textContent = '你好，我是 ' + author.name
  $('#credit').textContent = '© ' + (releases[0]?.date.slice(0,4) || new Date().getFullYear()) + ' ' + author.name + '  ·  ' + site.name
  if (author.avatar) {
    const avatar = new Image()
    avatar.onload = () => $('#portrait').replaceChildren(avatar)
    avatar.alt = author.name
    avatar.src = author.avatar
  }
  for (const p of [...author.bio, author.contact]) {
    if (p) $('#story').append(element('p', '', p))
  }
  if (author.github) {
    $('#handle').textContent = '@' + author.github
    $$('[data-github]').forEach(a => {
      a.href = 'https://github.com/' + encodeURIComponent(author.github)
      a.setAttribute('aria-label', author.name + ' 的 GitHub 个人主页')
      a.hidden = false
    })
  }
  if (author.email) {
    $('#address').textContent = author.email
    $('#mail').href = 'mailto:' + author.email
    $('#mail').hidden = false
  }
}

function navigation() {
  const bar = $('.top')
  const menu = $('.menu')
  const links = $$('#nav a').filter(link => !link.hidden)
  const targets = links.map(a => document.getElementById(a.hash.slice(1)))
  function open(on) {
    bar.classList.toggle('open',on)
    menu.setAttribute('aria-expanded',String(on))
    menu.setAttribute('aria-label',on ? '收起导航' : '打开导航')
    menu.replaceChildren(icon(on ? 'x' : 'menu'))
  }
  menu.onclick = event => {
    event.stopPropagation()
    open(!bar.classList.contains('open'))
  }
  document.addEventListener('click',e => {
    if (bar.classList.contains('open') && !menu.contains(e.target)) open(false)
  })
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && bar.classList.contains('open')) {
      open(false)
      menu.focus()
    }
  })
  bar.addEventListener('focusout', e => {
    if (e.relatedTarget && !bar.contains(e.relatedTarget) && bar.classList.contains('open')) open(false)
  })
  let active = null, queued = false
  function track() {
    queued = false
    const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3
    let index = 0
    targets.forEach((target,i) => {
      if (target.getBoundingClientRect().top <= bar.offsetHeight + 64) index = i
    })
    if (atBottom) index = links.length - 1
    if (index === active) return
    links.forEach((a,i) => i === index ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'))
    active = index
  }
  function schedule() {
    if (!queued) requestAnimationFrame(track)
    queued = true
  }
  addEventListener('scroll', schedule, {passive:true})
  addEventListener('resize', schedule)
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body)
  track()
}

$$('[data-icon]').forEach(node => node.replaceWith(icon(node.dataset.icon)))
overview()
features()
changelog()
profile()
navigation()
