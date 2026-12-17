/* Bake the live conduit shader into standard glTF morph targets on an export copy. */
(() => {
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  function prepareEnergyFlowExport(T,root) {
    const A=ArdianAssets,phases=8,tracks=[],runs=[];
    root.traverse(o=>{
      if(o.userData.flow) runs.push(o);
      if(!o.userData.charge) return;
      const bank=o.parent.userData.bank,seconds=A.chargeTimes[bank];
      const scale=seconds.flatMap(t=>[A.batteryCharge(bank,t),1,1]);
      tracks.push(new T.VectorKeyframeTrack(o.uuid+'.scale',seconds,scale));
    });
    if(!runs.length && !tracks.length) return null;
    const paint=(color,emission)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:emission,roughness:.72});
    const idle=paint(A.flowIdle,0),active=paint(A.flowAccent,.55),bright=paint(A.flowAccent,2.4);
    idle.name='Karton putih · siaga';active.name='Biru · jalur aktif';bright.name='Biru · pulsa';
    function layer(run,pulse) {
      const src=run.geometry,{position,normal,uv}=src.attributes,d=run.userData.flow;
      const bins=Math.min(15,Math.max(3,Math.ceil(d.length/1.35)));
      const count=bins+(pulse?phases*(d.storage?2:1):0);
      const pos=new Float32Array(position.array.length);
      const targets=Array.from({length:count},()=>new Float32Array(pos.length));
      for(let i=0;i<position.count;i++) {
        const u=uv.getX(i),span=u*(bins-1),b=Math.floor(span),frac=span-b;
        const pulseWeights=[];
        if(pulse) for(const direction of d.storage?[1,-1]:[1]) for(let p=0;p<phases;p++) {
          let phase=(d.offset+u*d.length*direction)/A.waveLength-p/phases;phase-=Math.floor(phase);
          pulseWeights.push(smooth(phase/.12)*(1-smooth((phase-.30)/.16)));
        }
        for(let axis=0;axis<3;axis++) {
          const j=3*i+axis,radial=normal.array[j]*d.radius;
          pos[j]=position.array[j]-radial*(pulse?.24:.105);
          const advance=(pulse?.218:.126)*radial;
          targets[b][j]+=advance*(1-frac);
          if(b+1<bins) targets[b+1][j]+=advance*frac;
          pulseWeights.forEach((w,k)=>{targets[bins+k][j]=radial*.15*w;});
        }
      }
      const geo=new T.BufferGeometry();geo.setIndex(src.index);
      geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',normal);
      geo.morphTargetsRelative=true;geo.morphAttributes.position=targets.map(a=>new T.BufferAttribute(a,3));
      const mesh=new T.Mesh(geo,pulse?bright:active);mesh.name=run.name+(pulse?' · gelombang':' · aktif');
      run.add(mesh);
      const times=[],values=[],fps=pulse?40:20;
      for(let frame=0;frame<=A.flowDuration*fps;frame++) {
        const time=frame/fps,state=A.flowState(d,time),w=new Array(count).fill(0);
        for(let k=0;k<bins;k++) w[k]=state.head<=0?0:state.head>=1?1:clamp(state.head*(bins-1)-k+.5);
        if(pulse) {
          const phase=time*7.05/A.waveLength,step=(phase-Math.floor(phase))*phases;
          const i=Math.floor(step),mix=step-i,base=bins+(state.dir<0?phases:0);
          w[base+i]=1-mix;w[base+(i+1)%phases]=mix;
        }
        times.push(time);values.push(...w);
      }
      tracks.push(new T.NumberKeyframeTrack(mesh.uuid+'.morphTargetInfluences',times,values));
    }
    for(const run of runs){run.material=idle;layer(run,false);layer(run,true);}
    return new T.AnimationClip('Aliran energi',A.flowDuration,tracks).optimize();
  }
  globalThis.prepareEnergyFlowExport=prepareEnergyFlowExport;
})();
