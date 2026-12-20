import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { toonSun } from '../../src/shadows.js'
import { paint } from '../../src/mesh.js'
import { collection } from '../../src/collection/pack.js'
import { labels } from '../../src/collection/catalog.js'

const $ = (s) => document.querySelector(s)
const canvas = $('canvas')
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.01, 70)
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.dampingFactor = 0.12
controls.maxPolarAngle = Math.PI * 0.495
controls.minZoom = 0.55
controls.maxZoom = 4
controls.autoRotateSpeed = 1.3
controls.zoomToCursor = true
controls.touches.TWO = T.TOUCH.DOLLY_PAN
const scene = new T.Scene()
const display = new T.Group()
scene.add(toonSun(), display)
const { models, animate } = collection()
const categories = {
  'В парке': 'cat pots bushes trees palm lamp picnic',
  Угощения: 'milkshake dango waffles espresso iced chocolate gummy croissant chips pizza caesar fruits',
  Дом: 'table kitchen fridge bar microwave toaster kettle blender dishes timer gadgets lamps',
  Улица: 'signs trafficlight cone tires boxes bricks concrete trashcan dumpster trashbag litter',
}
const keys = Object.values(categories).join(' ').split(' ')
if (
  keys.length !== Object.keys(models).length ||
  new Set(keys).size !== keys.length ||
  keys.some((id) => !models[id] || !labels[id])
)
  throw Error('Collection and gallery keys must match')
const colors = ['#ffe4bf', '#d5efcf', '#fddcde', '#d4eaff', '#f4e1ff']
const themes = [
  ['#ffca96', '#fff5de'],
  ['#99d8ec', '#f5ffe8'],
  ['#b6deb2', '#fffbcd'],
  ['#c8b5ff', '#fff0f5'],
  ['#ffb4cb', '#fff9e6'],
]
const details = {
  espresso: 'Маленький стакан кофе с большой полосатой трубочкой.',
  iced: 'Молоко, лёд и тёмный кофе под прозрачной крышкой.',
  chocolate: 'Плитка в сиреневой обёртке. Пару долек уже отломили.',
  croissant: 'Золотистый круассан с хрустящими краями.',
  gummy: 'Мармеладный медвежонок. Поверните его, чтобы поймать блик.',
  chips: 'Две пачки на компанию. Одну уже открыли.',
  pizza: 'Последний кусочек в открытой коробке.',
  caesar: 'Зелёные листья и помидоры в глубокой белой миске.',
  fruits: 'Яркая фруктовая горка на барной стойке.',
  table: 'За этим столом в парке подают пиццу и салат.',
  bar: 'Светлая столешница, деревянная отделка и два высоких стула.',
  microwave: 'Тёплый свет за стеклом и крошечная панель управления.',
  toaster: 'Два ломтика хлеба к завтраку в парке.',
  kettle: 'Чайник с тёмной ручкой и окошком для воды.',
  blender: 'Загляните в кувшин сверху. На дне крутятся лезвия.',
  dishes: 'Тарелки, чашки и пиалы для маленького кафе.',
  timer: 'Стрелка на мятном циферблате движется по делениям.',
  lamps: 'От крошечного ночника до торшера на изогнутой ножке.',
  bushes: 'Ягоды и цветы прячутся в листве, которая качается на ветру.',
  signs: 'Три дорожных знака у прогулочной дорожки.',
  cone: 'Полосатый конус отмечает ремонт дорожки у светофора.',
  tires: 'Стопка покрышек с рельефным протектором.',
  boxes: 'Посылки у кафе. На коробках остались полоски скотча.',
  bricks: 'Кирпичи для ремонта дорожки у парка.',
  concrete: 'Плита со сколами и небольшими лужицами.',
  trashcan: 'Металлический бак с ребристыми стенками и крышкой.',
  dumpster: 'Зелёный контейнер на колёсах. Одна крышка приоткрыта.',
  trashbag: 'Тёмный мешок с тугим узлом и складками по бокам.',
  litter: 'Банки и скомканная бумага возле контейнера за кафе.',
  cat: 'Рыжий житель парка. Моргает, шевелит ушами и машет хвостом.',
  milkshake: 'Взбитые сливки, шоколадная крошка и две вафельные трубочки.',
  dango: 'Три рисовых шарика с кошачьими ушками на одной шпажке.',
  waffles: 'Хрустящие квадратики с карамелью, ягодами и кусочком масла.',
  trafficlight: 'Изогнутые козырьки и зелёный сигнал с мягким свечением.',
  kitchen: 'Кухня с варочной панелью, мойкой и посудомойкой.',
  palm: 'Широкие резные листья и три кокоса под кроной.',
  gadgets: 'Два ноутбука, смартфон и пара больших наушников.',
  trees: 'Лиственное дерево и ель. Ветви покачиваются в такт ветру.',
  lamp: 'Тёплый свет под фигурной металлической крышей.',
  picnic: 'Деревянный стол с двумя скамейками и резными краями досок.',
  fridge: 'Загляните поближе, чтобы рассмотреть магниты на дверце.',
  pots: 'Крошечный сад с цветущим кактусом и мясистыми листьями.',
}
const category = (id) => Object.keys(categories).find((c) => categories[c].split(' ').includes(id))
const plinth = new T.Group()
scene.add(plinth)
for (const [r, y, h, col] of [
  [1, -0.047, 0.09, 0xfff8ea],
  [0.975, -0.111, 0.045, 0xf2b46d],
  [0.94, -0.155, 0.052, 0xfff3d8],
]) {
  const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 96), paint({ color: col, rim: 0.04, gloss: 0 }))
  m.position.y = y
  plinth.add(m)
}
animate(0, camera, true)
const fit = new Map()
for (const [key, obj] of Object.entries(models)) {
  obj.updateMatrixWorld(true)
  const bounds = new T.Box3()
  let triangles = 0
  obj.traverse((o) => {
    if (!o.isMesh || o.name === 'contact') return
    const g = o.geometry
    const pos = g.attributes.position
    triangles += (g.index?.count || pos.count) / 3
    const point = new T.Vector3()
    for (let i = 0; i < pos.count; i++)
      bounds.expandByPoint(point.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld))
  })
  const size = bounds.getSize(new T.Vector3())
  const center = bounds.getCenter(new T.Vector3())
  const width = Math.max(size.x, size.z)
  const height = bounds.max.y
  const scale = 2 / Math.max(height, width)
  const radius = Math.max(0.78, width * scale * 0.68)
  fit.set(key, { center, scale, height: height * scale, radius, triangles: Math.round(triangles) })
}
let selected,
  idx = 0,
  base = 3,
  time = 0,
  theme = 0
const pad = (n) => String(n).padStart(2, '0')
const now = () => performance.now()
let last = now()
function projection(w, h) {
  const a = w / h
  const half = Math.max(base * 0.5, (plinth.visible ? plinth.scale.x * 1.13 : 1.24) / a)
  Object.assign(camera, { left: -half * a, right: half * a, top: half, bottom: -half })
  camera.updateProjectionMatrix()
}
function setup(id, thumb = false) {
  selected = id
  const obj = models[id]
  const { center, scale, height, radius } = fit.get(id)
  display.clear()
  display.add(obj)
  display.scale.setScalar(scale)
  display.position.set(-center.x * scale, -height * 0.5, -center.z * scale)
  plinth.scale.set(radius, 1, radius)
  plinth.position.y = -height * 0.5 - 0.006
  plinth.visible = !thumb
  const elevation = height < 0.85 ? 0.61 : height < 1.53 ? 0.44 : id === 'cat' ? 0.22 : 0.21
  const side =
    id === 'cat'
      ? -0.08
      : ['croissant', 'microwave', 'blender', 'fridge', 'kettle', 'kitchen', 'gadgets'].includes(id)
        ? 0.1
        : 0.34
  const bias = thumb ? 0 : -0.08 - radius * Math.sin(elevation) * 0.35
  controls.target.set(0, bias, 0)
  camera.position.setFromSphericalCoords(10, Math.PI / 2 - elevation, side).add(controls.target)
  camera.zoom = 1
  controls.update()
  base = thumb
    ? 2.57
    : Math.max(2.32, height * Math.cos(elevation) + radius * Math.sin(elevation) * 1.48 + 0.91)
  projection(thumb ? 186 : canvas.clientWidth, thumb ? 168 : canvas.clientHeight)
}
function paintScene() {
  controls.update()
  animate(time, camera, true)
  renderer.render(scene, camera)
}
if (!thumbs) {
  // Build-time only. Use the same camera, geometry and lighting for the cards.
  renderer.setSize(186, 168, false)
  window.previewCards = () => {
    const result = {}
    for (const id of keys) {
      setup(id, true)
      paintScene()
      result[id] = canvas.toDataURL('image/webp', 0.91)
    }
    return result
  }
} else {
  const dialog = $('dialog'),
    strip = $('#strip'),
    grid = $('#grid')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let motion = !reduced
  function select(id) {
    if (dialog.open) dialog.close()
    idx = keys.indexOf(id)
    setup(id)
    const name = labels[id]
    $('h1').textContent = name
    $('h1').style.fontSize = name.length > 8 ? 'clamp(24px,min(4vw,6vh),78px)' : ''
    $('#tag').textContent = category(id)
    $('#counter').textContent = pad(idx + 1) + ' / ' + keys.length
    $('p').textContent = details[id]
    $('#counter').title = 'Треугольники · ' + fit.get(id).triangles.toLocaleString('ru')
    document
      .querySelectorAll('.tile')
      .forEach((b) => b.classList.toggle('current', b.dataset.key === id))
    strip.children[idx].scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: reduced ? 'instant' : 'smooth',
    })
    if (!reduced)
      for (const el of [canvas, $('article')])
        el.animate(
          [
            { opacity: 0.2, translate: '0 12px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 300, easing: 'ease-out' },
        )
  }
  function card(id) {
    const b = document.createElement('button')
    b.className = 'tile'
    b.dataset.key = id
    b.style.setProperty('--card', colors[keys.indexOf(id) % colors.length])
    const image = new Image()
    image.alt = ''
    image.src = thumbs[id]
    const span = document.createElement('span')
    span.textContent = labels[id]
    b.append(image, span)
    b.onclick = () => select(id)
    return b
  }
  for (const id of keys) {
    strip.append(card(id))
    grid.append(card(id))
  }
  for (const cat of ['Все', ...Object.keys(categories)]) {
    const b = document.createElement('button')
    b.textContent = cat
    b.setAttribute('aria-pressed', String(cat === 'Все'))
    b.onclick = () => {
      for (const other of $('#filters').children) other.setAttribute('aria-pressed', String(other === b))
      for (const tile of grid.children)
        tile.style.display = cat === 'Все' || category(tile.dataset.key) === cat ? '' : 'none'
      dialog.scrollTop = 0
    }
    $('#filters').append(b)
  }
  $('#browse').onclick = () => dialog.showModal()
  $('#close').onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  $('#prev').onclick = () => select(keys[(idx + keys.length - 1) % keys.length])
  $('#next').onclick = () => select(keys[(idx + 1) % keys.length])
  window.addEventListener('keydown', (e) => {
    if (dialog.open) return
    if (e.key === 'ArrowRight') $('#next').click()
    if (e.key === 'ArrowLeft') $('#prev').click()
  })
  strip.onwheel = (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault()
      strip.scrollLeft += e.deltaY
    }
  }
  $('#reset').onclick = () => setup(selected)
  $('#spin').onclick = (e) => {
    controls.autoRotate = !controls.autoRotate
    e.currentTarget.setAttribute('aria-pressed', String(controls.autoRotate))
  }
  $('#theme').onclick = () => {
    theme = (theme + 1) % themes.length
    document.body.style.setProperty('--sky', themes[theme][0])
    document.body.style.setProperty('--glow', themes[theme][1])
  }
  function setPlay() {
    $('#play').setAttribute('aria-pressed', String(motion))
    $('#play path').setAttribute('d', motion ? 'M9 6v12m6-12v12' : 'M8 5l10 7-10 7Z')
  }
  $('#play').onclick = () => {
    motion = !motion
    setPlay()
  }
  setPlay()
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    renderer.setSize(w, h, false)
    projection(w, h)
  }
  select(keys[0])
  new ResizeObserver(resize).observe(canvas)
  resize()
  function tick(ts) {
    requestAnimationFrame(tick)
    if (document.hidden) return
    if (motion) time += Math.min(0.06, (ts - last) / 1000)
    last = ts
    paintScene()
  }
  requestAnimationFrame(tick)
}
