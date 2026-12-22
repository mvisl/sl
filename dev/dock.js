export function installDock(){
 const $=s=>document.querySelector(s)
 const source=$('#source'),copy=$('#copy'),pre=$('pre')
 const actions=document.createElement('div')
 actions.className='actions'
 pre.after(actions)
 actions.append(copy)
 actions.insertAdjacentHTML('beforeend','<button id="expand">Весь код ↗</button>')
 $('#format').after(Object.assign(document.createElement('small'),{id:'lines'}))
 const dialog=document.createElement('dialog')
 dialog.innerHTML='<div class="bar"><strong>Полный код</strong><button>Закрыть ✕</button></div><pre></pre><button>Копировать</button>'
 document.body.append(dialog)
 $('#expand').onclick=()=>{
  dialog.querySelector('pre').textContent=pre.textContent
  dialog.showModal()
 }
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.lastChild.onclick=async()=>{
  await copy.onclick()
  dialog.lastChild.textContent=copy.textContent
  setTimeout(()=>dialog.lastChild.textContent='Копировать',1600)
 }
 for(const [panel,sign] of [[$('#options'),1],[source,-1]]){
  const grip=document.createElement('div')
  grip.className='split'
  grip.title='Изменить ширину панели'
  grip.tabIndex=0
  grip.setAttribute('role','separator')
  grip.setAttribute('aria-orientation','vertical')
  grip.setAttribute('aria-label',sign===1?'Левая панель':'Правая панель')
  if(sign===1)panel.after(grip)
  else panel.before(grip)
  function change(width){
   const other=sign===1?source:$('#options')
   const limit=$('#workspace').clientWidth-other.offsetWidth-350
   panel.style.setProperty('--panel',Math.min(limit,Math.max(255,width))+'px')
  }
  grip.onpointerdown=e=>{
   if(e.button!==0)return
   grip.setPointerCapture(e.pointerId)
   document.body.classList.add('dragging')
   const x=e.clientX,w=panel.offsetWidth
   grip.onpointermove=move=>change(w+sign*(move.clientX-x))
  }
  grip.onlostpointercapture=()=>{
   grip.onpointermove=null
   document.body.classList.remove('dragging')
  }
  grip.ondblclick=()=>panel.style.removeProperty('--panel')
  grip.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key))change(panel.offsetWidth+sign*(e.key==='ArrowRight'?16:-16))
  }
 }
}
