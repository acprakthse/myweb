/* Two independent controls for the interactive island. The film keeps its daylight setup. */
(() => {
  const choices={
    day:['Siang','Day','M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2'],
    night:['Malam','Night','M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z'],
    clear:['Cerah','Clear','M7 17h11a4 4 0 1 0-1-7A6 6 0 1 0 6 17Z'],
    rain:['Hujan','Rain','M6 15A4 4 0 0 1 6 7a6 6 0 0 1 11 1 4 4 0 0 1 1 7M9 14l-2 5m6-4-2 6m6-7-2 5'],
    snow:['Salju','Snow','M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3M3.34 7l17.32 10M4 11l4-1-1-4m10 12-1-4 4-1M3.34 17 20.66 7M4 13l4 1-1 4M17 6l-1 4 4 1']
  };
  function controls(container,select) {
    const doc=container.ownerDocument,id=doc.documentElement.lang==='id';
    const bar=doc.createElement('div');
    bar.className='environment';bar.hidden=true;
    const state={time:'day',weather:'clear'};
    for(const [key,label,values] of [
      ['time',id?'Waktu':'Time of day',['day','night']],
      ['weather',id?'Cuaca':'Weather',['clear','rain','snow']]
    ]) {
      const group=doc.createElement('div');
      group.setAttribute('role','group');group.setAttribute('aria-label',label);
      const storageKey='energy-island.'+key;
      try {
        const saved=sessionStorage.getItem(storageKey);
        if(values.includes(saved)) state[key]=saved;
      } catch { /* Storage can be disabled. */ }
      for(const value of values) {
        const [indonesian,english,path]=choices[value];
        const button=doc.createElement('button');
        button.type='button';button.dataset.mode=value;
        button.setAttribute('aria-pressed',String(state[key]===value));
        button.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>${id?indonesian:english}`;
        button.addEventListener('click',()=>{
          if(state[key]===value) return;
          state[key]=value;
          for(const b of group.children) b.setAttribute('aria-pressed',String(b===button));
          try {sessionStorage.setItem(storageKey,value);} catch {}
          select(state);
        });
        group.append(button);
      }
      bar.append(group);
    }
    container.append(bar);
    select(state);
    return bar;
  }

  // All drops share one quad. Wrap the volume around the moving camera in world
  // space so turning in free flight does not rotate the direction of gravity.
  function precipitation(T) {
    const count=8200;
    const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2));
    const seed=new Float32Array(count*4);
    for(let i=0;i<seed.length;i++) seed[i]=Math.random();
    geo.setAttribute('seed',new T.InstancedBufferAttribute(seed,4));
    geo.instanceCount=count;
    const uniforms={clock:{value:0},snow:{value:0},strength:{value:0},resolution:{value:1}};
    const mesh=new T.Mesh(geo,new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,
      vertexShader:`
        attribute vec4 seed;
        uniform float clock, snow, resolution;
        varying vec2 coord;
        varying float alpha;
        void main(){
          float size=.65+.7*seed.w;
          float flake=step(fract(seed.y*173.),snow);
          float speed=mix(13.,1.8,flake)*size;
          vec3 drift=vec3(mix(2.6,.54,flake)*clock,-speed*clock,.16*clock);
          drift.x+=flake*.42*sin(1.65*clock+seed.x*50.);
          vec3 p=mod(seed.xyz*48.+drift-cameraPosition+24.,48.)-24.;
          vec4 v=viewMatrix*vec4(p+cameraPosition,1.);
          float depth=-v.z;
          float pixel=max(.0001,2.*depth/(resolution*projectionMatrix[1][1]));
          alpha=smoothstep(2.,5.,depth)*(1.-smoothstep(17.,24.,length(p)))*step(.0,p.y+cameraPosition.y);
          vec2 axis=normalize((mat3(viewMatrix)*vec3(-.2,1.,0.)).xy+vec2(.00001,0.));
          vec2 across=vec2(axis.y,-axis.x);
          float radius=clamp(.049*size,1.05*pixel,4.8*pixel);
          float width=mix(max(.008,.79*pixel),radius,flake);
          float height=mix(clamp(.24*size,3.*pixel,15.*pixel),radius,flake);
          v.xy+=across*position.x*width+axis*position.y*height;
          coord=position.xy;
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`
        uniform float strength, snow;
        varying vec2 coord;
        varying float alpha;
        void main(){
          float edge=mix(abs(coord.x),length(coord),snow);
          float opacity=(1.-smoothstep(.17,1.,edge))*mix(.32-.22*coord.y*coord.y,.91,snow);
          gl_FragColor=vec4(.89,.96,1.,strength*alpha*opacity);
          #include <colorspace_fragment>
        }`
    }));
    mesh.frustumCulled=false;mesh.renderOrder=4;mesh.name='Presipitasi';
    return mesh;
  }

  // Lamp halos and the warm spill on the pavement share a single draw call.
  function nightLights(T,model) {
    const lamps=[],colors=[],p=new T.Vector3();
    model.traverse(node=>{
      if(!node.userData.lamps) return;
      for(const [x,y,z,r,tint] of node.userData.lamps) {
        p.set(x,y,z).applyMatrix4(node.matrixWorld);
        lamps.push(p.x,p.y,p.z,r);
        colors.push(...new T.Color(tint).toArray());
      }
    });
    const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2));
    geo.setAttribute('lamp',new T.InstancedBufferAttribute(new Float32Array(lamps),4));
    geo.setAttribute('tint',new T.InstancedBufferAttribute(new Float32Array(colors),3));
    geo.instanceCount=lamps.length/4;
    const mesh=new T.Mesh(geo,new T.ShaderMaterial({
      uniforms:{strength:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        attribute vec4 lamp;
        attribute vec3 tint;
        varying vec2 coord;
        varying vec3 hue;
        varying float pool;
        void main(){
          coord=position.xy;hue=tint;
          pool=step(lamp.w,0.);
          vec4 v=viewMatrix*vec4(lamp.xyz,1.);
          if(pool>.5) v+=viewMatrix*vec4(position.x,0.,-position.y,0.)*abs(lamp.w);
          else v.xy+=position.xy*clamp(-.012*v.z,lamp.w,lamp.w*2.);
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`
        varying vec2 coord;
        varying vec3 hue;
        varying float pool;
        uniform float strength;
        void main(){
          float d=length(coord);
          float halo=.83*(1.-smoothstep(.04,.16,d))+.44*pow(max(0.,1.-d),3.);
          float spill=.42*(1.-smoothstep(0.,1.,d));
          gl_FragColor=vec4(hue,strength*mix(halo,spill,pool));
          #include <colorspace_fragment>
        }`
    }));
    mesh.frustumCulled=false;mesh.name='Lampu malam';mesh.renderOrder=3;
    return mesh;
  }

  // Tint only upward-facing surfaces. The sea and its shallow shoreline stay clear.
  function surfaces(model,night,snow) {
    const reflections=new Map(),materials=new Map();
    const land=model.getObjectByName('Pantai dan perbukitan mesh');
    model.traverse(node=>{
      if(!node.isMesh) return;
      const mat=node.material;
      if(node.userData.rooms) mat.userData.night=night;
      if(mat.envMap) reflections.set(mat,mat.envMapIntensity);
      if(mat===land.material||node.userData.siteBoard) materials.set(mat,mat.roughness);
    });
    for(const mat of materials.keys()) {
      mat.onBeforeCompile=shader=>{
        shader.uniforms.snowCover=snow;
        shader.vertexShader='uniform float snowCover;\n'+shader.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
          float coverage=smoothstep(.45,.94,normal.y)*smoothstep(.05,.29,position.y);
          // The inclined dark blue cells retain a thin dusting.
          float cells=step(vColor.r,.03)*step(.12,vColor.b)*step(.97,normal.y)*step(normal.y,.998);
          vColor.rgb=mix(vColor.rgb,vec3(.87,.93,1.),snowCover*coverage*mix(.86,.14,cells));`);
      };
    }
    return (dark,wet)=>{
      for(const [mat,intensity] of reflections) mat.envMapIntensity=intensity*(1-.90*dark)*(1-.42*wet);
      for(const [mat,roughness] of materials) {
        mat.color.setScalar(1-.26*wet);
        mat.roughness=roughness-.50*wet;
      }
    };
  }

  function mount(T,scene,model,stage,container,request) {
    const {sun,ambient,sky,sea,ripples,clouds}=stage;
    const night={value:0},snow={value:0};
    const shade=surfaces(model,night,snow);
    const lamps=nightLights(T,model);
    scene.add(lamps);
    const palette={
      horizon:['#d8ebee','#74889a','#c2d1dd','#30486c'],
      zenith:['#67afd4','#3f556c','#879fb9','#050d24'],
      fog:['#bad8dd','#8ba2ae','#cfdae2','#132945'],
      sun:['#fff0d1','#c0d7e7','#edf6ff','#9abaff'],
      ambient:['#e4f0ff','#c6d8e8','#e2edff','#86a7eb'],
      ground:['#d7c7a6','#879693','#b8c4d2','#53618d'],
      clouds:['#ffffff','#758696','#d2dbe2','#879bc6'],
      sea:['#ffffff','#b1c8d3','#cee5f7','#6998c6']
    };
    for(const key in palette) palette[key]=palette[key].map(c=>new T.Color(c));
    let particles,ready=false,target,wet=0;
    const bar=controls(container,({time,weather})=>{
      target={dark:Number(time==='night'),rain:Number(weather==='rain'),snow:Number(weather==='snow')};
      if(weather!=='clear' && !particles) {
        particles=precipitation(T);
        scene.add(particles);
      }
      const root=container.ownerDocument.documentElement;
      root.classList.toggle('island-night',!!target.dark);
      root.classList.toggle('island-rain',!!target.rain);
      if(ready) request();
    });
    function update(elapsed,dt,reduced,height) {
      const u=sky.material.uniforms;
      if(!ready||night.value!==target.dark||wet!==target.rain||snow.value!==target.snow) {
        const step=(!ready||reduced)?1:1-Math.exp(-5.8*dt);
        const approach=(a,b)=>Math.abs(a-b)<.002?b:a+(b-a)*step;
        const dark=night.value=approach(night.value,target.dark);
        wet=approach(wet,target.rain);
        const ice=snow.value=approach(snow.value,target.snow);
        const overcast=Math.min(1,wet+ice);
        function blend(color,[day,rain,winter,midnight]) {
          color.copy(day).lerp(rain,wet).lerp(winter,ice).lerp(midnight,dark);
        }
        blend(u.horizon.value,palette.horizon);blend(u.zenith.value,palette.zenith);
        u.stars.value=dark*(1-overcast);
        blend(scene.fog.color,palette.fog);
        scene.fog.density=.0048+.008*wet+.006*ice;
        scene.background.copy(u.horizon.value);
        blend(sun.color,palette.sun);blend(ambient.color,palette.ambient);
        blend(ambient.groundColor,palette.ground);
        sun.intensity=(2.55-2.04*wet-1.51*ice)*(1-.78*dark);
        ambient.intensity=(1.65+.42*overcast)*(1-.62*dark);
        blend(clouds.color,palette.clouds);blend(sea.material.color,palette.sea);
        ripples.material.opacity=.32*(1-.85*dark);
        shade(dark,wet);
        lamps.visible=dark>0;lamps.material.uniforms.strength.value=dark;
        if(particles) {
          particles.visible=overcast>0;
          particles.material.uniforms.strength.value=overcast;
          particles.material.uniforms.snow.value=ice/Math.max(.001,overcast);
          particles.geometry.instanceCount=Math.round(8200-ice*2400);
        }
        ready=true;
      }
      if(particles?.visible) {
        particles.material.uniforms.clock.value=elapsed;
        particles.material.uniforms.resolution.value=height;
      }
      if(bar.hidden) bar.hidden=false;
    }
    return {update,destroy(){
      bar.remove();
      container.ownerDocument.documentElement.classList.remove('island-night','island-rain');
    }};
  }
  window.islandEnvironment=mount;
})();
