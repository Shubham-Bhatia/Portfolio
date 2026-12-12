(() => {
 const scriptBase=document.currentScript?.src || location.href;
 const scene=document.querySelector('.brain-scene'),canvas=scene?.querySelector('canvas'); if(!canvas)return;
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false}); if(!gl)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const vertex='attribute vec2 p; varying vec2 uv; void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
 const fragment=`precision highp float; varying vec2 uv; uniform sampler2D art; uniform float time; uniform vec2 pointer; uniform float energy; uniform vec3 ripple;
 void main(){vec2 q=vec2(uv.x,1.-uv.y);vec2 d=q-pointer;float influence=exp(-dot(d,d)*19.);float mask=smoothstep(.65,.15,length((q-.5)*vec2(1.,1.25)));
 vec2 flow=vec2(sin(q.y*12.+time*.37)+sin(q.x*8.-time*.23),cos(q.x*11.+time*.29)+sin(q.y*9.+time*.21))*.0025;
 flow+=d*influence*sin(time*2.2)*.11*energy;  flow+=vec2(sin(d.y*22.+time*2.),cos(d.x*22.-time*1.8))*influence*.012*energy;
 float age=time-ripple.z;float wave=sin(length(q-ripple.xy)*65.-age*5.)*exp(-age*1.8)*exp(-length(q-ripple.xy)*5.);if(age>=0.&&age<4.)flow+=normalize(q-ripple.xy+vec2(.0001))*wave*.009;
 vec2 pos=clamp(q+flow*mask,0.,1.);vec3 c=texture2D(art,pos).rgb;float glow=sin(time*.65)*.008*mask;c+=vec3(glow,glow*.6,0.); gl_FragColor=vec4(c,1.);}`;
 function shader(type,src){const x=gl.createShader(type);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x;}
 let program;try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;}catch{return;}
 gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
 const loc={};for(const k of ['time','pointer','energy','ripple'])loc[k]=gl.getUniformLocation(program,k);
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 let x=.5,y=.5,tx=.5,ty=.5,energy=0,targetEnergy=0,visible=true,ripple=[.5,.5,-100],lastTime=0;
 const stage=scene.querySelector('.brain-scene__stage');function point(e){const r=stage.getBoundingClientRect();tx=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));ty=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));}
 scene.addEventListener('pointermove',e=>{point(e);targetEnergy=1;},{passive:true});scene.addEventListener('pointerleave',()=>{tx=ty=.5;targetEnergy=0;scene.classList.remove('is-hovered');});scene.addEventListener('pointerenter',()=>scene.classList.add('is-hovered'));scene.addEventListener('click',e=>{point(e);ripple=[tx,ty,lastTime];});
 scene.querySelectorAll('button').forEach(b=>{const activate=()=>{const r=b.getBoundingClientRect(),stageRect=stage.getBoundingClientRect();tx=(r.left+r.width/2-stageRect.left)/stageRect.width;ty=(r.top+r.height/2-stageRect.top)/stageRect.height;targetEnergy=2.5;scene.classList.add('is-hovered');ripple=[tx,ty,lastTime];};b.addEventListener('pointerenter',activate);b.addEventListener('focus',activate);b.addEventListener('pointerleave',()=>{targetEnergy=1;});b.addEventListener('blur',()=>{targetEnergy=0;});});
 function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);gl.viewport(0,0,canvas.width,canvas.height);}new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;}).observe(scene);
 const image=new Image();image.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,texture);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);}catch{canvas.style.display='none';return;}resize();requestAnimationFrame(draw);};image.onerror=()=>{canvas.style.display='none';};
 if(location.protocol==='file:'){
  const embedded=document.createElement('script');
  embedded.src=new URL('nextgen-brain-texture.js',scriptBase).href;
  embedded.onload=()=>{image.src=window.ctplBrainTexture;delete window.ctplBrainTexture;embedded.remove();};
  embedded.onerror=()=>{canvas.style.display='none';};
  document.head.append(embedded);
 }else{image.src=scene.querySelector('img').src;}
 function draw(ms){lastTime=reduced?0:ms*.001;if(visible&&!document.hidden){x+=(tx-x)*.035;y+=(ty-y)*.035;energy+=(targetEnergy-energy)*.04;gl.uniform1f(loc.time,lastTime);gl.uniform2f(loc.pointer,reduced?.5:x,reduced?.5:y);gl.uniform1f(loc.energy,reduced?0:energy);gl.uniform3f(loc.ripple,...ripple);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}requestAnimationFrame(draw);}
})();
