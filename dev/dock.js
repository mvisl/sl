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
 constructorPanels($('#workspace'),'constructor.stop-loss.panels.v1')
}
