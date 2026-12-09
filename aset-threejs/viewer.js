/* Mount the island in a canvas container. Section links and embedders can select a camera view. */
(() => {
  // Each view follows an installed unit. Distance and direction are in island world units.
  const stops = {
    about:      {anchor:'Menara perkantoran 02', lift:2.4, direction:[7,5,13], distance:15},
    experience: {anchor:'Kontainer baterai BESS 03', lift:.65, direction:[5,8,12], distance:14},
    projects:   {anchor:'Meja panel surya 08', lift:.55, direction:[4,10,12], distance:20},
    thesis:     {anchor:'Derek pelabuhan 02', lift:2.0, direction:[-13.5,8.8,1.7], distance:16},
    skills:     {anchor:'Transformator daya 01', lift:.9, direction:[-4,5,9], distance:9.5},
    services:   {anchor:'Tangki penyimpan panas TES 01', lift:1.1, direction:[4,8,14], distance:14},
    resources:  {anchor:'Turbin angin 03', lift:2.65, direction:[4,6,14], distance:17},
    contact:    {anchor:'Stasiun pengisian dermaga 01', lift:.95, direction:[-7,7,11], distance:12}
  };

  function mount(container) {
    const T=window.THREE, canvas=container.querySelector('canvas'), surface=container.querySelector('.world')||container;
    if (!T||!canvas) return;
    let renderer;
    try {renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});}
    catch {return;}
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(50,1,.1,550);
    const model=ArdianAssets.createEnergyIsland(T), rotors=[];
    scene.add(model);
    PulauStudio.stage(T,scene,true);
    model.updateMatrixWorld(true);
    const operations=new T.AnimationMixer(model);
    operations.clipAction(ArdianAssets.createOperationsClip(T,model)).play();
    const lightClip=ArdianAssets.createWindowLightClip(T,model);
    const lights=new T.AnimationMixer(model);
    lights.clipAction(lightClip).play();
    const lightButton=container.querySelector('[data-window-pattern]');
    let lightTime=0;
    function nextLightPattern() {
      const step=ArdianAssets.windowPatternSeconds;
      lightTime=((Math.floor(lightTime/step)+1)*step)%lightClip.duration;
      request();
    }
    lightButton?.addEventListener('click',nextLightPattern);
    model.traverse(o=>{if(o.userData.motion==='rotor') rotors.push(o);});
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;

    const panel=container.querySelector('.profile-panel');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const cursor=new T.Vector2(), offset=new T.Vector2(), aim=new T.Vector3();
    function pose() {
      return {eye:new T.Vector3(), target:new T.Vector3(), center:new T.Vector2(), fov:50};
    }
    const live=pose(), from=pose(), destination=pose();
    function interpolate(out,a,b,t) {
      out.eye.lerpVectors(a.eye,b.eye,t);
      out.target.lerpVectors(a.target,b.target,t);
      out.center.lerpVectors(a.center,b.center,t);
      out.fov=T.MathUtils.lerp(a.fov,b.fov,t);
    }

    let width=0,height=0,progress=0,elapsed=0,frame=0,previous=0,visible=true,disposed=false;
    let active='opening', flight=null;
    const toggle=container.ownerDocument.querySelector('[data-flight-toggle]');
    const help=container.querySelector('.flight-help');
    const pilot=toggle && help && islandFreeFlight(T,canvas,toggle,help,request,()=>setView(active,true));
    function frameDestination() {
      const aspect=width/height, portrait=!!panel && width<=900 && height>width;
      const stop=stops[active], anchor=stop && model.getObjectByName(stop.anchor);
      if (!anchor) {
        // Match the original overview lens, with room below the panel on phones.
        const view=ArdianAssets.referenceView, halfHeight=Math.max(615,1325/aspect);
        destination.fov=T.MathUtils.radToDeg(2*Math.atan(halfHeight/view.focalLength));
        destination.eye.fromArray(view.eye);
        destination.target.fromArray(view.target);
        destination.center.set(portrait?.5:.4175,portrait?.71:.5);
        return;
      }
      anchor.getWorldPosition(destination.target);
      destination.target.y+=stop.lift;
      const cardLeft=panel ? panel.getBoundingClientRect().left-surface.getBoundingClientRect().left : width;
      const freeWidth=portrait ? .94 : T.MathUtils.clamp(cardLeft/width-.035,.43,1);
      destination.center.set(portrait ? .5 : freeWidth*.5,portrait ? .735 : .53);
      // Keep the close-up framed in the area available beside or below the reading panel.
      const distance=stop.distance*Math.max(1,(portrait?.85:1.32)/(aspect*freeWidth));
      destination.fov=portrait ? 61 : 42;
      destination.eye.set(...stop.direction).normalize().multiplyScalar(distance).add(destination.target);
    }

    function setView(id,instant=false) {
      active=Object.hasOwn(stops,id) ? id : 'opening';
      if (!width||!height) return;
      frameDestination();
      if (instant||reduced.matches) {
        interpolate(live,destination,destination,1);
        flight=null;
      } else {
        // Start at the in-flight pose when another menu item is selected.
        interpolate(from,live,live,1);
        const travel=from.target.distanceTo(destination.target);
        flight={start:performance.now(),duration:950+Math.min(650,travel*22),lift:Math.min(5,travel*.15)};
      }
      request();
    }
    function measure() {
      width=surface.clientWidth;
      height=surface.clientHeight;
      if (!width||!height) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
      renderer.setSize(width,height,false);
      if(pilot?.active) request();
      else setView(active,true);
    }
    function request() {
      if (!disposed && visible && !document.hidden && !frame) frame=requestAnimationFrame(draw);
    }
    function draw(now) {
      frame=0;
      if (!width||!height) return;
      const dt=previous?Math.min((now-previous)/1000,.075):0;
      previous=now;
      if (flight) {
        const t=reduced.matches?1:T.MathUtils.clamp((now-flight.start)/flight.duration,0,1);
        const ease=T.MathUtils.smootherstep(t,0,1);
        interpolate(live,from,destination,ease);
        live.eye.y+=Math.sin(Math.PI*ease)*flight.lift;
        if (t===1) flight=null;
      }
      if (reduced.matches) {
        offset.set(0,0);
        progress=0;
      } else {
        const blend=1-Math.exp(-dt*4.3);
        offset.lerp(cursor,blend);
        const scrolled=T.MathUtils.clamp(scrollY/Math.max(1,window.innerHeight*.55),0,1);
        progress+=(scrolled-progress)*blend;
        elapsed+=dt;
        lightTime=(lightTime+dt)%lightClip.duration;
      }
      for (const rotor of rotors) rotor.rotation.z=rotor.userData.restAngle-elapsed*.52;
      lights.setTime(lightTime);
      operations.setTime(reduced.matches?5:elapsed);
      PulauStudio.updateClouds(scene,reduced.matches?0:elapsed);
      ArdianAssets.updateEnergyFlow(T,model,reduced.matches?10.4:elapsed);
      if(pilot?.active) pilot.step(dt);
      else {
        camera.fov=live.fov;
        camera.setViewOffset(width,height,(.5-live.center.x)*width,(.5-live.center.y)*height,width,height);
        camera.position.copy(live.eye);
        camera.position.x+=offset.x*.54+progress*.48;
        camera.position.y+=offset.y*.19+progress*.25;
        camera.position.z-=progress*.39;
        aim.copy(live.target);
        aim.x+=offset.x*.14;
        aim.y+=offset.y*.065+progress*.12;
        camera.lookAt(aim);
      }
      renderer.render(scene,camera);
      if(!container.hasAttribute('data-ready')) pilot?.attach(camera);
      if(lightButton && lightButton.hidden) lightButton.hidden=false;
      container.dataset.ready='';
      if (!reduced.matches || pilot?.moving) request();
    }
    function pointer(e) {
      if (pilot?.active||e.pointerType==='touch'||reduced.matches) return;
      const box=surface.getBoundingClientRect();
      cursor.set(T.MathUtils.clamp((e.clientX-box.left)/width*2-1,-1,1),T.MathUtils.clamp(1-(e.clientY-box.top)/height*2,-1,1));
    }
    function center(){cursor.set(0,0);}
    function visibility(){previous=0;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else request();}
    function select(event){pilot?.exit();setView(event.detail.id,event.detail.instant);}
    const resize=new ResizeObserver(measure);
    resize.observe(surface);
    const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;previous=0;if(visible) request();});
    intersection.observe(container);
    container.addEventListener('pulau:focus',select);
    container.addEventListener('pointermove',pointer);
    container.addEventListener('pointerleave',center);
    reduced.addEventListener('change',request);
    document.addEventListener('visibilitychange',visibility);
    measure();

    function destroy() {
      disposed=true;
      pilot?.destroy();
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      container.removeEventListener('pulau:focus',select);
      container.removeEventListener('pointermove',pointer);
      container.removeEventListener('pointerleave',center);
      reduced.removeEventListener('change',request);
      document.removeEventListener('visibilitychange',visibility);
      const materials=new Set();
      lightButton?.removeEventListener('click',nextLightPattern);
      if(lightButton) lightButton.hidden=true;
      lights.stopAllAction();lights.uncacheRoot(model);
      operations.stopAllAction();operations.uncacheRoot(model);
      scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();materials.add(o.material);}if(o.isInstancedMesh)o.dispose();if(o.shadow)o.shadow.dispose();});
      for(const m of materials){for(const k of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap','clearcoatNormalMap','envMap'])m[k]?.dispose();m.dispose();}
      renderer.dispose();
      delete container.dataset.ready;
    }
    return {setView,destroy};
  }
  globalThis.mountPulauEnergi=mount;
  const preview=document.getElementById('pulau');
  if (preview) mount(preview);
})();
