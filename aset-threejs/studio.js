/* Lighting and set dressing shared by the asset viewer and film. */
(() => {
  const cloudScenes=new WeakMap(),cloudSpacing=224;
  function addClouds(T,scene) {
    const ref=new T.PerspectiveCamera();referenceCamera(T,ref,1920,1280);ref.updateMatrixWorld();
    const wind=new T.Vector3(1,0,0).applyQuaternion(ref.quaternion);
    const geo=new T.IcosahedronGeometry(1,2),colors=[],pos=geo.attributes.position;
    const shade=new T.Color('#afc4d0'),white=new T.Color('#fffefa'),tone=new T.Color();
    for(let i=0;i<pos.count;i++) {
      tone.copy(shade).lerp(white,T.MathUtils.smoothstep(pos.getY(i),-.80,.34));colors.push(tone.r,tone.g,tone.b);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
    const lobes=[[-2.14,-.12,.03,.74],[-1.40,.04,-.12,1.12],[-.77,.32,.05,1.08],
      [-.04,.66,-.04,1.27],[.85,.25,.06,1.11],[1.52,.06,-.12,.91],[2.18,-.10,0,.62]];
    const banks=[],stamp=new T.Object3D();
    for(const [u,v,size,depth,speed,profile] of [[255,157,4.4,89,1.38,1],[711,218,2.05,114,.69,.70],
      [1125,115,2.50,103,.88,.80],[1588,154,4.75,96,1.14,1.04],[1914,226,1.95,114,.61,.65]]) {
      const ray=new T.Vector3(u/960-1,1-v/640,.65).unproject(ref).sub(ref.position).normalize();
      const origin=ref.position.clone().addScaledVector(ray,depth);
      const mesh=new T.InstancedMesh(geo,material,3*lobes.length);
      mesh.name='Gugus awan';mesh.position.copy(origin);let index=0;
      // Repeated banks exchange places beyond the edges of the camera at each wind cycle.
      for(const tile of [-1,0,1]) for(const [dx,dy,dz,r] of lobes) {
        stamp.position.copy(wind).multiplyScalar(tile*cloudSpacing+dx*size);
        stamp.position.y+=dy*size*profile;stamp.position.z+=dz*size;
        stamp.scale.set(size*r*1.23,size*r*.85*profile,size*r*.86);stamp.updateMatrix();
        mesh.setMatrixAt(index++,stamp.matrix);
      }
      mesh.computeBoundingSphere();scene.add(mesh);banks.push({mesh,origin,speed});
    }
    cloudScenes.set(scene,{wind,banks});
    return material;
  }
  function updateClouds(scene,seconds) {
    const layer=cloudScenes.get(scene);if(!layer) return;
    for(const {mesh,origin,speed} of layer.banks) {
      const drift=((seconds*speed)%cloudSpacing+cloudSpacing)%cloudSpacing;
      mesh.position.copy(origin).addScaledVector(layer.wind,drift);
    }
  }
  function stage(T,scene,wide,environment) {
    scene.background=new T.Color(wide?'#bcdce1':'#e7edf0');
    scene.fog=new T.FogExp2(wide?'#bad8dd':'#e7edf0',wide?.0048:0);
    const ambient=new T.HemisphereLight('#e4f0ff','#d7c7a6',1.65);
    scene.add(ambient);
    const sun=new T.DirectionalLight('#fff0d1',2.55);
    sun.position.set(-27,46,22);
    sun.castShadow=true;
    const radius=wide?46:13;
    Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.5,far:115});
    sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadow.bias=-.00018;
    scene.add(sun,sun.target);
    if(!wide) {
      const floor=new T.Mesh(new T.PlaneGeometry(1200,1200),new T.MeshStandardMaterial({color:'#d8e0e3',roughness:1}));
      floor.rotation.x=-Math.PI/2;floor.position.y=-.025;floor.receiveShadow=true;scene.add(floor);
      return sun;
    }
    const geo=new T.PlaneGeometry(460,340,160,115).rotateX(-Math.PI/2).translate(0,0,83).rotateY(.16).toNonIndexed();
    const pos=geo.attributes.position, rgb=[];
    const tones=['#418b9f','#4793a5','#4592a2','#438fa0','#4792a2','#448fa1'];
    const color=new T.Color(),haze=new T.Color('#bddae0'),tone=new T.Color();
    for(let i=0;i<pos.count;i+=3) {
      const x=pos.getX(i),z=pos.getZ(i);
      color.set(tones[Math.abs(Math.round(Math.sin(x*1.17+z*.35+i)*1387))%tones.length]);
      for(let j=i;j<i+3;j++) {
        const px=pos.getX(j),pz=pos.getZ(j);
        pos.setY(j,-.12+Math.sin(px*.8+pz*.45)*.045+Math.cos(pz*1.11-px*.3)*.022);
        const depth=-px*Math.sin(.16)-pz*Math.cos(.16);
        tone.copy(color).lerp(haze,T.MathUtils.smoothstep(depth,32,90)*.91);
        rgb.push(tone.r,tone.g,tone.b);
      }
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
    const sea=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.56}));
    sea.name='Laut';sea.receiveShadow=true;scene.add(sea);
    // Reuse the sea mesh for a broken band of moonlight along the viewing direction.
    const moonDirection={value:new T.Vector3(-.52,.048,-1).normalize()};
    const stars={value:0};
    sea.material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{moonDirection,stars});
      shader.vertexShader='uniform vec3 moonDirection; uniform float stars; varying float glint; varying vec2 water;\n'+
        shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          glint=0.; water=position.xz;
          if(stars>0.) {
            vec3 delta=position-cameraPosition;
            float angle=dot(normalize(delta.xz),normalize(moonDirection.xz));
            glint=stars*smoothstep(.991,1.,angle)*smoothstep(.80,.99,length(delta.xz)/length(delta));
          }`);
      shader.fragmentShader='varying float glint; varying vec2 water;\n'+shader.fragmentShader
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          if(glint>0.){
            vec2 grid=vec2(dot(water,vec2(.88,-.46))*.4,dot(water,vec2(.46,.88))*2.8);
            grid.x+=sin(floor(grid.y)*71.);
            float n=fract(sin(dot(floor(grid),vec2(53.17,17.71)))*3145.8);
            float fleck=1.-smoothstep(.06,.51,length(fract(grid)-.5));
            totalEmissiveRadiance+=glint*vec3(.14,.25,.39)*(.11+step(.7,n)*fleck);
          }`);
    };

    const ripples=[];
    for(let i=0;i<1300;i++) {
      const noise=n=>{const a=Math.sin(n*91.413+i*15.783)*13847.421;return a-Math.floor(a);};
      const x=(noise(1)-.5)*154,z=(noise(2)-.5)*114,w=.16+noise(3)*.67;
      if(Math.hypot(x/22,z/15)<1.15) continue;
      ripples.push(x,-.027,z,x+w*.54,-.027,z+.035,x+w,-.027,z-.09);
    }
    const rippleGeo=new T.BufferGeometry();
    rippleGeo.setAttribute('position',new T.Float32BufferAttribute(ripples,3));
    const rippleMesh=new T.Mesh(rippleGeo,new T.MeshBasicMaterial({color:'#c3e6dd',transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}));
    scene.add(rippleMesh);
    // Distant low-poly cloud banks sit beyond the water's edge.
    const sky=new T.Mesh(new T.SphereGeometry(290,36,20),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      uniforms:{horizon:{value:new T.Color('#d8ebee')},zenith:{value:new T.Color('#67afd4')},moonDirection,stars},
      vertexShader:`
        varying vec3 ray;
        void main(){
          ray=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform vec3 horizon,zenith,moonDirection;
        uniform float stars;
        varying vec3 ray;
        void main(){
          vec3 dir=normalize(ray);
          vec3 color=mix(horizon,zenith,smoothstep(-.19,.36,dir.y));
          if(stars>0. && dir.y>-.12){
            vec2 grid=dir.xy*150.;
            vec2 tile=floor(grid);
            float hash=fract(sin(dot(tile,vec2(41.37,75.89)))*43758.5453);
            float dotSize=length(fract(grid)-.5);
            float spark=smoothstep(-.07,.02,dir.y)*step(.955,hash)*(1.-smoothstep(.0,.16,dotSize));
            float d=distance(dir,moonDirection);
            float moon=1.-smoothstep(.031,.034,d);
            color+=stars*(vec3(.58,.78,1.)*(spark*.62+.23*exp(-d*23.))+moon*vec3(.83,.84,.74));
          }
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`
    }));
    sky.renderOrder=-5;scene.add(sky);
    const clouds=addClouds(T,scene);
    if(environment) Object.assign(environment,{ambient,sun,sky,sea,ripples:rippleMesh,clouds});

    return sun;
  }
  function referenceCamera(T,camera,w,h) {
    const view=ArdianAssets.referenceView,aspect=w/h;
    const halfHeight=Math.max(615,1325/aspect);
    camera.aspect=aspect;camera.fov=T.MathUtils.radToDeg(2*Math.atan(halfHeight/view.focalLength));
    camera.filmOffset=.165*halfHeight*aspect/view.focalLength*camera.getFilmWidth();
    camera.position.fromArray(view.eye);camera.lookAt(...view.target);camera.updateProjectionMatrix();
  }
  window.PulauStudio={stage,referenceCamera,updateClouds};
})();
