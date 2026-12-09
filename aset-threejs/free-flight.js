/* Free flight for the island viewer. Keyboard and touch use the same camera axes. */
function islandFreeFlight(THREE, canvas, toggle, help, request, returnToTour) {
  const root=document.documentElement, id=root.lang==='id';
  const label=toggle.textContent, held=new Set(), pointers=new Map();
  const stick=new THREE.Vector2(), euler=new THREE.Euler(0,0,0,'YXZ');
  const movement=new THREE.Vector3(), rotation=new THREE.Quaternion(), position=new THREE.Vector3();
  const events=new AbortController(), options={signal:events.signal};
  const keys=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']);
  let active=false, camera;

  function resetInput() {
    held.clear();stick.set(0,0);
    for(const pointer of pointers.keys()) if(canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    pointers.clear();
  }
  function setActive(value) {
    if(active===value) return;
    active=value;
    root.classList.toggle('free-flight',active);
    toggle.setAttribute('aria-pressed',String(active));
    toggle.textContent=active?(id?'Kembali ke tur':'Back to tour'):label;
    help.hidden=!active;
    resetInput();
    if(active) {
      position.copy(camera.position);
      euler.setFromQuaternion(camera.quaternion,'YXZ');
      euler.z=0;
      toggle.setAttribute('aria-describedby',help.id);
    } else {
      toggle.removeAttribute('aria-describedby');
      returnToTour();
    }
    request();
  }
  function key(event) {
    if(!active || event.metaKey || event.ctrlKey || event.altKey) return;
    if(event.key==='Escape') {setActive(false);toggle.focus({preventScroll:true});return;}
    if(!keys.has(event.code)) return;
    event.preventDefault();
    if(event.type==='keyup') held.delete(event.code);
    else held.add(event.code);
    request();
  }
  function down(event) {
    if(!active || event.button!==0) return;
    const rect=canvas.getBoundingClientRect();
    const move=event.pointerType==='touch' && event.clientX-rect.left<rect.width*.5;
    if([...pointers.values()].some(p=>p.move===move)) return;
    pointers.set(event.pointerId,{move,x:event.clientX,y:event.clientY});
    canvas.setPointerCapture(event.pointerId);
  }
  function drag(event) {
    const p=pointers.get(event.pointerId);
    if(!p) return;
    const dx=event.clientX-p.x,dy=event.clientY-p.y;
    if(p.move) {
      stick.set(dx/48,-dy/48).clampLength(0,1);
    } else {
      euler.y-=dx*.004;
      euler.x=THREE.MathUtils.clamp(euler.x-dy*.004,-1.52,1.52);
      p.x=event.clientX;p.y=event.clientY;
    }
    request();
  }
  function release(event) {
    if(pointers.get(event.pointerId)?.move) stick.set(0,0);
    pointers.delete(event.pointerId);
  }
  function step(dt) {
    const axis=(positive,negative)=>Number(held.has(positive))-Number(held.has(negative));
    euler.y+=axis('ArrowLeft','ArrowRight')*dt*1.35;
    euler.x=THREE.MathUtils.clamp(euler.x+axis('ArrowUp','ArrowDown')*dt*1.35,-1.52,1.52);
    rotation.setFromEuler(euler);
    movement.set(axis('KeyD','KeyA')+stick.x,0,axis('KeyS','KeyW')-stick.y).applyQuaternion(rotation);
    movement.y+=axis('KeyE','KeyQ');
    position.addScaledVector(movement.clampLength(0,1),dt*11);
    position.y=THREE.MathUtils.clamp(position.y,.35,100);
    camera.position.copy(position);camera.quaternion.copy(rotation);
    camera.fov=60;camera.clearViewOffset();camera.updateProjectionMatrix();
  }
  toggle.addEventListener('click',()=>setActive(!active),options);
  window.addEventListener('keydown',key,options);
  window.addEventListener('keyup',key,options);
  window.addEventListener('blur',resetInput,options);
  document.addEventListener('visibilitychange',resetInput,options);
  for(const [name,fn] of Object.entries({pointerdown:down,pointermove:drag,pointerup:release,pointercancel:release,lostpointercapture:release}))
    canvas.addEventListener(name,fn,options);
  return {
    attach(viewCamera){camera=viewCamera;toggle.hidden=false;},
    get active(){return active;},
    get moving(){return held.size>0 || stick.lengthSq()>0;},
    step,
    exit(){setActive(false);},
    destroy(){events.abort();setActive(false);toggle.hidden=true;}
  };
}
