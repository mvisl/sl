// The poster is already in the HTML. A late script must never initiate a spin.
(() => {
  const block = document.querySelector('#glass')
  if (!block) return
  let requested = false
  function enable() {
    if (requested) return
    requested = true
    const script = document.createElement('script')
    script.src = 'glass.js'
    script.async = true
    script.fetchPriority = 'low'
    script.onload = () => {
      const canvas = block.querySelector('canvas')
      if (!canvas) return
      block.querySelector('img').hidden = true
      canvas.style.visibility = 'visible'
      block.dataset.phase = 'interactive'
      block.removeEventListener('click', enable)
      canvas.addEventListener('webglcontextlost', () => {
        canvas.hidden = true
        block.querySelector('img').hidden = false
        block.dataset.phase = 'static'
      })
    }
    script.onerror = () => { requested = false }
    document.head.append(script)
  }
  block.dataset.phase = 'static'
  block.addEventListener('click', enable)
  if (!navigator.connection?.saveData && !matchMedia('(prefers-reduced-motion: reduce)').matches) enable()
})()
