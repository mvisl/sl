// Register while the block is offscreen. One decision per DOM node.
const instances = new WeakMap()
const pending = new Map()
async function loadClip(url) {
  let cache
  try {
    cache = await caches.open('one-shot-v1')
    const hit = await cache.match(url)
    if (hit) return hit.blob()
  } catch {} // Storage may be unavailable.
  const response = await fetch(url, {priority:'low'})
  if (!response.ok || response.status !== 200) throw Error('Media unavailable')
  const blob = await response.blob()
  if (cache && !/no-store/i.test(response.headers.get('cache-control') || '')) {
    cache.put(url, new Response(blob)).catch(()=>{})
  }
  return blob
}

export function playOnce(block, src) {
  if (instances.has(block)) return instances.get(block)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const network = navigator.connection
  const skip = () => motion.matches || network?.saveData
  const video = document.createElement('video')
  video.muted = video.playsInline = true
  video.preload = 'auto'
  video.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none'
  video.setAttribute('aria-hidden','true')
  let objectURL, observer, readyAt = Infinity, decided = false, stopped = false
  function stop(reason='disposed') {
    if (stopped) return
    stopped = true
    observer?.disconnect()
    motion.removeEventListener('change', preference)
    network?.removeEventListener('change', preference)
    video.pause()
    video.remove()
    video.removeAttribute('src')
    video.load()
    if (objectURL) URL.revokeObjectURL(objectURL)
    block.dataset.phase = reason
  }
  const preference = () => { if (skip()) stop('static') }
  instances.set(block,stop)
  if (skip() || !window.IntersectionObserver) {
    stop('static')
    return stop
  }
  block.dataset.phase = 'loading'
  block.append(video)
  video.onended = () => stop('ended')
  video.onerror = () => stop('error')
  video.oncanplay = () => { if (!decided && !stopped) {
    readyAt = Math.min(readyAt, performance.now())
    block.dataset.phase='ready'
  } }
  video.onplaying = () => {
    if (stopped) return
    video.style.opacity='1'
    block.dataset.phase='playing'
  }
  motion.addEventListener('change', preference)
  network?.addEventListener('change', preference)
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (stopped) break
      if (!entry.isIntersecting) {
        if (decided) stop('left')
        continue
      }
      if (decided) continue
      decided = true
      if (skip() || readyAt > entry.time || video.readyState < 3 || block.dataset.phase !== 'ready') {
        stop('static')
        break
      }
      video.play().catch(()=>stop('blocked'))
    }
  })
  observer.observe(block)
  const url = new URL(src,document.baseURI).href
  if (!pending.has(url)) pending.set(url,loadClip(url).finally(()=>pending.delete(url)))
  pending.get(url).then(blob=>{
    if (!stopped) video.src = objectURL = URL.createObjectURL(blob)
  }).catch(()=>stop('error'))
  return stop
}
