import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=selector=>document.querySelector(selector)
const projects=[
 ['Flight booking','flight','source-eight-tau','Lift the roof off a jet, choose a seat and look around the cabin before getting a boarding pass.'],
 ['Cinema booking','movie','3d-movie-booking','Pick two seats and compare the view from each one. Add popcorn and take a QR ticket through checkout.'],
 ['Bus booking','bus','3d-bus-booking','Find a route, step inside a coach and try an upper or lower berth. Reopen a ticket to manage the trip.']
]
const tabs=[...document.querySelectorAll('.tabs button')]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches, current=0
function choose(index){
 current=(index+projects.length)%projects.length
 const [name,id,url,copy]=projects[current]
 $('#num').textContent='0'+(current+1)+' / 03 · '+[7,4,4][current]+' commits'
 $('#title').textContent=name
 $('#desc').textContent=copy
 $('#live').href=$('#demo').href='https://'+url+'.vercel.app/'
 $('#code').href='https://github.com/adarsh09856/3d-'+id+'-booking'
 $('#shot').src='assets/'+id+'.jpg'
 $('#shot').alt=name+' experience'
 tabs.forEach((t,i)=>t.setAttribute('aria-pressed',i===current))
 if(!paused)$('#shot').animate([{opacity:.55,transform:'scale(1.035)'},{opacity:1,transform:'none'}],{duration:430,easing:'ease-out'})
}
$('#prev').onclick=()=>choose(current-1)
$('#next').onclick=()=>choose(current+1)
tabs.forEach((t,i)=>t.onclick=()=>choose(i))
$('#work').onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();choose(current+(e.key==='ArrowRight'?1:-1));tabs[current].focus({preventScroll:true})
 }
}
let touch
const area=$('#imageArea')
area.ontouchstart=e=>{touch=e.touches[0].clientX}
area.ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-touch
 if(Math.abs(dx)>50){e.preventDefault();choose(current-Math.sign(dx))}
}
area.onpointermove=e=>{
 if(paused||e.pointerType!=='mouse')return
 const b=area.getBoundingClientRect()
 $('#demo').style.transform='rotateY('+((e.clientX-b.left)/b.width-.5)*9+'deg) rotateX('+(.5-(e.clientY-b.top)/b.height)*9+'deg)'
}
area.onpointerleave=()=>$('#demo').style.transform=''
const dlg=$('#preview')
$('.private-list').onclick=e=>{
 const btn=e.target.closest('.cover')
 if(!btn)return
 $('#poster').src=btn.querySelector('img').src
 $('#poster').alt=btn.dataset.title+' illustration'
 $('#preview-title').textContent=btn.dataset.title
 $('#projectAbout').textContent=btn.querySelector('.description').textContent
 $('#repoName').textContent=btn.dataset.name+' · '+btn.querySelector('em').textContent
 dlg.showModal()
}
$('.dismiss').onclick=()=>dlg.close()
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
const list=[...document.querySelectorAll('.private-list li')]
const more=document.createElement('button')
more.className='primary more'
more.textContent='Show all 52 projects ↓'
$('.private-list').after(more)
let expanded=false
more.onclick=()=>{
 expanded=!expanded
 more.textContent=expanded?'Show featured only ↑':'Show all 52 projects ↓'
 if(!expanded)$('#privateInfo').scrollIntoView()
 filter()
}
function filter(){
 const query=$('#filter').value.trim().toLowerCase()
 more.hidden=!!query
 let count=0
 for(const item of list){
  item.hidden=query?!item.textContent.toLowerCase().includes(query):(!expanded&&count>=9)
  if(!item.hidden)count++
 }
 $('#total').textContent=count+' of '+list.length
}
$('#filter').oninput=filter
filter()
const stage=$('#stage'),motion=$('#motion')
const TAU=Math.PI*2
let time=0,turn=0,vertical=0,drag,screenX=0,screenY=0,vis=true
let draw=()=>{},frame=0,last=0
function tick(ts){
 frame=0
 if(!vis||document.hidden)return
 if(!paused&&last)time+=Math.min(60,ts-last)*.001
 last=ts;draw(time)
 if(!paused)queue()
}
function queue(){if(!frame)frame=requestAnimationFrame(tick)}
function showMotion(){
 motion.title=paused?'Play animation':'Pause animation'
 motion.setAttribute('aria-label',motion.title)
 motion.querySelector('path').setAttribute('d',paused?'M7 5 18 12 7 19Z':'M8 6v12M16 6v12')
 last=0;queue()
}
motion.onclick=()=>{paused=!paused;showMotion()}
reduced.onchange=()=>{paused=reduced.matches;showMotion()}
document.onvisibilitychange=()=>{last=0;queue()}
new IntersectionObserver(([entry])=>{vis=entry.isIntersecting;last=0;queue()}).observe(stage)
showMotion()
stage.onpointerdown=e=>{drag=[e.clientX,e.clientY,turn,vertical];stage.setPointerCapture(e.pointerId)}
stage.onpointermove=e=>{
 const b=stage.getBoundingClientRect()
 if(drag){
  turn=drag[2]+(e.clientX-drag[0])*6/b.width
  vertical=THREE.MathUtils.clamp(drag[3]+(e.clientY-drag[1])/b.height,-.5,.5);queue()
 }else if(!paused&&e.pointerType==='mouse'){
  screenX=(e.clientX-b.left)/b.width-.5;screenY=(e.clientY-b.top)/b.height-.5
 }
}
stage.onlostpointercapture=()=>drag=null
stage.onpointerleave=()=>{screenX=screenY=0}
stage.ondblclick=()=>{turn=vertical=0;queue()}
stage.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return
 e.preventDefault()
 if(e.key==='Home')turn=vertical=0
 if(e.key==='ArrowLeft')turn-=.35
 if(e.key==='ArrowRight')turn+=.35
 if(e.key==='ArrowUp')vertical=Math.max(-.5,vertical-.1)
 if(e.key==='ArrowDown')vertical=Math.min(.5,vertical+.1)
 queue()
}

async function scene(){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
 const camera=new THREE.OrthographicCamera(-6,6,5,-5,.1,80)
 camera.position.z=26
 const world=new THREE.Scene()
 const texture=await new THREE.TextureLoader().loadAsync('assets/character-0b70719.webp')
 texture.colorSpace=THREE.SRGBColorSpace
 texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
 const relief=new THREE.PlaneGeometry(7.92,9.9,128,160)
 const pos=relief.attributes.position
 // Model the forehead, bridge, nose, cheekbones, jaw, and the rims of the frames.
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i)
  const bump=(cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2))
  const head=1.37*Math.sqrt(Math.max(0,1-((x+.06)/2.39)**2-((y-1.09)/3.18)**2))
  const lenses=bump(-1.01,.95,.88,.74)+bump(.95,1.05,.92,.7)
  const cheek=bump(-1.2,.24,.58,.45)+bump(1.2,.24,.58,.45)
  pos.setZ(i,head+.34*bump(-.04,.54,.33,.85)+.32*bump(-.02,.17,.53,.28)+.14*cheek+
   .28*lenses+.28*bump(-.02,-.8,1.3,1.05)+.36*bump(0,3.65,2.25,1.45)+.4*bump(0,-4,3.3,1.85))
 }
 const portrait=new THREE.Mesh(relief,new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.035}))
 portrait.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 p=vec2((vMapUv.x-.5)*2.08,(vMapUv.y-.41)*1.94);
    float mask=1.-smoothstep(.992,1.,length(p));
    diffuseColor.a*=mix(mask,1.,smoothstep(.36,.5,vMapUv.y));
  `)
 }
 portrait.position.y=-.16
 world.add(portrait)
 const chrome=new THREE.ShaderMaterial({
  uniforms:{phase:{value:0}},
  vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 n;uniform float phase;
  void main(){
   vec3 N=normalize(n);vec3 r=reflect(vec3(0.,0.,-1.),N);
   float v=r.y+.2*sin(r.x*4.+phase)+r.z*.26;
   vec3 c=mix(vec3(.03,.055,.14),vec3(.47,.66,1.),smoothstep(-.45,.46,v));
   c+=vec3(.75,.84,1.)*exp(-abs(v-.49)*9.);
   c+=vec3(.19,.39,1.)*exp(-abs(v+.6)*6.);
   c+=vec3(.85,.96,1.)*pow(max(0.,dot(r,normalize(vec3(-.8,.5,.4)))),12.);
   c+=vec3(.44,.64,1.)*pow(1.-max(0.,N.z),3.);
   gl_FragColor=vec4(c,1.);
  }`
 })
 const lime=new THREE.MeshStandardMaterial({color:0xc3ff57,roughness:.31,metalness:.18})
 world.add(new THREE.HemisphereLight(0xffffff,0x7686da,2.3))
 const key=new THREE.DirectionalLight(0xffffff,2.45)
 key.position.set(-5,6,6);world.add(key)
 const sculpture=new THREE.Group()
 for(let i=0;i<4;i++){
  const spoke=new THREE.Mesh(new RoundedBoxGeometry(.245,1.4,.25,4,.038),lime)
  spoke.rotation.z=i*Math.PI/4;sculpture.add(spoke)
 }
 world.add(sculpture)
 const knot=new THREE.Mesh(new THREE.TorusKnotGeometry(.55,.155,160,18,2,3),chrome)
 world.add(knot)
 const orbits=[]
 for(let i=0;i<2;i++){
  const plane=new THREE.Group()
  const r=5.05+i*.72
  const orbit=new THREE.Mesh(new THREE.TorusGeometry(r,.009,6,220),new THREE.MeshBasicMaterial({color:i?0x7399ff:0xd5e4ff,transparent:true,opacity:i?.46:.77}))
  plane.add(orbit)
  const ball=new THREE.Mesh(new THREE.SphereGeometry(i?.16:.115,24,16),i?chrome:new THREE.MeshBasicMaterial({color:0xc6ff60}))
  plane.add(ball);world.add(plane)
  orbits.push({plane,ball,r})
 }
 const dots=[]
 let seed=21
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let i=0;i<155;i++)dots.push((rnd()-.5)*13,(rnd()-.5)*11,-4-rnd()*4)
 const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(dots,3)),new THREE.PointsMaterial({color:0xc9d9ff,transparent:true,opacity:.65,size:1.5,sizeAttenuation:false}))
 world.add(stars)
 const shine=new THREE.Group()
 for(let i=0;i<2;i++){
  const s=new THREE.Mesh(new THREE.OctahedronGeometry(1),new THREE.MeshBasicMaterial({color:0xffffff}))
  s.scale.set(.045,.31,.05);s.rotation.z=i*Math.PI/2;shine.add(s)
 }
 world.add(shine)
 let dx=0,dy=0
 draw=t=>{
  const a=t*TAU/6
  dx+=.09*(screenX-dx);dy+=.09*(screenY-dy)
  portrait.rotation.y=.145*Math.sin(a)+dx*.25+.15*Math.sin(turn)
  portrait.rotation.x=.062*Math.cos(2*a)-dy*.095-vertical*.065
  portrait.rotation.z=.039*Math.sin(a+.5)
  portrait.position.y=-.24+.078*Math.sin(2*a)
  sculpture.position.set(-3.5+.24*Math.sin(a+turn),-1.66+.42*Math.sin(a+turn),3.2)
  sculpture.rotation.set(.27+.24*Math.cos(a),-.36+.16*Math.sin(a+turn),a/4+.18+turn)
  knot.position.set(3.76+.19*Math.sin(a+turn),2.44+.29*Math.cos(a+turn),2.2)
  knot.rotation.set(.37*Math.cos(a)+vertical,.5+turn+a,.4)
  chrome.uniforms.phase.value=a
  orbits.forEach(({plane,ball,r},i)=>{
   plane.rotation.order='ZXY';plane.position.set(0,-.21,-.15)
   plane.rotation.x=-(1.03+i*.08)+Math.sin(a+turn)*.06+vertical*.28
   plane.rotation.z=.41-i*.85+.06*Math.sin(a+turn)+.16*Math.sin(turn)+dy*.22
   const phi=(i?-a:a)+turn+(i?2.6:.43)
   ball.position.set(Math.cos(phi)*r,Math.sin(phi)*r,0)
  })
  shine.position.set(-3.16,-.07+.15*Math.sin(a),2)
  shine.scale.setScalar(.7+.28*Math.sin(2*a))
  stars.rotation.z=.075*Math.sin(a)+turn*.16
  renderer.render(world,camera)
 }
 function fit(){
  const w=stage.clientWidth,h=stage.clientHeight
  renderer.setSize(w,h,false)
  camera.right=5*w/h;camera.left=-camera.right;camera.updateProjectionMatrix()
  draw(time)
 }
 stage.insertBefore(renderer.domElement,$('#still'))
 fit();stage.classList.add('rendered')
 renderer.domElement.addEventListener('webglcontextlost',()=>stage.classList.remove('rendered'))
 renderer.domElement.addEventListener('webglcontextrestored',()=>{fit();stage.classList.add('rendered')})
 new ResizeObserver(fit).observe(stage)
 queue()
}
scene().catch(()=>{stage.classList.add('fallback');motion.hidden=true})
