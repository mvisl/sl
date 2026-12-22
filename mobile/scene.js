import * as T from 'three'
const exportMode=location.hash==="#render"
const N=exportMode?2560:512,renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(N,N)
const out=document.querySelector("#glass").appendChild(document.createElement('canvas')),ctx=out.getContext('2d')
out.width=out.height=N
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,30)
cam.position.z=4.15
const plate=new T.Group()
scene.add(plate)
const vs=`varying vec3 P; varying vec3 V; varying vec3 B;
void main(){P=position; V=(modelViewMatrix*vec4(position,1.)).xyz; B=normalMatrix*normal;gl_Position=projectionMatrix*vec4(V,1.);}`
const fs=`varying vec3 P; varying vec3 V; varying vec3 B;
uniform float time;
float g(float x,float w){return exp(-x*x/(w*w));}
float sd(vec2 p,vec2 size,float r){vec2 q=abs(p)-size+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 fire(float f){return vec3(f,f*.34+max(f-1.,0.)*.42,f*.065+max(f-1.5,0.)*.8);}
void main(){
 vec2 p=P.xy;float x=p.x,y=p.y;
 float d=-sd(p,vec2(1.,1.08),.205);
 vec3 n=normalize(B),r=reflect(normalize(V),n);
 float shine=r.y*.78-r.x*.54;
 float a=g(x+.82,.49)*g(y-.96,.44), b=g(x-.93,.19)*g(y+.78,.33);
 float hot=a*1.29+b*1.02+g(y+.99,.16)*(.26+.66*g(x+.48,.31))+g(x-.98,.15)*g(y-.48,.35);
 float light=g(shine-.51,.13)+.65*g(shine+.48,.19)+g(shine-.98,.04);
 vec3 c=vec3(.047,.046,.057)+vec3(.14,.14,.16)*g(x-y-.18,.61)*smoothstep(-.05,-.04+0.1,y-x+.24)*.54;
 c+=fire(.083*g(y+.06,.58)+.04*hot);
 if(d<.02||abs(n.z)<.01){
 c=vec3(.021,.019,.028)+vec3(.25)*light+fire(hot*(.20+.76*light+.57*g(P.z,.035)));
 c+=vec3(.44)*g(abs(P.z)-.085,.005);
 }else{
 c+=vec3(.28)*g(d-.027,.005)+fire(hot*(.91*g(d-.025,.015)+.22*g(d,.06)));
 if(P.z>0.){
 // One sequence of opens and closes in the local coordinates of the glass.
 // The last low reaches the stop, then the ring replaces the tip of the wick.
 const float price[10]=float[10](.155,.349,.535,.437,.274,.344,.083,.157,-.018,-.266);
 const float high[9]=float[9](.411,.618,.59,.519,.41,.442,.225,.212,.044);
 const float low[9]=float[9](.064,.307,.352,.153,.227,.018,-.036,-.106,-.415);
 const float onset[9]=float[9](.91,1.01,1.12,1.20,1.31,1.39,1.52,1.61,1.72);
 float intro=1.-smoothstep(.0,.23,time);float hit=max(intro,smoothstep(1.91,2.055,time));
 for(int i=0;i<9;i++){
  float j=float(i),o=price[i],end=price[i+1];
  float age=((time<.25?2.2:time)-onset[i])/(i==8?.19:.135);
  float k=smoothstep(.0,.92,age);
  float closeY=mix(o,end,k);
  float top=mix(o,high[i],smoothstep(.0,.74,age));
  float bottom=mix(o,low[i],smoothstep(.16,1.,age));
  float X=x-(-.805+.19*j);
  float yc=.5*(o+closeY);
  float h=max(.004,.5*abs(closeY-o));
  float body=sd(vec2(X,y-yc),vec2(.051,h),.004);
  float wick=sd(vec2(X,y-.5*(top+bottom)),vec2(.0065,max(.002,.5*(top-bottom))),.002);
  float edge=max(.002,.60*fwidth(body));
  float alpha=smoothstep(.0,.20,age)*(time<.25?intro:1.);
  float w=(1.-smoothstep(-.004,.004,wick))*alpha;
  if(i==8)w*=1.-hit*(1.-smoothstep(.073,.08,length(p-vec2(.715,-.415))));
  bool up=end>o;
  vec3 copper=up?vec3(.99,.645,.315):vec3(.96,.364,.069);
  float fade=.74+.26*smoothstep(0.,7.,j);
  c=mix(c,copper*fade*.94,w);
  float rim=1.-smoothstep(.009,.019,-body);
  float glossy=.80+.17*clamp(.5+(y-yc)/max(.01,2.*h),0.,1.)+.13*g(X+.039,.011);
  vec3 paint=up?mix(vec3(.22,.128,.081),copper,rim):copper*glossy+vec3(.035,.055,.014)*rim;
  c=mix(c,paint*fade,alpha*(1.-smoothstep(-edge,edge,body)));
 }
 float l=abs(y+.415);
 float dotD=length(p-vec2(.715,-.415));
 float bar=max(l,abs(mod(x+.08,.208)-.104)-.066);
 float stop=min(max(bar,.08-dotD),abs(dotD-.078));
 c+=fire(hit*(.12*g(l,.11)+.31*g(stop,.037)+1.67*g(stop,.009)+.23*g(dotD,.16)));
 }
 }
 float sweep=dot(r,normalize(vec3(.88,.27,.39)));
 float move=1.-smoothstep(.74,1.02,time);
 float strip=g(sweep-.21,.066);
 c+=move*(vec3(.32,.32,.36)*strip+vec3(.11,.105,.10)*g(sweep-.34,.18)+fire(.21*g(sweep+.62,.08)));
 c+=move*g(d,.048)*fire(1.85*g(sweep-.27,.14)+1.4*g(sweep+.61,.21));
 gl_FragColor=vec4(c,1.);
}`
const s=new T.Shape()
for(let i=0;i<4;i++){let u=i*Math.PI/2;s.absarc(Math.cos(u+Math.PI/4)*.795*Math.SQRT2,Math.sin(u+Math.PI/4)*.875*Math.SQRT2,.205,u,u+Math.PI/2,false)}
s.closePath()
const geo=new T.ExtrudeGeometry(s,{depth:.135,bevelThickness:.04,bevelSize:.04,bevelSegments:36,curveSegments:80})
geo.translate(0,0,-.0675)
const mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{time:{value:0}}})
plate.add(new T.Mesh(geo,mat))
const glow=document.createElement('canvas');glow.width=glow.height=N
let gc=glow.getContext('2d')
window.draw=(t,angle=0,chartTime=t)=>{
 let u=Math.min(t/1.02,1)
 plate.rotation.set(-.42,-.61+angle,0.006,'ZYX')
 plate.position.y=.54;plate.scale.set(1,.99,1).multiplyScalar(1-.16*Math.sin(Math.PI*u)**2);cam.setViewOffset(N,N,0,-81*N/640,N,N)
 mat.uniforms.time.value=chartTime
 renderer.render(scene,cam)
 const el=renderer.domElement
 gc.clearRect(0,0,N,N);gc.filter='brightness(0.84) contrast(175%)';gc.drawImage(el,0,0)
 ctx.fillStyle='#111';ctx.fillRect(0,0,N,N)
 function bloom(radius,alpha){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=alpha;ctx.filter='blur('+radius*(N/640)+'px)';ctx.drawImage(glow,0,0);ctx.restore()}
 bloom(42,1)
 // Project the lower bevel each frame, including the thickness visible edge-on.
 const rim=x=>{
  const v=new T.Vector3(x,-1.12,0).applyMatrix4(plate.matrixWorld).project(cam)
  return {x:320*(1+v.x),y:320*(1-v.y)+9}
 }
 const left=rim(-.795),right=rim(.795)
 const dx=right.x-left.x,dy=right.y-left.y
 const width=Math.hypot(dx,dy)
 const facing=Math.min(1,Math.abs(dx)/290)
 const tilt=Math.atan2(dy,dx)
 const midX=(left.x+right.x)/2,midY=(left.y+right.y)/2
 const strength=.55+.45*facing
 // Mirror the rendered highlights about the moving contact line.
 ctx.save()
 ctx.scale(N/640,N/640)
 ctx.translate(midX,midY)
 ctx.rotate(tilt)
 ctx.beginPath()
 ctx.rect(-400,dx>=0?0:-300,800,300)
 ctx.clip()
 ctx.scale(1,-.72)
 ctx.rotate(-tilt)
 ctx.filter='blur('+14*N/640+'px)'
 ctx.globalCompositeOperation='lighter'
 ctx.globalAlpha=.27*facing
 ctx.drawImage(glow,-midX,-midY,640,640)
 ctx.restore()
 function flare(x,y,w,h,intensity,rotation=0){
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.scale(N/640,N/640);ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(w,h)
 const ramp=ctx.createRadialGradient(0,0,0,0,0,1)
 ramp.addColorStop(0,'#ff9b26');ramp.addColorStop(.25,'#ff610099');ramp.addColorStop(1,'#fc510000')
 ctx.fillStyle=ramp;ctx.globalAlpha=intensity;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 flare(midX,midY,width*.62+20,11,.38*strength,tilt)
 for(const point of [left,right]){
  flare(point.x,point.y,28+30*facing,8,.51*strength,tilt)
  flare(point.x,point.y+16,26,48,.32*strength)
 }
 ctx.drawImage(el,0,0);bloom(18,.28);bloom(5,.19)
 for(let [x,y] of [[-.83,1.045],[1.028,-.925]]){
 let v=new T.Vector3(x,y,.12).applyMatrix4(plate.matrixWorld).project(cam)
 let X=320*(1+v.x),Y=320*(1-v.y)
 flare(X,Y,108,94,.37*strength);flare(X,Y,26,15,.49*strength)
 }

}
const button=document.querySelector('#glass')
const turn=2*Math.PI
let id,drag,angle=0
function settle(speed=0,replay=false){
 cancelAnimationFrame(id)
 const start=performance.now(),base=angle
 const duration=replay?1200:610+460*Math.min(1,Math.abs(speed)/.035)
 const drift=speed*duration/3
 const target=Math.round((base+drift)/turn)*turn+(replay?turn:0)
 function frame(now){
  const elapsed=Math.max(0,now-start)
  const u=Math.min(1,elapsed/duration)
  const eased=u*u*(3-2*u)
  angle=base+drift*(1-(1-u)**3)+(target-base-drift)*eased
  if(u===1)angle=0
  const chartTime=u<1 ? .9 : .9+(elapsed-duration)/1000
  draw(replay?1.02*u:2.2,angle,Math.min(2.2,chartTime))
  if(chartTime<2.2)id=requestAnimationFrame(frame)
 }
 id=requestAnimationFrame(frame)
}
button.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 cancelAnimationFrame(id)
 button.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,time:e.timeStamp,v:0,moved:false}
}
button.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 const box=button.getBoundingClientRect()
 if(!(e.buttons&1))return finish(e,'coast')
 const outside=e.clientX<box.left||e.clientX>=box.right||e.clientY<box.top||e.clientY>=box.bottom
 const dx=Math.max(box.left,Math.min(box.right,e.clientX))-drag.x
 if(outside&&Math.abs(dx)<4)return finish(e,'coast')
 if(!drag.moved&&Math.abs(dx)<4)return
 const delta=dx*turn*.82/box.width
 const dt=Math.max(8,e.timeStamp-drag.time)
 // Smooth sudden flicks independently of pointer event frequency.
 drag.v+=(delta/dt-drag.v)*(1-Math.exp(-dt/48))
 drag.x=e.clientX;drag.time=e.timeStamp;drag.moved=true
 angle+=delta
 if(outside)return finish(e,'coast')
 cancelAnimationFrame(id)
 id=requestAnimationFrame(()=>draw(2.2,angle,.9))
}
function finish(e,release){
 if(!drag||e.pointerId!==drag.id)return
 const {id:pointerId,moved,v,time}=drag
 drag=null
 if(button.hasPointerCapture(pointerId))button.releasePointerCapture(pointerId)
 if(!moved&&release==='tap')settle(0,true)
 else {
  const speed=release?v*Math.max(0,1-Math.max(0,e.timeStamp-time-32)/95):0
  settle(speed)
 }
}
button.onpointerup=e=>finish(e,'tap')
button.onpointerleave=e=>finish(e,'coast')
button.onpointercancel=button.onlostpointercapture=e=>finish(e,false)
function reset(){if(drag)finish({pointerId:drag.id},false)}
window.addEventListener('blur',reset)
document.addEventListener('visibilitychange',reset)
button.onclick=e=>{if(!e.detail)settle(0,true)}
draw(2.2,0)
