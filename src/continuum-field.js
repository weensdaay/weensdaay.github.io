// Replay Continuum's selected Live Field frames. The expensive 3D baking happens offline.
export async function mountField(canvas, initial = 'live-field') {
  const presets = new Set(['live-field','pearl','tesseract']);
  if (!presets.has(initial)) return null;
  const gl = canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,depth:false,stencil:false});
  if (!gl) return null;
  const atlas = new Image();
  atlas.src = new URL('./assets/products/continuum-'+initial+'.webp',import.meta.url).href;
  await atlas.decode();
  const vertex = 'attribute vec2 a_p; varying vec2 v_uv; void main(){v_uv=a_p;gl_Position=vec4(a_p,0.,1.);}';
  const fragment = `precision highp float;varying vec2 v_uv;uniform sampler2D u_atlas;uniform vec2 u_grid,u_atlasSize,u_pointer;uniform vec3 u_dotColor;uniform float u_first,u_second,u_blend,u_opacity,u_softness,u_pull,u_hole,u_centerDot,u_fade,u_pulse,u_centerSize,u_edgeRounding,u_edgeFade;uniform vec2 u_resolution;
vec4 frame(float index,vec2 uv){vec2 cell=vec2(mod(index,u_grid.x),floor(index/u_grid.x));vec2 halfPixel=.5*u_grid/u_atlasSize;uv=clamp(uv,halfPixel,vec2(1.)-halfPixel);vec4 texel=texture2D(u_atlas,(cell+uv)/u_grid);return vec4(min(texel.rgb,vec3(texel.a)),texel.a);}
vec4 sampleLoop(vec2 uv){return mix(frame(u_first,uv),frame(u_second,uv),u_blend);}
void main(){vec2 uv=v_uv*.5+.5,p=uv-.5;vec2 delta=u_pointer-p;float anchor=smoothstep(u_hole*.36,u_hole*.36+.13,length(p));float force=exp(-dot(delta,delta)*10.)*anchor*u_pull;uv-=delta*force;
 vec4 c=sampleLoop(uv);if(u_softness>.01){vec2 e=u_softness*u_grid/u_atlasSize*2.;c=mix(c,(sampleLoop(uv+vec2(e.x,0.))+sampleLoop(uv-vec2(e.x,0.))+sampleLoop(uv+vec2(0.,e.y))+sampleLoop(uv-vec2(0.,e.y)))*.25,u_softness*.65);}
 vec2 pixelP=p*u_resolution/min(u_resolution.x,u_resolution.y);float pixel=1./min(u_resolution.x,u_resolution.y);
 if(u_centerDot>.5){float radius=u_centerSize*.5,r=length(pixelP);c*=smoothstep(radius*1.8,radius*2.5+pixel,r);float dotAlpha=1.-smoothstep(radius-pixel,radius+pixel,r);c=mix(c,vec4(u_dotColor,1.),dotAlpha);}
 vec2 extent=u_resolution/min(u_resolution.x,u_resolution.y)-vec2(.025),q=abs(pixelP*2.)-extent+u_edgeRounding;float boundary=length(max(q,0.))+min(max(q.x,q.y),0.)-u_edgeRounding;
 c*=1.-smoothstep(-max(u_edgeFade,pixel*2.),0.,boundary);
 if(u_fade>.5){float y=1.-uv.y;c*=1.-smoothstep(.18,1.,y);c*=smoothstep(0.,.12,uv.x)*(1.-smoothstep(.88,1.,uv.x));}
 c*=u_opacity;c.rgb*=1.+.055*u_pulse;gl_FragColor=c;}`;
  const program = gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return null;
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'a_p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
  const uniform = name => gl.getUniformLocation(program,'u_'+name);
  gl.uniform2f(uniform('grid'),8,16);
  gl.uniform2f(uniform('atlasSize'),atlas.width,atlas.height);
  const values = {opacity:0.45,softness:0.2,pull:0.432,hole:0.34,centerDot:0,fade:0,pulse:0,centerSize:0.038,edgeRounding:0.32,edgeFade:0.1};
  for(const [name,value] of Object.entries(values)) gl.uniform1f(uniform(name),value);
  const first=uniform('first'),second=uniform('second'),blend=uniform('blend'),pointer=uniform('pointer'),resolution=uniform('resolution');
  let phase=0, previous=0, frame=0, x=0,y=0,tx=0,ty=0,visible=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const running=()=>visible && !document.hidden && !reduced.matches && !document.documentElement.classList.contains('motion-paused');
  function draw(now) {
    frame=0;
    const dt=previous?Math.min((now-previous)/1000,.12):0;
    previous=now;
    if(running()) phase=(phase+dt*0.55/120)%1;
    const spring=1-Math.exp(-dt*9);
    x+=(tx-x)*spring;y+=(ty-y)*spring;
    const size=Math.max(1,Math.min(512,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio))));
    if(canvas.width!==size || canvas.height!==size) canvas.width=canvas.height=size;
    gl.viewport(0,0,size,size);gl.uniform2f(resolution,size,size);
    const index=phase*128, start=Math.floor(index);
    gl.uniform1f(first,start);gl.uniform1f(second,(start+1)%128);gl.uniform1f(blend,index-start);
    gl.uniform2f(pointer,x*.55,y*.55);gl.drawArrays(gl.TRIANGLES,0,6);
    canvas.dataset.ready='true';
    if(running()) frame=requestAnimationFrame(draw);
  }
  function sync(){
    if(frame) cancelAnimationFrame(frame);
    previous=0;frame=0;
    if(visible && !document.hidden) draw(performance.now());
  }
  let drag=null;
  function turn(delta) { phase=(phase+delta+1)%1; if(!frame)sync(); }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    drag={id:event.pointerId,x:event.clientX};canvas.setPointerCapture(event.pointerId);
  });
  const endDrag=()=>{drag=null;};
  canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
  canvas.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();turn(event.key==='ArrowLeft'?-.035:.035);
  });
  canvas.addEventListener('pointermove',event=>{
    if(drag?.id===event.pointerId){
      turn((event.clientX-drag.x)/Math.max(1,canvas.clientWidth)*.7);
      drag.x=event.clientX;
    }
    const rect=canvas.getBoundingClientRect(),px=(event.clientX-rect.left)/rect.width*2-1,py=1-(event.clientY-rect.top)/rect.height*2;
    const length=Math.max(1,Math.hypot(px,py));tx=px/length;ty=py/length;
  },{passive:true});
  canvas.addEventListener('pointerleave',()=>{tx=ty=0});
  canvas.addEventListener('webglcontextlost',()=>{visible=false;sync();delete canvas.dataset.ready;});
  reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  new ResizeObserver(sync).observe(canvas);
  let generation=0;
  async function select(preset) {
    if(!presets.has(preset))return;
    const revision=++generation, texture=new Image();
    texture.src=new URL('./assets/products/continuum-'+preset+'.webp',import.meta.url).href;
    await texture.decode();
    if(generation!==revision || gl.isContextLost())return;
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
    gl.uniform2f(uniform('atlasSize'),texture.width,texture.height);
    phase=0;canvas.dataset.preset=preset;sync();
  }
  canvas.dataset.preset=initial;
  return {setVisible(value){visible=value;sync();},select};
}
