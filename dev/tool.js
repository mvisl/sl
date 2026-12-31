import {installDock} from './dock.js'
const $=s=>document.querySelector(s)
const integrated=!!$('#workspace')
if(integrated){
 const template=new DOMParser().parseFromString(await (await fetch('dev/index.html')).text(),'text/html')
 $('#options').innerHTML=template.querySelector('aside').innerHTML
 $('#source').innerHTML=template.querySelector('section').innerHTML
 installDock()
 $('#device').remove()
 $('label[for=device]').remove()
 $('#media').remove()
 $('#options').insertAdjacentHTML('beforeend',`<label for="mode">Иллюстрация Stop Loss</label>
 <select id="mode"><option>Three.js</option><option>Видео один раз</option><option>Финальный кадр</option></select>
 <small id="status"></small><button id="enter" hidden>Показать экран</button>`)
}
const [screen,layout,once,scene]=await Promise.all(['../mobile/index.html','../mobile/layout.css','once.js','../mobile/scene.js'].map(async file=>{
 const path=new URL(file,import.meta.url)
 const response=await fetch(path)
 if(!response.ok)throw Error(path)
 return response.text()
}))
const frame=$('iframe'), wrap=$('#wrap'), menu=$('#format')
const names=['Экран целиком','График и настройка','Стекло Stop Loss','Видео · один раз']
const descriptions=['Потяните линию или выберите процент.','Проверяйте маркер, поле ввода и кнопки вместе.','Поверните стекло пальцем или мышью.']
let selected=0,html,files,formats,download,standalone
const base=location.href.split('#')[0]
function build(refresh=true){
 if(integrated&&refresh&&selected!==0){
  const current=selected
  selected=0
  build(true)
  selected=current
  return build(false)
 }
 const mode=integrated?$('#mode').selectedIndex:0
 if(integrated)$('#hint').textContent=mode===1?'Покажите блок сразу или дождитесь готовности видео.':mode===2?'Постер без загрузки видео и Three.js.':descriptions[selected]
 const n=Math.max(1,Math.min(50,Number($('#value').value)||30))
 const state=['',"q('footer button+button').click()","field.value='55';field.dispatchEvent(new Event('input'))"][$('#state').selectedIndex]
 let code=screen.split('<script>')[1].split('</script>')[0].replace('let saved=30','let saved='+n)+'\n'+state
 let css=screen.split('<style>')[1].split('</style>')[0]+'\n'+layout
 let body=screen.split('</style>')[1].split('<script>')[0].replace(/<link[^>]+>/,'')
 const loader='<script src="glass-loader.js"></script>'
 let scripts=loader+'<script src="fit.js"></script>'
 files=['glass-loader.js','glass-final.webp','glass.js','fit.js','top.png','foot.png','points.png','THREE-LICENSE.txt']
 if(selected===1){
  body=body.slice(body.indexOf('<article>'),body.indexOf('<div class="home"')).replace('</div><div class="controls">','<div class="controls">')
  code=code.replace("q('em').textContent=n+'%'","").replace("q('#dismiss').onclick=",'')
  css=css.replaceAll(/url\([^)]+\)/g,'none')+'\nbody{display:block;place-items:normal;min-height:0;max-width:470px;margin:auto;padding:16px 0}article{width:calc(100% - 32px);margin:auto}#plot{height:150px;position:static;transform:none;width:100%}p{margin-top:0}.controls,footer{width:100%;padding:12px 16px}output{display:block}'
  scripts='';files=[]
 }
 if(selected===2){
  body=body.match(/<button id="glass".*?<\/button>/)[0]
  css=css.slice(css.indexOf('#glass{'),css.indexOf('h1{'))+'\nbody{margin:0;background:#111;display:grid;place-items:center;height:100dvh}#glass{position:relative;top:0;background:none;padding:0;border:0;touch-action:none;cursor:grab}'
  code='';scripts=loader;files=['glass-loader.js','glass-final.webp','glass.js','THREE-LICENSE.txt']
 }
 if(mode&&selected!==1){
  files=files.filter(name=>!['glass.js','glass-loader.js','THREE-LICENSE.txt'].includes(name))
  body=body.replace('aria-label="Rotate glass chart"','disabled aria-label="Stop Loss"')
  scripts=scripts.replace(loader,'')
  css+='\n#glass{cursor:default}#glass video{object-fit:contain}'
  if(mode===1){
   files.push('glass-once.mp4')
   scripts+='<script type="module">\n'+once+'\nplayOnce(document.querySelector("#glass"),"glass-once.mp4")<\/script>'
  }
 }
 html='<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<style>\n'+css.replaceAll('}', '}\n')+'</style>\n'+body+'\n<script>'+code+'</script>'+scripts

 const dir='./mobile/'
 const abs=new URL(dir,base).href
 formats={'HTML':html}
 if(selected===3)formats['JavaScript · модуль']=once
 else {formats.CSS=css.replaceAll('}', '}\n');formats[selected===2?'JS · Three.js':'JavaScript']=selected===2?scene:code}
 if(mode===1&&selected===0)formats['JavaScript · модуль']=once
 if(mode&&selected===2){
  delete formats['JS · Three.js']
  if(mode===1)formats['JavaScript · модуль']=once
 }
 const prev=menu.value
 menu.replaceChildren(...Object.keys(formats).map(name=>new Option(name,name)))
 if(prev in formats)menu.value=prev
 const live=html.replace('<!doctype html>','<!doctype html><base href="'+abs+'">')
 if(!integrated)frame.srcdoc=live
 else if(refresh){
  const wait=mode===1
  $('#enter').hidden=!wait
  $('#enter').textContent='Показать экран'
  frame.srcdoc=wait?live.replace('<button id="glass"', '<style id="prepare">#glass{display:none}.hero:after{content:"";position:absolute;right:0;top:0;width:50%;height:100%;background:url(glass-final.webp) center/contain no-repeat}</style><button id="glass"'):live
 }

 URL.revokeObjectURL(standalone)
 standalone=URL.createObjectURL(new Blob([live],{type:'text/html'}))
 $('#open').href=standalone
 $('#assets').replaceChildren(...files.map(file=>{
  const link=document.createElement('a')
  link.href=dir+file;link.download=file.split('/').pop();link.textContent=file
  return link
 }))
 if(!files.length)$('#assets').textContent='Всё включено в HTML'
 showCode()
}
function showCode(){
 const code=formats[menu.value]
 $('pre').textContent=code
 $('pre').scrollTop=0
 if(integrated)$('#lines').textContent=code.split('\n').length+' строк'
 $('#deps').textContent=menu.value==='HTML'?['Файлы рядом с HTML. Three.js включён в glass.js.','HTML работает самостоятельно.','WebGL 2. Сохраните файлы рядом с HTML.','HTTP(S). Сохраните оба файла в папку assets рядом с HTML. Модуль включён.'][selected]:
 selected===3?'ES-модуль. Вызовите playOnce(figure, url) до появления блока. Внутри figure нужен img с финальным кадром.':
 selected===2&&menu.value!=='CSS'?'Исходник для сборки с three@0.187.0 и esbuild. Нужна кнопка #glass.':'Используйте с разметкой из HTML этого элемента.'
 if(integrated&&$('#mode').selectedIndex&&selected!==1&&menu.value==='HTML'){
  $('#deps').textContent=$('#mode').selectedIndex===1?'Постер WebP и MP4 рядом с HTML. Подключайте блок до появления на экране.':'Финальный кадр WebP рядом с HTML.'
 }
 URL.revokeObjectURL(download)
 download=URL.createObjectURL(new Blob([code],{type:'text/plain'}))
 $('#save').href=download
 $('#save').download=menu.value==='HTML'?'index.html':menu.value==='CSS'?'style.css':menu.value.includes('модуль')?'once.js':selected===2?'scene.js':'stop-loss.js'
}
function choose(i){
 if(!integrated)history.replaceState(null,"",i===3?"#video":location.pathname)
 selected=i
 for(const [j,b] of [...$('nav').children].entries())b.classList.toggle('active',i===j)
 if(!integrated)$('#media').hidden=i!==3;$('#settings').hidden=i>1
 $('#hint').textContent=descriptions[i]
 menu.value='HTML'
 build(!integrated||!frame.hasAttribute('srcdoc'))
}
names.slice(0,integrated?3:4).forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(i);$('nav').append(b)})
function resize(){
 const [w,h]=$('#device').value.split(' × ').map(Number)
 const scale=Math.min(1,($('article').clientWidth-30)/w,($('article').clientHeight-32)/h)
 frame.width=w;frame.height=h;frame.style.transform='scale('+scale+')'
 wrap.style.cssText='width:'+w*scale+'px;height:'+h*scale+'px'
}
if(!integrated)new ResizeObserver(resize).observe($('article'))
if(!integrated)$('#device').onchange=resize
$('#state').onchange=$('#value').onchange=build
menu.onchange=showCode
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(formats[menu.value]);$('#copy').textContent='Скопировано'}
 catch{window.getSelection().selectAllChildren($('pre'));$('#copy').textContent='Нажмите ⌘C'}
 setTimeout(()=>$('#copy').textContent='Копировать',1600)
}
if(!integrated)$('#reset').onclick=build

if(integrated){
 $('#mode').onchange=()=>build()
 $('#enter').onclick=()=>{
  const placeholder=frame.contentDocument.querySelector('#prepare')
  if(placeholder){
   placeholder.remove()
   frame.contentWindow.dispatchEvent(new Event('resize'))
   $('#enter').textContent='Подготовить заново'
  }else build()
 }
 frame.addEventListener('load',()=>{
  const doc=frame.contentDocument
  const sync=()=>{
   const field=doc.querySelector('input')
   if(!field||!field.value)return
   const n=Number(field.value)
   $('#value').value=Math.min(50,n)
   $('#state').selectedIndex=n>50?2:doc.querySelector('output')?.textContent.includes('set to')?1:0
   build(false)
  }
  for(const name of ['click','change','pointerup','keyup'])doc.addEventListener(name,()=>setTimeout(sync,0))
 })
 setInterval(()=>{
  const phase=frame.contentDocument?.querySelector('#glass')?.dataset.phase
  $('#status').textContent=({loading:'Видео загружается',ready:'Видео готово',playing:'Воспроизведение',ended:'Финальный кадр',static:'Статичный кадр',error:'Ошибка загрузки · постер',interactive:'Можно вращать'})[phase]||''
 },180)
}
if(!integrated)resize()
if(integrated && new URLSearchParams(location.search).has('video')) $('#mode').selectedIndex=1
choose(!integrated&&location.hash==='#video'?3:0)
