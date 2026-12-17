/* Three.js r187. Both factories return an unlit Group, ready for scene.add(). */
(() => {
  'use strict';
  const P = {
    blue: '#12579b', navy: '#0d4278', yellow: '#f5e214', white: '#f2f4f5',
    cream: '#fff2d6', concrete: '#c6cbd0', slate: '#495766', glass: '#346385',
    paleGlass: '#719cb1', frame: '#d9dee3', wood: '#916e4c', road: '#727e85',
    leaf: '#52855c', fern: '#337964', lightLeaf: '#89aa63', coral: '#ca6952',
  };
  const tau = Math.PI * 2;
  // Back-project traced points from the supplied 1920 × 1280 photograph onto the quay datum.
  const lens=1250, pitch=Math.atan(715/lens), yaw=.16, distance=lens*.023;
  const cs=Math.cos(pitch),sn=Math.sin(pitch),ry=Math.cos(yaw),rz=Math.sin(yaw);
  const eye=[rz*distance*cs,.82+distance*sn,3+ry*distance*cs];
  const siteScale=1.38;
  function sitePoint(u,v) {
    const dv=(v-640)/lens, depth=distance*sn/(sn+dv*cs);
    const across=depth*(u-960)/lens,forward=depth*(cs-dv*sn);
    return [eye[0]+ry*across-rz*forward,eye[2]-rz*across-ry*forward];
  }
  function inPolygon(x,z,poly) {
    let inside=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++) {
      const a=poly[i],b=poly[j];
      if((a[1]>z)!==(b[1]>z) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) inside=!inside;
    }
    return inside;
  }
  const plan=points=>points.map(p=>sitePoint(...p));
  // Both fingers share one shore datum and an orthonormal frame in the ground plane.
  const jettyRoot=sitePoint(412,595),oldTip=sitePoint(29,727);
  const jettyAngle=Math.atan2(oldTip[1]-jettyRoot[1],oldTip[0]-jettyRoot[0]);
  const alongX=Math.cos(jettyAngle),alongZ=Math.sin(jettyAngle);
  const jettyLength=8.1,jettyWidth=5.8,channelWidth=6.1;
  function berth(along,across) {
    return [jettyRoot[0]+along*alongX-across*alongZ,jettyRoot[1]+along*alongZ+across*alongX];
  }
  const frontJetty=[berth(0,-jettyWidth),berth(jettyLength,-jettyWidth),berth(jettyLength,0),berth(0,0)];
  const innerJetty=[berth(0,channelWidth),berth(jettyLength,channelWidth),berth(jettyLength,channelWidth+jettyWidth),berth(0,channelWidth+jettyWidth)];
  const quayCorner=berth(0,13.74);
  const waterfront=[...frontJetty,...innerJetty,quayCorner,sitePoint(579,358)];
  const apron=[...waterfront,...plan([[635,371],[658,386],[728,372],[798,375],[865,407],[990,430],[1070,451],[1122,464],[1143,479],[1111,501],[1035,525],[962,559],[923,587],[901,598],[800,582],[715,619],[594,660]])];
  const basin=[berth(-1.55,11.52),...plan([[461,418],[662,481]]),berth(-1.55,1.99)];
  // Station and offset use the actual quay face. Positive offset is seaward.
  function quayFrame(a,b) {
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const x=(b[0]-a[0])/length,z=(b[1]-a[1])/length;
    return {length,angle:Math.atan2(-z,x),point:(s,n)=>[a[0]+s*x+n*z,a[1]+s*z-n*x]};
  }
  const seaBerth=quayFrame(quayCorner,waterfront.at(-1)),craneStation=7.68;
  const chargeQuay=quayFrame(basin[3],basin[2]);
  const chargeOrigin=chargeQuay.point(chargeQuay.length/2,0);
  const chargeBays=[{x:-3.34,vehicle:'forklift',moving:true},{x:-2.22},{x:-.56,moving:true},
    {x:.56},{x:2.22},{x:3.34}];
  const craneSetback=.92,shipOffset=.92,workingShipScale=1.17;
  const shoreSetback=.65, bowInlet={x:-4.73,y:1.04,z:.51};
  // The vessel's socket face expressed in the cabinet's quay-aligned coordinates.
  const berthSocketY=.015+bowInlet.y*workingShipScale-.822;
  const berthSocketZ=bowInlet.z*workingShipScale-(shoreSetback+shipOffset)*siteScale;
  const shorePlugPoses=[[.30,.61,-.28],[.30,1.03,-.32],
    [0,berthSocketY,berthSocketZ+.36],[0,berthSocketY,berthSocketZ]];
  const cargoHeight=.46,workingLoadHeight=cargoHeight*workingShipScale,workDuration=24;
  const shipReach=(craneSetback+shipOffset)*siteScale-.28*workingShipScale, yardReach=-1.50, cableTop=3.52;
  const shipDeck=.015+(.612+cargoHeight)*workingShipScale-.822;
  const excavation=plan([[-900,345],[578,355],[690,399],[790,417],[820,475],[805,565],[677,620],[495,696],[352,741],[195,817],[-900,962]]);
  function refPlacement(left,right,back) {
    const a=sitePoint(...left),b=sitePoint(...right),c=sitePoint(...back);
    const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
    return {x:(b[0]+c[0])/2,z:(b[1]+c[1])/2,w,d:Math.abs((c[1]-a[1])*dx-(c[0]-a[0])*dz)/w,angle:Math.atan2(-dz,dx)};
  }
  const catalog = {
    'konverter-gelombang':'Konverter gelombang', 'turbin-angin':'Turbin angin', 'meja-panel-surya':'Meja panel surya', 'baterai-bess':'Kontainer baterai BESS',
    'inverter':'Inverter surya', 'transformator':'Transformator daya', 'unit-pembangkit':'Unit pembangkit',
    'tangki-bola':'Tangki udara A-CAES', 'tangki-hidrogen':'Tangki hidrogen', 'tangki-tes':'Tangki penyimpan panas TES',
    'kompresor-acaes':'Kompresor A-CAES', 'ekspander-acaes':'Ekspander dan generator A-CAES',
    'generator-fuel-cell':'Generator fuel cell', 'pipa-proses':'Pipa proses', 'gedung-kantor':'Gedung perkantoran',
    'menara-kota':'Menara perkantoran', 'gedung-layanan':'Gedung layanan', 'gudang':'Gudang pelabuhan',
    'derek':'Derek pelabuhan', 'kapal-kargo':'Kapal peti kemas', 'kapal-kargo-terminal':'Kapal bongkar muat',
    'kapal-feeder':'Kapal pengumpan', 'peti-kemas':'Peti kemas', 'ops-dermaga':'Sambungan listrik darat OPS',
    'dermaga':'Modul dermaga', 'mobil':'Mobil', 'pohon':'Pohon peneduh', 'palem':'Palem pantai',
    'kanopi-parkir':'Kanopi parkir', 'stasiun-pengisian':'Stasiun pengisian dermaga',
    'forklift':'Forklift','jaringan-energi':'Jaringan aliran energi'
  };
  const range = (x, lo, hi) => Math.max(0, Math.min(1, (x - lo) / (hi - lo)));
  function seeded(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  // Bake stationary pieces into one indexed mesh per named part. Rotors retain their pivots.
  function workshop(T) {
    const shapes = new Map(), colors = new Map();
    const counts = {};
    const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88 });
    const boxGeo = new T.BoxGeometry(1, 1, 1);
    const v = new T.Vector3(), normal = new T.Vector3(), normalMatrix = new T.Matrix3();
    const group = (name, parent) => {
      const g = new T.Group(); g.name = name;
      if (parent) parent.add(g);
      return g;
    };
    let boardMaterial;
    function slab(g,outline,holes=[],top=.82,thickness=.16) {
      const contour=points=>points.map(([x,z])=>new T.Vector2(x,-z));
      const shape=new T.Shape(contour(outline));
      shape.holes=holes.map(points=>new T.Path(contour(points)));
      const bevel=Math.min(.043,thickness/4);
      const geo=new T.ExtrudeGeometry(shape,{depth:thickness-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,steps:1});
      geo.rotateX(-Math.PI/2);geo.translate(0,top-thickness+bevel,0);
      const whites=['#f8f6f0','#eef3f8','#fcfbf8','#eeebe6'].map(c=>new T.Color(c));
      const rgb=[], normals=geo.attributes.normal;
      for(let i=0;i<normals.count;i++) {
        const ny=normals.getY(i),color=whites[ny>.96?0:ny>.12?2:ny<-.3?3:1];
        rgb.push(color.r,color.g,color.b);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      if(!boardMaterial) {
        const side=96, data=new Uint8Array(side*side*4),r=seeded(471);
        for(let i=0;i<data.length;i+=4) {
          data[i]=data[i+1]=data[i+2]=245+Math.floor(11*r());data[i+3]=255;
        }
        const grain=new T.DataTexture(data,side,side);
        grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.colorSpace=T.SRGBColorSpace;
        grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true;
        boardMaterial=new T.MeshStandardMaterial({name:'Karton putih dan busa · alas',vertexColors:true,map:grain,roughness:.98});
      }
      const mesh=new T.Mesh(geo,boardMaterial);mesh.name='Alas maket';mesh.castShadow=mesh.receiveShadow=true;
      mesh.userData.siteBoard=true;g.add(mesh);return mesh;
    }
    function pad(g,x,z,w,d,top,thickness) {
      return slab(g,[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],[],top,thickness);
    }
    function tag(g,id) {
      counts[id]=(counts[id]||0)+1;
      g.name=catalog[id]+' '+String(counts[id]).padStart(2,'0');
      g.userData.assetType=id;
      return g;
    }
    // Keep the authored world layout, with an equipment-local origin at its mounting point.
    function take(parent,start,id,x,y,z) {
      const pieces=parent.children.slice(start), unit=tag(group('',parent),id);
      unit.position.set(x,y,z);
      for(const part of pieces) { part.position.sub(unit.position);unit.add(part); }
      return unit;
    }
    function shape(key, make) {
      if (!shapes.has(key)) shapes.set(key, make());
      return shapes.get(key);
    }
    function put(parent, geometry, tint, x, y, z, sx = 1, sy = 1, sz = 1) {
      const m = new T.Mesh(geometry, material);
      m.position.set(x,y,z); m.scale.set(sx,sy,sz);
      m.userData.tint = tint;
      parent.add(m);
      return m;
    }
    const box = (g,c,x,y,z,w,h,d) => put(g,boxGeo,c,x,y,z,w,h,d);
    function cyl(g,c,x,y,z,bottom,top,h,n = 10) {
      const ratio = bottom ? top / bottom : 0;
      const geo = shape('c'+ratio+'x'+n, () => new T.CylinderGeometry(ratio,1,1,n,1,false));
      return put(g,geo,c,x,y,z,bottom,h,bottom);
    }
    function gem(g,c,x,y,z,sx,sy,sz,detail = 0) {
      return put(g,shape('gem'+detail, () => new T.IcosahedronGeometry(1,detail)),c,x,y,z,sx,sy,sz);
    }
    function beam(g,c,a,b,r,n = 6) {
      const d = new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      const m = cyl(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,d.length(),n);
      m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
      return m;
    }
    function faces(g, triangles) {
      const pos = [], col = [];
      for (const [a,b,c,tint] of triangles) {
        pos.push(...a,...b,...c);
        const color = new T.Color(tint);
        for (let i=0;i<3;i++) col.push(color.r,color.g,color.b);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
      geo.computeVertexNormals();
      return put(g,geo,'#ffffff',0,0,0);
    }
    function bake(g) {
      const pieces = g.children.filter(o => o.isMesh && !o.userData.siteBoard && !o.userData.pbr && !o.morphTargetInfluences);
      g.children.filter(o => o.isGroup).forEach(bake);
      if (!pieces.length) return;
      const pos = [], norms = [], rgb = [], indices = [];
      for (const m of pieces) {
        const geo = m.geometry, attr = geo.attributes;
        const tint = m.userData.tint;
        if (!colors.has(tint)) colors.set(tint, new T.Color(tint));
        const color = colors.get(tint), start = pos.length / 3;
        m.updateMatrix(); normalMatrix.getNormalMatrix(m.matrix);
        for (let i=0;i<attr.position.count;i++) {
          v.fromBufferAttribute(attr.position,i).applyMatrix4(m.matrix);
          normal.fromBufferAttribute(attr.normal,i).applyNormalMatrix(normalMatrix);
          pos.push(v.x,v.y,v.z); norms.push(normal.x,normal.y,normal.z);
          const shade = attr.color;
          rgb.push(...[shade ? shade.getX(i) : color.r, shade ? shade.getY(i) : color.g,
            shade ? shade.getZ(i) : color.b].map(x => Math.round(x*65535)));
        }
        const count = geo.index ? geo.index.count : attr.position.count;
        for (let i=0;i<count;i++) indices.push(start + (geo.index ? geo.index.getX(i) : i));
        g.remove(m);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(norms,3));
      geo.setAttribute('color', new T.Uint16BufferAttribute(rgb,3,true));
      geo.setIndex(indices);
      const mesh = new T.Mesh(geo,material);
      mesh.name = g.name + ' mesh'; mesh.castShadow = mesh.receiveShadow = true; g.add(mesh);
    }
    return { THREE:T, group, box, cyl, gem, beam, faces, bake, tag, take, slab, pad };
  }

  function tree(k,g,x,y,z,s,palm,angle) {
    const {beam,gem,faces} = k;
    const start=g.children.length;
    const lean = palm ? .24*s : .05*s;
    beam(g,P.wood,[x,y,z],[x+lean,y+1.30*s,z],.095*s,6);
    if (!palm) {
      gem(g,P.fern,x,y+1.30*s,z,.83*s,.94*s,.70*s).rotation.y=angle;
      gem(g,P.leaf,x+.24*s,y+1.68*s,z+.05*s,.67*s,.88*s,.70*s).rotation.y=angle+.8;
      gem(g,P.lightLeaf,x-.27*s,y+1.44*s,z+.18*s,.49*s,.57*s,.52*s);
      k.take(g,start,'pohon',x,y,z);
      return;
    }
    const tris=[];
    for (let j=0;j<8;j++) {
      const a=angle+j*tau/8, dx=Math.cos(a)*s, dz=Math.sin(a)*s;
      const top=[x+lean,y+1.30*s,z], ridge=[top[0]+.59*dx,top[1]+.36*s,top[2]+.59*dz];
      const left=[ridge[0]-.19*dz,ridge[1]-.14*s,ridge[2]+.19*dx];
      const right=[ridge[0]+.19*dz,ridge[1]-.14*s,ridge[2]-.19*dx];
      const tip=[top[0]+1.18*dx,top[1]-.24*s,top[2]+1.18*dz];
      for (const [a,b,c,color] of [[top,left,ridge,P.fern],[ridge,left,tip,P.leaf],[top,ridge,right,P.leaf],[ridge,tip,right,P.lightLeaf]]) {
        tris.push([a,b,c,color],[c,b,a,color]);
      }
    }
    faces(g,tris);
    k.take(g,start,'palem',x,y,z);
  }

  const facadeCache=new WeakMap();
  function facadeMaterials(k) {
    if(facadeCache.has(k)) return facadeCache.get(k);
    const T=k.THREE;
    function texture(w,h,pixel) {
      const bytes=new Uint8Array(w*h*4);
      for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
        const rgb=pixel(x,y);
        bytes.set([...rgb.map(v=>Math.max(0,Math.min(255,Math.round(v)))),255],4*(y*w+x));
      }
      const map=new T.DataTexture(bytes,w,h);
      map.colorSpace=T.SRGBColorSpace;
      map.anisotropy=4;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
      map.needsUpdate=true;return map;
    }
    const random=seeded(451),stone=texture(128,128,(x,y)=>{
      const joint=x%32<1 || y%32<1;
      const grain=(joint?153:224)+random()*24+3*Math.sin(y*.6);
      return [grain,grain*.985,grain*.96];
    });
    const wall=color=>new T.MeshStandardMaterial({name:'Panel komposit fasad',color,map:stone,roughness:.78,metalness:.12});
    // The lower and upper halves of the atlas show the same interiors with lights off/on.
    const atlas=texture(256,256,(x,y)=>{
      const lit=y>=128,style=Math.floor(x/128)+2*Math.floor((y%128)/64);
      const u=(x%128+.5)/128,v=(y%64+.5)/64;
      const glow=Math.exp(-((u-.32-.11*style)**2*4+(v-.75)**2*3));
      const base=[[151,103,68],[154,136,110],[143,98,65],[158,126,89]][style];
      const glass=[41+56*v,72+62*v,88+67*v];
      const ceiling=v>.80, jamb=u<.12+.035*style;
      let shade=jamb?.70:ceiling?.83:1;
      if(v<.12 || u>.91) shade*=.68;
      // Partition, desk, monitor and overhead strip sit behind the outer glazing.
      if(style!==2 && Math.abs(u-(style===1?.33:.72))<.018) shade*=.48;
      const desk=style%2===0?u:1-u;
      if(style<2) {
        if(desk>.12 && desk<.74 && v<.23) shade*=.55;
        if(desk>.28 && desk<.54 && v>.24 && v<.38) shade*=.42;
      } else if(style===2) {
        if(u>.62 && v<.54 && (v%.15<.026 || u<.65)) shade*=.48;
        if(u<.40 && v<.28) shade*=.62;
      } else if(v>.56 && v<.79 && v%.062<.023) shade*=.65;
      if(v>.86 && v<.91 && u>.25 && u<.81) shade=lit?1.45:.94;
      if(v<.035 || v>.97 || Math.abs(v-.795)<.014) shade*=.46;
      const sheen=.045*Math.sin(5*u-4*v+style)+.10*Number(u-.73*v>.21);
      return glass.map((value,c)=>lit ?
        (base[c]+glow*[102,94,78][c])*shade+value*.09 :
        value*(.53+.40*shade+sheen));
    });
    const glass=new T.MeshBasicMaterial({name:'Kaca dan interior',map:atlas});
    // A single draw per building. Changing intensity never moves a vertex or a UV.
    glass.userData.night={value:0};
    glass.onBeforeCompile=shader=>{
      shader.uniforms.night=glass.userData.night;
      shader.vertexShader='attribute float roomLight; varying vec2 glazing;\n'+shader.vertexShader
        .replace('#include <project_vertex>',`#include <project_vertex>
          float angle = abs(dot(normalize(normalMatrix * normal), normalize(mvPosition.xyz)));
          glazing = vec2(roomLight, pow(1.0 - clamp(angle,0.0,1.0), 3.0));`);
      shader.fragmentShader='uniform float night; varying vec2 glazing;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',`
          vec3 unlit = texture2D(map, vMapUv).rgb;
          vec3 lit = texture2D(map, vMapUv + vec2(0.0,0.5)).rgb;
          unlit*=1.0-.87*night;
          vec3 reflection=vec3(.46,.67,.75)*(1.0-.93*night);
          diffuseColor.rgb=mix(mix(unlit,lit,glazing.x),reflection,glazing.y*.64);`);
    };
    const materials={light:wall('#d7d7ce'),dark:wall('#425664'),sand:wall('#c7ab89'),glass};
    facadeCache.set(k,materials);return materials;
  }

  function glazedFacade(k,parent,w,d,h,floors,service=false) {
    const T=k.THREE,positions=[],uv=[],indices=[],levels=[],rooms=[];
    const random=seeded(Math.round(w*10000+d*100+h*10)),pitch=h/floors;
    for(let side=0;side<4;side++) {
      const front=side%2===0,sign=side===0 || side===3?1:-1;
      const span=front?w:d,depth=(front?d:w)/2+.012;
      const columns=Math.max(3,Math.round(span/(service?.32:.30))),cell=span/columns;
      const point=(along,y)=>front?[sign*along,y,sign*depth]:[sign*depth,y,-sign*along];
      for(let f=0;f<floors;f++) {
        const bottom=(f+(service?.41:.12))*pitch,top=(f+(service?.82:.84))*pitch;
        const occupied=.24+random()*.39;
        for(let col=0;col<columns;) {
          // Neighbouring panes may share an office, but never span a corner or floor.
          const count=Math.min(columns-col,1+Math.floor(random()**1.35*3));
          const period=94+random()*190,phase=random()*period;
          const room={start:levels.length,count:4*count,period,phase,on:period*occupied,
            peak:.63+random()*.36,fade:.16+random()*.34};
          rooms.push(room);
          const level=roomBrightness(room,0);
          for(let i=0;i<count;i++,col++) {
            const start=-span/2+col*cell,x1=start+.042*cell,x2=start+.958*cell;
            const index=levels.length;
            positions.push(...point(x1,bottom),...point(x2,bottom),...point(x2,top),...point(x1,top));
            indices.push(index,index+1,index+2,index,index+2,index+3);
            const style=Math.floor(random()*4),u=(style%2)*.5,v=Math.floor(style/2)*.25;
            uv.push(u+.006,v+.005,u+.494,v+.005,u+.494,v+.245,u+.006,v+.245);
            levels.push(level,level,level,level);
          }
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(indices);geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    geo.setAttribute('roomLight',new T.Float32BufferAttribute(levels,1).setUsage(T.DynamicDrawUsage));
    const glass=new T.Mesh(geo,facadeMaterials(k).glass);
    glass.name='Kaca fasad';glass.userData.pbr=true;glass.userData.rooms=rooms;parent.add(glass);
  }

  function roomBrightness(room,time) {
    const t=(time+room.phase)%room.period;
    const x=range(Math.min(t,room.on-t),0,room.fade);
    return Math.fround(room.peak*x*x*(3-2*x));
  }

  function createWindowLights(root) {
    const facades=[];
    root.traverse(node=>{
      if(node.userData.rooms) facades.push({rooms:node.userData.rooms,levels:node.geometry.attributes.roomLight});
    });
    // Absolute time also lets the film scrub backwards without replaying events.
    function update(time) {
      for(const {rooms,levels} of facades) {
        let changed=false;
        for(const room of rooms) {
          const level=roomBrightness(room,time);
          if(level===levels.array[room.start]) continue;
          levels.array.fill(level,room.start,room.start+room.count);
          changed=true;
        }
        if(changed) levels.needsUpdate=true;
      }
    }
    function change(time,instant) {
      for(const {rooms,levels} of facades) for(const room of rooms) {
        if(Math.random()>.14) continue;
        const lit=levels.array[room.start]>0;
        const opposite=lit?(room.on+room.period)/2:room.on/2;
        const edge=lit?room.on-room.fade:0;
        const target=instant?opposite:edge-Math.random()*2.2;
        room.phase=(target-time%room.period+2*room.period)%room.period;
      }
      update(time);
    }
    return {update,change};
  }

  // Local lamp positions are collected once after the island layout is scaled.
  // Negative radii describe a pool of light on the ground.
  function lampAt(group,x,y,z,radius,color='#ffbd68') {
    (group.userData.lamps??=[]).push([x,y,z,radius,color]);
  }

  // Ribbon windows wrap all four elevations. The flagship has a red stair core and radio roof.
  function officeBlock(k,parent,w,d,h,floors,style) {
    const landmark=style==='landmark',light=style==='light',sand=style==='sand';
    const roof='#505c62',red='#a33f36',pitch=h/floors;
    const trim=light?'#e3e5df':sand?'#d2b690':landmark?'#adbbbd':'#728991';
    const body=k.box(parent,trim,0,h/2,0,w,h,d);
    body.material=facadeMaterials(k)[landmark?'dark':style];
    body.userData.pbr=true;body.castShadow=body.receiveShadow=true;
    glazedFacade(k,parent,w,d,h,floors);
    // Recessed glass between slab edges, with a different sunshade depth on each block.
    const lip=light?.15:sand?.105:.055;
    for(let floor=0;floor<floors;floor++) {
      const y=floor*pitch;
      k.box(parent,'#314552',0,y+.026,0,w+.05,.052,d+.05);
      k.box(parent,trim,0,y+pitch*.927,0,w+lip,light?.067:.034,d+lip);
    }
    for(const side of [-1,1]) {
      for(const face of [true,false]) {
        const span=face?w:d,depth=(face?d:w)/2,cols=Math.max(3,Math.round(span/.30));
        for(let col=0;col<=cols;col++) {
          const corner=col===0||col===cols;
          if(!corner && col%2 && !sand) continue;
          const projection=sand?.125:landmark?.086:.058;
          const x=span*(col/cols-.5),front=side*(depth+projection*.39);
          const width=corner?.058:sand?.039:.027;
          k.box(parent,trim,face?x:front,h*.5,face?front:x,face?width:projection,h,face?projection:width);
        }
      }
    }
    const parapet=landmark?red:trim;
    k.box(parent,roof,0,h+.012,0,w+.05,.055,d+.05);
    for(const side of [-1,1]) {
      k.box(parent,parapet,0,h+.07,side*d/2,w+.065,.14,.06);
      k.box(parent,parapet,side*w/2,h+.07,0,.06,.14,d-.06);
    }
    // Lift overrun and louvred plant room.
    const plantH=light?.38:.26;
    k.box(parent,'#758289',-.19*w,h+plantH/2,-.18*d,w*.31,plantH,d*.29);
    k.box(parent,'#b3bec1',-.19*w,h+plantH,-.18*d,w*.34,.034,d*.32);
    for(let j=0;j<4;j++) k.box(parent,'#354852',-.19*w,h+.081+j*.037,-.033*d,w*.22,.018,.012);
    for(const x of [.12,.31]) {
      k.box(parent,'#a5aeb0',x*w,h+.089,.12*d,.16*w,.105,.19*d);
      k.cyl(parent,'#414c51',x*w,h+.149,.12*d,.056*w,.056*w,.021,12);
      for(const offset of [-.032,0,.032]) k.box(parent,'#acb5b3',(x+offset)*w,h+.165,.12*d,.009,.012,.078*w);
    }
    const entryX=.18*w,entryZ=d*.5+.13;
    k.box(parent,landmark?red:trim,entryX,.35*pitch,d*.5+.033,.23*w,.70*pitch,.055);
    k.box(parent,'#294451',entryX,.31*pitch,d*.5+.067,.19*w,.62*pitch,.029);
    k.box(parent,'#cbd3cc',entryX,.31*pitch,d*.5+.086,.013,.60*pitch,.009);
    k.box(parent,'#394853',entryX,pitch*.80,entryZ,w*.41,.048,.36);
    k.box(parent,'#ffdaa7',entryX,pitch*.80,entryZ+.182,w*.36,.015,.01);
    for(const side of [-1,1]) k.cyl(parent,'#929a98',entryX+side*w*.17,pitch*.39,entryZ+.10,.016,.016,pitch*.78,8);
    for(let i=0;i<3;i++) k.box(parent,'#899190',entryX,.016*(3-i),entryZ+i*.053,w*.32,.03,.12);

    lampAt(parent,entryX,pitch*.8,entryZ+.20,.32);
    lampAt(parent,entryX,.012,entryZ+.39,-.68);
    if(landmark) {
      lampAt(parent,w*.32,h+1.06,d*.20,.27,'#ff6044');
      k.box(parent,red,w*.48,h*.52,-d*.28,w*.18,h*1.04,d*.44);
      for(let floor=1;floor<floors;floor++) {
        k.box(parent,'#833f3c',w*.575,pitch*floor,-d*.28,.017,.036,d*.43);
        for(let vent=0;vent<3;vent++) k.box(parent,'#e1b6a1',w*.576,pitch*(floor+.20)+vent*.025,-d*.28,.019,.010,d*.18);
      }
      k.box(parent,roof,w*.48,h*1.04+.028,-d*.28,w*.19,.056,d*.45);
      for(const [x,z,r] of [[-.24,-.15,.10],[.22,-.22,.083]]) {
        k.cyl(parent,roof,x*w,h+.26,z*d,r*.63,r*.63,.25);
        k.gem(parent,'#d3d8da',x*w,h+.43,z*d,r*w,r*w,r*w,1);
      }
      k.beam(parent,'#56616a',[w*.32,h+.12,d*.20],[w*.32,h+1.05,d*.20],.025);
      k.box(parent,'#d6dada',w*.32,h+.70,d*.20,.071,.32,.08);
    }
  }

  function office(k) {
    const {group,box,cyl,gem} = k;
    const root=group('Gedung perkantoran'), g=group('Fasad kantor',root);
    k.pad(g,0,0,5.2,4.65,.22,.22);
    const building=group('Badan kantor',g);building.position.set(0,.22,-.16);
    officeBlock(k,building,3.48,2.90,4.80,6,'dark');
    const street=group('Trotoar dan taman',root);
    tree(k,street,-2.12,.22,1.58,.67,false,.4);
    for (const x of [-.94,.94]) {
      box(street,P.slate,x,.31,1.79,.44,.19,.42);
      gem(street,P.leaf,x,.52,1.79,.23,.21,.23);
    }
    cyl(street,P.slate,2.15,1.07,1.90,.055,.038,1.70,8);
    cyl(street,P.slate,2.15,.30,1.90,.13,.08,.16);
    box(street,P.cream,2.15,1.99,1.90,.21,.24,.21);
    cyl(street,P.navy,2.15,2.16,1.90,.18,.04,.14,4);
    lampAt(street,2.15,1.99,2.02,.61);
    return k.tag(root,'gedung-kantor');
  }

  function coast(a) {
    const bay=.24*Math.max(0,-Math.cos(a))**8*Math.exp(-(((Math.sin(a)+.04)/.34)**2));
    return 1+.040*Math.sin(3*a+.55)+.034*Math.sin(5*a-.5)+.019*Math.cos(9*a+.7)-bay;
  }
  function landHeight(x,z) {
    if(inPolygon(x,z,excavation)) return -.44;
    if(inPolygon(x,z,apron)) return .735;
    const a=Math.atan2(z/15,x/22), r=Math.hypot(x/22,z/15)/coast(a);
    const hill=4.05*Math.exp(-(((x-10.2)/9.0)**2+((z+8.4)/5.4)**2)*.90)*range(x,2.5,7.3);
    const fade=range(-z,0,4);
    return (.79+hill*fade)*(1-range(r,.89,1.015));
  }
  function terrain(k,root,rng) {
    const g=k.group('Pantai dan perbukitan',root), rings=[], count=96, tris=[];
    const bands=[.08,.17,.26,.35,.44,.53,.62,.71,.79,.85,.89,.92,.95,.978,1.005,1.023,1.041,1.073,1.12,1.21];
    for (let j=0;j<bands.length;j++) {
      const ring=[];
      for (let i=0;i<count;i++) {
        const a=tau*(i+(j%2)*.43+(rng()-.5)*.28)/count;
        const r=(bands[j]+(rng()-.5)*(j<10?.019:.006))*coast(a);
        const x=22*r*Math.cos(a), z=15*r*Math.sin(a);
        ring.push([x,inPolygon(x,z,excavation)?-.44:bands[j]>1.01 ? .007+.004*(bands.length-j) : landHeight(x,z),z]);
      }
      rings.push(ring);
    }
    const grass=['#88a66b','#8aa86d','#86a469','#8eab70'];
    const hill=['#82a263','#77985c','#8fa96b','#88a564'];
    const sand=['#e9cc9a','#eed5a8','#f2daae'];
    function tri(a,b,c,palette) { tris.push([a,b,c,palette[Math.floor(rng()*palette.length)]]); }
    for (let i=0;i<count;i++) {
      const n=(i+1)%count;
      tri([0,.79,0],rings[0][n],rings[0][i],grass);
      for (let j=1;j<rings.length;j++) {
        const a=rings[j-1][i],b=rings[j-1][n],c=rings[j][i],d=rings[j][n];
        const palette= j===19 ? ['#539ba8','#559ca9'] : j===18 ? ['#67b0b3','#68afb2'] : j===17 ? ['#8ac7c2','#8fc8c3'] : j===16 ? ['#a7d9cd','#a2d3ca'] :
          j===15 ? ['#c0e3d6','#c9e7df'] : j>=12 ? sand : a[1]>1.2 ? hill : grass;
        if(j>=12 && [a,b,c,d].some(p=>p[1]<-.20)) continue;
        tri(a,b,c,palette); tri(b,d,c,palette);
      }
    }
    for(let i=0;i<145;i++) {
      const a=rng()*tau, span=.010+rng()*.059,base=1.012+rng()*.058;
      const point=(t,offset)=>{const r=coast(t)*(base+offset);return [22*r*Math.cos(t),.043,15*r*Math.sin(t)];};
      const p=point(a,0),q=point(a+span*.52,-.0035),s=point(a+span*.52,.002),e=point(a+span,0);
      if(!inPolygon(p[0],p[2],excavation) && !inPolygon(p[0],p[2],apron)) tris.push([p,q,s,'#e3f0de'],[s,q,e,'#cee9dc']);
    }
    k.faces(g,tris);
  }

  function strip(k,g,path,width,y,color) {
    const tris=[];
    const edges=path.map(([x,z],i)=>{
      const prev=path[Math.max(0,i-1)], next=path[Math.min(path.length-1,i+1)];
      const dx=next[0]-prev[0],dz=next[1]-prev[1],len=Math.hypot(dx,dz);
      return [[x-dz/len*width/2,y,z+dx/len*width/2],[x+dz/len*width/2,y,z-dx/len*width/2]];
    });
    for(let i=1;i<edges.length;i++) {
      const [a,b]=edges[i-1],[c,d]=edges[i];
      tris.push([a,c,b,color],[b,c,d,color]);
    }
    // Winding depends on the chosen left edge; keep the road surface facing upward.
    tris.forEach(t=>{const [a,b,c]=t;if((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])<0) [t[1],t[2]]=[t[2],t[1]];});
    k.faces(g,tris);
  }
  function roads(k,root) {
    const g=k.group('Jalan pesisir',root);
    const paths=[
      [[-5.1,1.25],[-2.2,1.55],[.15,2.1],[2.7,2.65],[5.2,2.65],[8.8,2.65],[10,2.3],[10.7,1.1],[11,-.35],[12,-1.12],[16,-1.12]],
      [[6,2.65],[6,8.7],[6.6,9.75],[8,10.05],[12,9.9]],
    ];
    for(const p of paths) {strip(k,g,p,1.23,.843,'#eeebe6');strip(k,g,p,.99,.853,'#deded9');}
    for(const [x,z] of [trafficRoad[0],trafficRoad.at(-1)]) {
      k.cyl(g,'#eeebe6',x,.842,z,.79,.79,.012,24);
      k.cyl(g,'#deded9',x,.851,z,.73,.73,.012,24);
    }
  }

  const trafficRoad=[[-4.40,1.32],[-2.2,1.55],[.15,2.1],[2.31,2.57]];
  function trafficCircuit(T) {
    const edge=(i,along,side)=>{
      const a=trafficRoad[Math.max(i-1,0)],b=trafficRoad[Math.min(i+1,trafficRoad.length-1)];
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
      const [x,z]=trafficRoad[i];
      return new T.Vector3((x+along*dx-side*dz)*siteScale,.858,(z+along*dz+side*dx)*siteScale);
    };
    const points=[],last=trafficRoad.length-1;
    for(const sign of [1,-1]) {
      const from=sign===1?0:last,to=last-from;
      for(let i=from;i!==to;i+=sign) points.push(edge(i,0,sign*(i===from?.44:.235)));
      for(let j=0;j<8;j++) {
        const angle=Math.PI*j/8;
        points.push(edge(to,sign*.44*Math.sin(angle),sign*.44*Math.cos(angle)));
      }
    }
    return new T.CatmullRomCurve3(points,true);
  }

  function panel(k,g,x,y,z,w,d) {
    const frame=k.box(g,'#c4d3d8',x,y,z,w,.075,d);
    const tilt=.17;
    frame.rotation.x=-tilt;
    function slab(c,dx,dz,sw,sd,h) {
      const m=k.box(g,c,x+dx,y+.05+h-dz*(-Math.sin(tilt)),z+dz*Math.cos(tilt),sw,.018,sd);
      m.rotation.x=-tilt;
    }
    slab(P.navy,0,0,w-.07,d-.07,0);
    for(let i=1;i<8;i++) slab('#6c94ad',(i/8-.5)*(w-.08),0,.018,d-.075,.014);
    for(let i=1;i<3;i++) slab('#81a5bc',0,(i/3-.5)*(d-.08),w-.075,.014,.014);
  }
  function meshBuilder(T) {
    const pos=[],norm=[],uv=[],idx=[];
    function quad(p0,p1,p2,p3,u0,u1,u2,u3,n) {
      if(!n) {
        const ax=p1[0]-p0[0],ay=p1[1]-p0[1],az=p1[2]-p0[2],bx=p3[0]-p0[0],by=p3[1]-p0[1],bz=p3[2]-p0[2];
        let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz);
        if(l<1e-11) {
          const cx=p2[0]-p1[0],cy=p2[1]-p1[1],cz=p2[2]-p1[2];
          nx=ay*cz-az*cy;ny=az*cx-ax*cz;nz=ax*cy-ay*cx;l=Math.hypot(nx,ny,nz);
        }
        if(l<1e-11) return;
        n=[nx/l,ny/l,nz/l];
      }
      const b=pos.length/3;
      pos.push(...p0,...p1,...p2,...p3);norm.push(...n,...n,...n,...n);
      uv.push(...u0,...u1,...u2,...u3);idx.push(b,b+1,b+2,b,b+2,b+3);
    }
    function box(cx,cy,cz,sx,sy,sz,uvR=[0,0,1,1],opts={}) {
      const hx=sx*.5,hy=sy*.5,hz=sz*.5,ts=opts.topScale||[1,1],to=opts.topOffset||[0,0];
      const tx=hx*ts[0],tz=hz*ts[1];
      const pts=[[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz],[-tx+to[0],hy,-tz+to[1]],[tx+to[0],hy,-tz+to[1]],[tx+to[0],hy,tz+to[1]],[-tx+to[0],hy,tz+to[1]]];
      const rx=opts.rotX||0,ry=opts.rotY||0,rz=opts.rotZ||0;
      for(const p of pts) {
        if(rx){const c=Math.cos(rx),s=Math.sin(rx),y=p[1]*c-p[2]*s;p[2]=p[1]*s+p[2]*c;p[1]=y;}
        if(rz){const c=Math.cos(rz),s=Math.sin(rz),x=p[0]*c-p[1]*s;p[1]=p[0]*s+p[1]*c;p[0]=x;}
        if(ry){const c=Math.cos(ry),s=Math.sin(ry),x=p[0]*c+p[2]*s;p[2]=-p[0]*s+p[2]*c;p[0]=x;}
        p[0]+=cx;p[1]+=cy;p[2]+=cz;
      }
      const [u0,v0,u1,v1]=uvR,[tu0,tv0,tu1,tv1]=opts.topUv||uvR;
      for(const [i0,i1,i2,i3] of [[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4]]) quad(pts[i0],pts[i1],pts[i2],pts[i3],[u0,v1],[u1,v1],[u1,v0],[u0,v0]);
      quad(pts[7],pts[6],pts[5],pts[4],[tu0,tv1],[tu1,tv1],[tu1,tv0],[tu0,tv0]);
      if(!opts.skipBottom) quad(pts[0],pts[1],pts[2],pts[3],[u0,v1],[u1,v1],[u1,v0],[u0,v0]);
    }
    function cyl(p0,p1,r0,r1=r0,segs=12,uvR=[0,0,1,1],scaleZ=1,caps=true) {
      const ax=p1[0]-p0[0],ay=p1[1]-p0[1],az=p1[2]-p0[2],len=Math.hypot(ax,ay,az);
      if(len<1e-8) return;
      const wx=ax/len,wy=ay/len,wz=az/len,vert=Math.abs(wy)>=.92;
      let ux=vert?wy:wz,uy=vert?-wx:0,uz=vert?0:-wx,ul=Math.hypot(ux,uy,uz);ux/=ul;uy/=ul;uz/=ul;
      const vx=wy*uz-wz*uy,vy=wz*ux-wx*uz,vz=wx*uy-wy*ux;
      const [u0,v0,u1,v1]=uvR,slope=(r0-r1)/len,base=pos.length/3;
      for(let j=0;j<2;j++) {
        const c=j?p1:p0,rad=j?r1:r0,vv=j?v0:v1;
        for(let i=0;i<=segs;i++) {
          const ang=i/segs*tau,ca=Math.cos(ang),sa=Math.sin(ang),sz=sa*scaleZ;
          pos.push(c[0]+rad*(ca*ux+sz*vx),c[1]+rad*(ca*uy+sz*vy),c[2]+rad*(ca*uz+sz*vz));
          const nrx=ca*ux+(sa/scaleZ)*vx,nry=ca*uy+(sa/scaleZ)*vy,nrz=ca*uz+(sa/scaleZ)*vz;
          let nx=nrx+slope*wx,ny=nry+slope*wy,nz=nrz+slope*wz,nl=Math.hypot(nx,ny,nz)||1;
          norm.push(nx/nl,ny/nl,nz/nl);uv.push(u0+(i/segs)*(u1-u0),vv);
        }
      }
      const st=segs+1;
      for(let i=0;i<segs;i++) {const a=base+i,b=a+1,c=a+st+1,d=a+st;idx.push(a,b,c,a,c,d);}
      if(caps) {
        const um=(u0+u1)*.5,vm=(v0+v1)*.5;
        for(const [end,c,rad,sgn] of [[0,p0,r0,-1],[1,p1,r1,1]]) if(rad>1e-5) {
          const ci=pos.length/3;pos.push(...c);norm.push(sgn*wx,sgn*wy,sgn*wz);uv.push(um,vm);
          const rb=pos.length/3;
          for(let i=0;i<=segs;i++) {
            const ang=i/segs*tau,ca=Math.cos(ang),sa=Math.sin(ang)*scaleZ;
            pos.push(c[0]+rad*(ca*ux+sa*vx),c[1]+rad*(ca*uy+sa*vy),c[2]+rad*(ca*uz+sa*vz));
            norm.push(sgn*wx,sgn*wy,sgn*wz);uv.push(um,vm);
          }
          for(let i=0;i<segs;i++) idx.push(ci,rb+(end?i:i+1),rb+(end?i+1:i));
        }
      }
    }
    function sphere(cx,cy,cz,rx,ry,rz,us=14,vs=9,uvR=[0,0,1,1]) {
      const [u0,v0,u1,v1]=uvR,base=pos.length/3;
      for(let j=0;j<=vs;j++) {
        const tv=j/vs,phi=tv*Math.PI,sp=Math.sin(phi),cp=Math.cos(phi);
        for(let i=0;i<=us;i++) {
          const tu=i/us,th=tu*tau,lx=sp*Math.cos(th),ly=cp,lz=sp*Math.sin(th);
          pos.push(cx+rx*lx,cy+ry*ly,cz+rz*lz);
          const nx=lx/rx,ny=ly/ry,nz=lz/rz,nl=Math.hypot(nx,ny,nz)||1;
          norm.push(nx/nl,ny/nl,nz/nl);uv.push(u0+tu*(u1-u0),v0+tv*(v1-v0));
        }
      }
      const st=us+1;
      for(let j=0;j<vs;j++) for(let i=0;i<us;i++) {const a=base+j*st+i;idx.push(a,a+1,a+st,a+1,a+st+1,a+st);}
    }
    function torus(cx,cy,cz,R,r,ms=14,ns=7,axis='z',uvR=[0,0,1,1]) {
      const [u0,v0,u1,v1]=uvR,base=pos.length/3;
      for(let i=0;i<=ms;i++) {
        const tu=i/ms,a=tu*tau,ca=Math.cos(a),sa=Math.sin(a);
        for(let j=0;j<=ns;j++) {
          const tv=j/ns,b=tv*tau,cb=Math.cos(b),sb=Math.sin(b),rr=R+r*cb;
          let px=rr*ca,py=rr*sa,pz=r*sb,nx=cb*ca,ny=cb*sa,nz=sb;
          if(axis==='y'){[py,pz]=[pz,-py];[ny,nz]=[nz,-ny];}
          pos.push(cx+px,cy+py,cz+pz);norm.push(nx,ny,nz);
          uv.push(u0+tu*(u1-u0),v0+tv*(v1-v0));
        }
      }
      const st=ns+1;
      for(let i=0;i<ms;i++) for(let j=0;j<ns;j++) {const a=base+i*st+j,b=a+st;idx.push(a,b,b+1,a,b+1,a+1);}
    }
    function mesh(parentGroup,mat,name) {
      if(!idx.length) return null;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(idx);
      const m=new T.Mesh(geo,mat);
      m.name=name;m.castShadow=m.receiveShadow=true;m.userData.pbr=true;
      parentGroup.add(m);return m;
    }
    return {pos,norm,uv,idx,quad,box,cyl,sphere,torus,mesh};
  }

  function dataTexture(T,w,h,fill,srgb) {
    const data=new Uint8Array(w*h*4);fill(data,w,h);
    const tex=new T.DataTexture(data,w,h);
    tex.flipY=false;tex.colorSpace=srgb?T.SRGBColorSpace:T.LinearSRGBColorSpace;
    tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
  }

  function canvasTexture(T,w,h,drawFn) {
    if(typeof document==='undefined') return dataTexture(T,16,16,d=>d.fill(220),true);
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    drawFn(cv.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(cv);
    tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;
    tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
  }

  // One paint atlas and one cabinet geometry for the entire storage yard.
  function batteryPaint(T) {
    return canvasTexture(T,1024,512,ctx=>{
      const navy='#123757',blue='#1666ac',cyan='#15b2d4',white='#e8edee';
      function rect(color,...bounds) { ctx.fillStyle=color;ctx.fillRect(...bounds); }
      function path(color,...points) {
        ctx.fillStyle=color;ctx.beginPath();
        for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
        ctx.closePath();ctx.fill();
      }
      function label(color,str,x,y,size) {
        ctx.fillStyle=color;ctx.font='bold '+size+'px Arial,sans-serif';ctx.fillText(str,x,y);
      }
      function hazard(x,y) {
        ctx.save();ctx.translate(x,y);
        path('#172834',0,-21,23,19,-23,19);
        path('#ffd342',0,-16,18,16,-18,16);
        path('#172834',2,-10,-7,5,0,4,-3,14,8,-1,1,0);
        ctx.restore();
      }
      rect(white,0,0,1024,512);
      // Door skins and the blue skirt wrap across the four gasketed rack bays.
      rect(navy,0,191,650,85);
      path(blue,0,181,348,181,531,110,650,110,650,225,0,225);
      path(cyan,0,178,344,178,531,107,650,107,650,117,531,117,344,188,0,188);
      rect(navy,38,74,83,48);rect(navy,121,87,7,22);
      rect(white,44,80,71,36);
      for(let i=0;i<3;i++)rect(i===2?cyan:blue,48+22*i,84,19,28);
      label(navy,'BESS',220,127,74);
      for(let j=0;j<4;j++) {
        const x=10+j*158;
        for(let i=0;i<5;i++) {
          rect('#091d30',x+22,207+i*7,113,5);
          rect('#406288',x+22,207+i*7,113,1);
        }
        for(const y of [13,249])for(const dx of [8,144])rect('#899aa8',x+dx,y,4,4);
      }
      hazard(548,65);
      // Equipment bay with a service display and recessed emergency stop.
      rect('#d7dfe1',658,4,206,260);
      rect(navy,676,27,102,68);rect('#19778c',683,35,88,38);
      label('#e6faff','BMS',693,62,25);
      for(let i=0;i<4;i++)rect(i===0?'#48ffc6':'#95a5b7',686+i*21,80,11,7);
      hazard(820,56);
      rect('#ffc93e',796,102,50,48);rect('#22313c',677,166,168,76);
      for(let i=0;i<8;i++)rect('#647481',681,169+i*9,160,4);
      // Swatches for unprinted metal, trim and gaskets.
      ['#e7edef','#172c40','#778994','#b2c0c7','#115195','#e73e33','#57ffca','#ffc738'].forEach((t,i)=>
        rect(t,880+(i%2)*70,Math.floor(i/2)*64,68,62));
      // Recessed cooling fans. Rings and radial wires stay readable with mipmaps.
      ctx.save();ctx.translate(120,392);
      function disk(r,color) {
        ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fillStyle=color;ctx.fill();
      }
      disk(115,'#9eabb2');disk(109,'#172834');
      for(let i=0;i<7;i++) {
        path('#5b7079',0,0,25,-52,66,-69,90,-32,40,-26);
        ctx.rotate(tau/7);
      }
      ctx.strokeStyle='#122230';ctx.lineWidth=4;
      for(let r=30;r<100;r+=11){ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();}
      for(let i=0;i<8;i++){rect('#85949a',-2,0,4,106);ctx.rotate(tau/8);}
      disk(23,'#9faeb4');disk(17,'#465760');ctx.restore();
      // Short end ventilation and a separate maintenance door on the cable side.
      for(let i=0;i<2;i++) {
        const x=250+i*296;
        rect('#ced8dd',x,282,280,218);rect(navy,x,282,280,49);
        label('#f5fafc','BESS',x+15,318,34);
        for(let j=0;j<3;j++)rect(j===2?cyan:'#4078b4',x+213+j*16,296,11,21);
        if(i) {hazard(x+140,387);rect(navy,x+10,416,260,6);}
        const top=i?443:342;
        rect('#233540',x+12,top,256,488-top);
        for(let y=top+4;y<485;y+=10)rect('#657883',x+15,y,250,4);
      }
      // Unlit meter gradient, with a narrow bright leading edge.
      const glow=ctx.createLinearGradient(850,0,1010,0);
      glow.addColorStop(0,'#0062fa');glow.addColorStop(.77,'#0095ff');
      glow.addColorStop(.96,'#32d1ff');glow.addColorStop(1,'#a9faff');
      rect(glow,846,300,178,128);
    });
  }

  function storageCabinet(T,parent) {
    const b=meshBuilder(T),led=meshBuilder(T),map=batteryPaint(T);
    map.anisotropy=4;
    const uv=(x,y,w,h)=>[x/1024,y/512,(x+w)/1024,(y+h)/512];
    const [white,dark,steel,alloy,blue,red,green,yellow]=Array.from({length:8},
      (_,i)=>uv(900+i%2*70,19+Math.floor(i/2)*64,24,24));
    const box=(t,...args)=>b.box(...args,t);
    function decal(builder,a,c,d,e,[u,v,s,t]) {
      builder.quad(a,c,d,e,[u,t],[s,t],[s,v],[u,v]);
    }
    function front(x,y,z,w,h,paint) {
      decal(b,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],paint);
    }
    // Raised steel skid, recessed shell and corner castings.
    box(dark,0,.174,0,1.80,.081,.824);
    box(white,0,.558,0,1.76,.692,.824);
    box(steel,0,.208,0,1.82,.023,.87);
    box(dark,0,.492,.415,1.76,.568,.023);
    for(const s of [-1,1]) {
      for(const u of [-1,1]) {
        box(alloy,s*.889,.55,u*.409,.051,.735,.06);
        for(const y of [.168,.914]) {
          box(steel,s*.889,y,u*.408,.065,.065,.072);
          box(dark,s*.889,y,u*.445,.032,.022,.004);
        }
      }
      // Recessed end grilles, lightning placard and door latch.
      box(dark,s*.884,.55,0,.026,.622,.766);
      box(white,s*.900,.55,0,.018,.605,.747);
      const x=s*.911,z=s*.367;
      decal(b,[x,.255,z],[x,.255,-z],[x,.845,-z],[x,.845,z],uv(s>0?251:547,283,278,216));
      box(steel,s*.919,.356,0,.024,.038,.715);
      if(s<0)box(dark,x-.009,.539,-.301,.018,.10,.022);
    }
    for(let j=0;j<4;j++) {
      const left=-.868+j*.315,hinge=j%2?1:-1;
      box(white,left+.153,.493,.43,.306,.543,.025);
      front(left,.222,.444,.306,.542,uv(11+j*158,5,154,250));
      const latch=left+.153-hinge*.123;
      box(dark,latch,.466,.45,.025,.112,.016);
      box(alloy,latch,.473,.46,.011,.076,.009);
      for(const y of [.30,.68])box(steel,left+.153+hinge*.147,y,.451,.023,.058,.018);
    }
    box(alloy,.631,.493,.43,.45,.543,.03);
    front(.406,.222,.446,.45,.542,uv(659,5,204,257));
    b.cyl([.763,.512,.448],[.763,.512,.48],.035,.038,10,red);
    box(green,.478,.595,.451,.025,.014,.01);
    box(blue,.631,.844,.42,.45,.122,.044);
    for(let j=0;j<5;j++)box(steel,.631,.805+.019*j,.444,.393,.007,.012);
    // Conduit gland at the height of the branch where it enters the left end.
    b.cyl([-.918,.20,0],[-.964,.20,0],.103,.103,12,dark);
    b.cyl([-.964,.20,0],[-.993,.20,0],.088,.077,12,steel);
    // Rear service panels.
    box(blue,0,.262,-.42,1.728,.08,.031);
    for(let j=0;j<4;j++) {
      const x=-.629+j*.419;
      box(steel,x,.575,-.418,.406,.522,.023);
      box(white,x,.575,-.431,.39,.508,.016);
      for(let i=-2;i<=2;i++)box(alloy,x+i*.064,.574,-.443,.019,.415,.012);
    }
    box(white,0,.913,0,1.757,.05,.87);
    for(const s of [-1,1]) {
      box(steel,-.236,.943,s*.272,1.213,.014,.211);
      for(let j=0;j<3;j++)box(white,-.631+j*.394,.957,s*.272,.373,.021,.19);
      const z=s*.205;
      b.box(.626,.963,z,.396,.065,.383,steel,{topUv:uv(4,276,232,232)});
    }
    // Aligned front and roof gauges. Only the blue ribbon changes length.
    const left=-.789,width=1.116,meter=uv(850,320,160,80);
    box(dark,-.237,.844,.416,1.237,.119,.046);
    box(dark,-.237,.948,0,1.211,.021,.269);
    box(dark,.389,.948,0,.065,.021,.132);
    decal(led,[0,.804,.442],[width,.804,.442],[width,.884,.442],[0,.884,.442],meter);
    decal(led,[0,.961,.104],[width,.961,.104],[width,.961,-.104],[0,.961,-.104],meter);
    for(let i=1;i<10;i++) {
      const x=left+i*width/10;
      box(dark,x,.844,.444,.012,.087,.006);
      box(dark,x,.963,0,.012,.006,.219);
    }
    for(const x of [-.65,-.45,.45,.65])box(yellow,x,.175,.417,.074,.024,.012);
    b.mesh(parent,new T.MeshStandardMaterial({name:'BESS · baja berlapis',map,roughness:.64,metalness:.09}),'Kabinet baterai');
    const strip=led.mesh(parent,new T.MeshBasicMaterial({name:'BESS · muatan biru',map,toneMapped:false}),'Indikator muatan');
    strip.position.x=left;strip.castShadow=strip.receiveShadow=false;
    strip.userData.charge=true;
    lampAt(parent,.478,.595,.462,.088,'#53ffcc');
  }


  // Point absorber inspired by the CorPower C4 silhouette. The local origin
  // stays at the waterline; only the float heaves above the mooring.
  function waveConverter(k,root) {
    const T=k.THREE,unit=k.tag(k.group('',root),'konverter-gelombang');
    const buoy=k.group('Pelampung WEC',unit);
    buoy.userData.motion='heave';
    const gold='#f5b31c',amber='#dc8011',navy='#11345a',steel='#a2b1b6';
    const paint=canvasTexture(T,768,384,c=>{
      c.scale(1.5,1.5);
      c.fillStyle='#ffb716';c.fillRect(0,0,512,256);
      c.fillStyle=navy;
      for(let j=0;j<6;j++) {
        const x=(j+.5)*512/6;
        c.beginPath();c.moveTo(x-39,219);
        c.bezierCurveTo(x-21,141,x+20,141,x+39,219);c.fill();
      }
      c.fillRect(0,212,512,44);
      c.textAlign='center';c.font='bold 22px Arial,sans-serif';
      for(let j=0;j<3;j++) {
        const x=256+(j-1)*512/3;
        c.fillText('WEC',x,136);
        c.lineWidth=2.6;c.strokeStyle=navy;
        c.beginPath();c.moveTo(x-21,144);
        c.bezierCurveTo(x-6,132,x+6,156,x+21,144);c.stroke();
      }
    });
    paint.anisotropy=4;
    const shell=meshBuilder(T),segments=36;
    const profile=[[-1.52,.22],[-1.28,.66],[-.88,.97],[-.43,1.13],[0,1.18],
      [.32,1.16],[.64,1.04],[1.18,.72],[1.73,.34],[1.86,.256],[2,.23],[3.15,.163],[3.21,.145]];
    const point=([y,r],u)=>[Math.sin(tau*(u-.5))*r,y,Math.cos(tau*(u-.5))*r];
    const tex=([y],u)=>[u,range(.79-y*.38,0,1)];
    for(let i=0;i<segments;i++) {
      const u=i/segments,v=(i+1)/segments;
      for(let j=1;j<profile.length;j++) {
        const a=profile[j-1],d=profile[j];
        shell.quad(point(a,u),point(a,v),point(d,v),point(d,u),tex(a,u),tex(a,v),tex(d,v),tex(d,u));
      }
    }
    const hull=shell.mesh(buoy,new T.MeshStandardMaterial({map:paint,roughness:.42,metalness:.06}),'Lambung pelampung');
    hull.castShadow=true;
    k.cyl(buoy,navy,0,-1.63,0,.145,.234,.24,16);
    k.cyl(unit,steel,0,-2.32,0,.085,.085,2.2,12);
    k.cyl(unit,navy,0,-3.48,0,.36,.27,.23,12);
    for(const [h,r] of [[1.18,.737],[1.89,.26],[1.97,.249],[3.195,.163]])
      k.cyl(buoy,amber,0,h,0,r,r-.011,.032,32);
    for(let i=0;i<12;i++) {
      const a=tau*i/12;
      k.box(buoy,steel,.732*Math.cos(a),1.18,.732*Math.sin(a),.055,.049,.045).rotation.y=-a;
    }
    // Ladder, outriggers and two rails around the service landing.
    k.box(buoy,amber,.961,1.064,0,.59,.066,.59);
    k.box(buoy,navy,.963,1.107,0,.55,.022,.536);
    for(const s of [-1,1]) {
      const z=s*.26;
      k.beam(buoy,gold,[1.14,.10,z],[1.25,1.05,z],.044);
      k.beam(buoy,amber,[1,.59,z],[1.24,1.05,z],.026);
      for(const x of [.76,1,1.245])k.cyl(buoy,navy,x,1.273,z,.014,.014,.37,6);
      for(const y of [1.285,1.455])k.beam(buoy,steel,[.76,y,z],[1.25,y,z],.013);
    }
    for(let j=0;j<8;j++) {
      const y=.055+j*.133;
      k.beam(buoy,gold,[1.20+.09*y,y,-.245],[1.20+.09*y,y,.245],.017);
    }
    k.cyl(buoy,navy,0,3.23,0,.145,.12,.06,18);
    k.cyl(buoy,steel,0,3.47,0,.036,.018,.47,8);
    k.beam(buoy,navy,[.112,3.22,0],[.112,3.86,0],.011);
    k.cyl(buoy,navy,0,3.42,0,.086,.086,.046,10);
    const beacon=k.cyl(buoy,gold,0,3.50,0,.074,.065,.123,10);
    beacon.material=new T.MeshBasicMaterial({color:'#fff4b5'});
    beacon.userData.pbr=true;
    // Broken arcs of foam spread at the water surface independently of the hull.
    const wake=k.group('Buih ombak',unit),foam=[],rand=seeded(354);
    wake.userData.motion='wake';
    for(let j=0;j<3;j++) for(let i=0;i<17;i++) {
      const angle=(i+rand()*.47)*tau/17,span=.11+rand()*.25;
      const r=1.15+.30*j+rand()*.14,w=(.042+rand()*.065)/(1+j);
      const p=(a,d)=>[Math.cos(a)*d,.073,Math.sin(a)*d*.97];
      let inner=p(angle,r),outer=inner;
      for(let n=1;n<=4;n++) {
        const f=n/4,a=angle+span*f,d=r+.03*Math.sin(3*a)+.04*f;
        const half=w*Math.sin(f*Math.PI),inside=p(a,d-half*.58),outside=p(a,d+half);
        if(n>1)foam.push([inner,inside,outer,'#acdfde']);
        if(n<4)foam.push([outer,inside,outside,j===2?'#89cdd4':'#e6fbf6']);
        inner=inside;outer=outside;
      }
    }
    const froth=k.faces(wake,foam);
    froth.userData.pbr=true;
    froth.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
    return unit;
  }

  // Fixed jacket at the former wave farm collection point. Bake the entire station as one mesh.
  function offshoreSubstation(k,root) {
    const g=k.group('Gardu lepas pantai',root);
    g.position.set(14.31,0,12.91);
    g.userData.siteAssembly=true;
    const {box,cyl,beam}=k;
    const yellow='#ffb41c',navy='#153957',steel='#9cafb9',blue='#16749b',white='#eef3ed';
    for(const side of [-1,1]) {
      const x=side*.71;
      for(const z of [-.47,.47]) {
        cyl(g,yellow,x,.12,z,.089,.069,1.21,8);
        cyl(g,navy,x,.095,z,.094,.094,.135,8);
        beam(g,yellow,[x,.14,z],[x,.68,-z],.028);
        beam(g,yellow,[x,.14,z],[-x,.68,z],.028);
      }
    }
    cyl(g,navy,0,.28,0,.165,.165,.8,10);
    cyl(g,steel,0,.12,0,.193,.193,.095,10);
    box(g,yellow,0,.714,0,1.97,.15,1.42);
    box(g,navy,0,.807,0,2.01,.052,1.46);
    // Switchgear building, roof vents and a navigation light.
    box(g,white,-.37,1.16,-.055,.91,.66,.95);
    box(g,blue,-.37,1.46,-.055,.93,.13,.97);
    box(g,white,-.37,1.552,-.055,1,.065,1.02);
    box(g,navy,-.83,1.113,.168,.02,.555,.29);
    box(g,steel,-.844,1.11,.168,.015,.52,.255);
    box(g,navy,-.855,1.206,.168,.016,.115,.168);
    for(let i=0;i<6;i++)box(g,steel,-.84,1.01+i*.052,-.217,.038,.029,.29);
    plantPlate(k,g,'OSS',-.37,1.225,.435,.565);
    for(const x of [-.61,-.25]) {
      box(g,steel,x,1.627,-.19,.28,.085,.32);
      cyl(g,navy,x,1.68,-.19,.102,.102,.029,10);
    }
    cyl(g,steel,-.72,1.855,.26,.026,.015,.55,8);
    cyl(g,'#e54932',-.72,2.145,.26,.043,.035,.075,8);
    lampAt(g,-.72,2.18,.26,.19,'#ff524b');
    lampAt(g,-.37,1.41,.47,.34,'#ffe3ae');
    // Open transformer bay with cooling fins and three insulated terminals.
    box(g,'#78908c',.48,1.06,.055,.58,.43,.55);
    for(let i=0;i<7;i++)box(g,P.slate,.24+i*.08,1.035,.055,.035,.33,.7);
    for(const x of [.29,.48,.67]) {
      cyl(g,P.wood,x,1.407,.08,.036,.024,.27,8);
      for(let i=0;i<3;i++)cyl(g,'#945140',x,1.32+i*.078,.08,.062,.042,.042,8);
      cyl(g,steel,x,1.56,.08,.022,.022,.07,6);
    }
    for(const side of [-1,1]) {
      const x=side*.95,z=side*.68;
      for(const px of [-.95,-.48,0,.48,.95])box(g,yellow,px,.95,z,.024,.24,.024);
      box(g,yellow,x,.95,0,.024,.24,.024);
      for(const y of [.95,1.07]) {
        box(g,yellow,0,y,z,1.92,.021,.021);
        box(g,yellow,x,y,0,.021,.021,1.36);
      }
    }
  }

  // Near-shore pair, staggered middle pair and the seaward point.
  const waveSites=[[12.02,14.49],[16.03,13.46],[13.36,15.08],[17.55,14.23],[14.97,15.53]];
  function waveFarm(k,root) {
    const farm=k.group('Ladang energi gelombang',root);
    const first=waveConverter(k,farm);
    // Bake once before cloning so all five installations share the same buffers.
    k.bake(first);
    waveSites.forEach(([x,z],i)=>{
      const unit=i===0?first:k.tag(first.clone(),'konverter-gelombang');
      if(i)farm.add(unit);
      // The two inshore floats sit on the higher band of shallow water.
      unit.position.set(x,i<2 ? .008 : -.092,z);
      unit.rotation.y=-.72+.06*Math.sin(i*2);
      unit.scale.setScalar(.44);
      unit.userData.waveDelay=(15.53-z)*.82+(x-14.97)*.13;
    });
  }

  function waveTracks(T,node,times,tracks) {
    const delay=node.parent.userData.waveDelay||0;
    const heave=node.userData.motion==='heave',values=[],rotations=[];
    const e=new T.Euler(),q=new T.Quaternion();
    for(const t of times) {
      // Integer harmonics close the loop exactly while giving successive swells different heights.
      const phase=tau*(t-delay)/workDuration,roll=Math.sin(5*phase),swell=Math.sin(7*phase+.58);
      if(heave) {
        values.push(.028*roll,.175*roll+.065*swell,.039*Math.cos(5*phase));
        e.set(.023*Math.cos(5*phase),0,.032*Math.cos(5*phase+.4)+.012*swell);
        rotations.push(...q.setFromEuler(e).toArray());
      } else {
        const r=1+.067*Math.cos(5*phase-.55)+.028*swell;
        values.push(r,1,r);
      }
    }
    tracks.push(new T.VectorKeyframeTrack(node.uuid+(heave?'.position':'.scale'),times,values));
    if(heave)tracks.push(new T.QuaternionKeyframeTrack(node.uuid+'.quaternion',times,rotations));
  }


  function solar(k,root) {
    const g=k.group('PLTS dan penyimpanan baterai',root);
    k.box(g,'#99a67e',-2.85,.80,7.3,12.1,.075,7.2);
    for(let row=0;row<5;row++) for(let col=0;col<3;col++) {
      const start=g.children.length;
      const x=-6.70+col*3.85,z=4.65+row*1.33;
      for(const dx of [-1.18,1.18]) k.box(g,P.slate,x+dx,1.04,z,.075,.45,.12);
      panel(k,g,x,1.29,z,3.62,1.08);
      k.take(g,start,'meja-panel-surya',x,.815,z);
    }
    const cabinet=k.group('BESS');
    k.pad(cabinet,0,0,1.98,1.17,.13,.13);
    storageCabinet(k.THREE,cabinet);
    for(let i=0;i<chargeTimes.length;i++) {
      const unit=k.tag(cabinet.clone(),'baterai-bess');
      unit.position.set(4.18,.805,4.63+i*1.32);
      unit.userData.bank=i;
      g.add(unit);
    }
    for(let i=0;i<2;i++) {
      const x=3.64+i*.85,z=11.33,start=g.children.length;
      k.pad(g,x,z,.77,.60,.925,.13);
      k.box(g,P.white,x,1.20,z,.61,.63,.48);
      k.box(g,P.blue,x,1.25,z+.25,.46,.40,.03);
      for(let j=0;j<3;j++) k.box(g,P.slate,x,1.12+j*.065,z+.27,.32,.023,.02);
      k.take(g,start,'inverter',x,.795,z);
    }
  }

  function parkedCar(k,parent,paint) {
    const car=k.tag(k.group('',parent),'mobil'),panels=[];
    const rubber='#252e37',trim='#3f5261',alloy='#ccd5db',sideGlass='#41677e';
    function quad(a,b,c,d,color,reverse=false) {
      if(reverse) panels.push([a,c,b,color],[a,d,c,color]);
      else panels.push([a,b,c,color],[a,c,d,color]);
    }
    const wheelX=[-.232,.233],wheelY=.067,archRadius=.078;
    const stations=[-.379,-.330,0,.333,.380];
    for(const x of wheelX) for(let i=0;i<=10;i++) stations.push(x-archRadius*Math.cos(i*Math.PI/10));
    stations.sort((a,b)=>a-b);
    // Transverse sections cut the arches into the body and narrow the bumpers at both ends.
    const sections=stations.map(x=>{
      const tip=range(Math.abs(x),.275,.38),w=.159-.028*tip;
      const axleDistance=Math.min(...wheelX.map(axle=>Math.abs(x-axle)));
      const bottom=axleDistance<=archRadius ? wheelY+Math.sqrt(Math.max(0,archRadius**2-axleDistance**2)) : .054;
      return {x,w,bottom,top:.172-.024*tip};
    });
    function point(s,y,z){return [s.x,y,z];}
    for(let i=1;i<sections.length;i++) {
      const a=sections[i-1],b=sections[i];
      for(const side of [-1,1]) {
        quad(point(a,a.bottom,side*a.w),point(b,b.bottom,side*b.w),point(b,b.top-.013,side*b.w),point(a,a.top-.013,side*a.w),paint,side<0);
        quad(point(a,a.top-.013,side*a.w),point(b,b.top-.013,side*b.w),point(b,b.top,side*(b.w-.014)),point(a,a.top,side*(a.w-.014)),paint,side<0);
      }
      quad(point(a,a.top,a.w-.014),point(b,b.top,b.w-.014),point(b,b.top,.014-b.w),point(a,a.top,.014-a.w),paint);
      quad(point(a,a.bottom,-a.w),point(b,b.bottom,-b.w),point(b,b.bottom,b.w),point(a,a.bottom,a.w),rubber);
    }
    for(const end of [sections[0],sections.at(-1)]) {
      const low=end.top-.013;
      quad(point(end,end.bottom,end.w),point(end,end.bottom,-end.w),point(end,low,-end.w),point(end,low,end.w),paint,end.x<0);
      quad(point(end,low,end.w),point(end,low,-end.w),point(end,end.top,.014-end.w),point(end,end.top,end.w-.014),paint,end.x<0);
    }
    const front=[.175,.170,.137],rear=[-.240,.170,.137],windshieldTop=[.070,.266,.111],rearTop=[-.129,.266,.111];
    const sideOf=(p,side)=>[p[0],p[1],side*p[2]];
    for(const side of [-1,1]) {
      const [r,f,t,b]=[rear,front,windshieldTop,rearTop].map(p=>sideOf(p,side));
      const pillarBase=[-.047,.170,.137*side],pillarTop=[-.045,.266,.111*side];
      quad(r,pillarBase,pillarTop,b,'#36566a',side<0);
      quad(pillarBase,f,t,pillarTop,sideGlass,side<0);
      for(const [lo,hi] of [[r,b],[f,t]]) k.beam(car,paint,lo,hi,.0045,6);
      k.beam(car,trim,pillarBase,pillarTop,.0047,6);
      k.beam(car,paint,b,t,.004,6);
      k.beam(car,alloy,r,f,.0033,5);
      k.beam(car,trim,[-.044,.162,.160*side],[-.047,.072,.160*side],.0018,4);
      for(const x of [-.142,.012]) k.box(car,alloy,x,.153,.160*side,.027,.006,.005);
      k.beam(car,trim,[.116,.179,.135*side],[.113,.188,.164*side],.0045,5);
      k.gem(car,paint,.112,.190,.174*side,.021,.012,.014,1);
      k.box(car,'#8298a4',.096,.190,.174*side,.003,.013,.017);
      k.box(car,trim,0,.064,.157*side,.268,.010,.009);
      for(const x of wheelX) {
        const wheel=(color,z,r,h)=>{k.cyl(car,color,x,wheelY,z*side,r,r,h,16).rotation.x=Math.PI/2;};
        wheel(rubber,.146,.067,.034);wheel(alloy,.164,.046,.004);wheel(trim,.167,.040,.004);
        for(let j=0;j<5;j++) {
          const angle=j*tau/5+.25;
          k.box(car,alloy,x+.025*Math.cos(angle),wheelY+.025*Math.sin(angle),.170*side,.035,.008,.004).rotation.z=angle;
        }
        wheel(alloy,.172,.012,.004);
      }
    }
    quad(sideOf(front,1),sideOf(front,-1),sideOf(windshieldTop,-1),sideOf(windshieldTop,1),'#64899b');
    quad(sideOf(rear,-1),sideOf(rear,1),sideOf(rearTop,1),sideOf(rearTop,-1),'#4c697b');
    quad(sideOf(rearTop,1),sideOf(windshieldTop,1),sideOf(windshieldTop,-1),sideOf(rearTop,-1),paint);
    for(const side of [-1,1]) {
      const lensFace=(x,y,z)=>[x,y,z*side];
      quad(lensFace(.381,.127,.055),lensFace(.381,.121,.120),lensFace(.381,.141,.123),lensFace(.381,.146,.061),'#c6dce3',side>0);
      quad(lensFace(.381,.121,.120),lensFace(.360,.126,.137),lensFace(.350,.144,.137),lensFace(.381,.141,.123),'#d8e6e8',side>0);
      k.box(car,'#f4f6ee',.382,.138,.086*side,.003,.004,.041);
      k.box(car,'#e5b46d',.374,.136,.131*side,.009,.005,.004);
      k.box(car,'#a63c40',-.380,.132,side*.091,.005,.019,.064);
      k.box(car,'#e07463',-.383,.136,side*.092,.002,.004,.055);
      k.beam(car,paint,[.184,.173,.090*side],[.302,.166,.090*side],.0024,5);
    }
    k.faces(car,panels);
    for(const wiperZ of [-.048,.068]) k.beam(car,trim,[.173,.174,wiperZ-.055],[.160,.186,wiperZ+.022],.0022,5);
    k.box(car,rubber,.381,.085,0,.006,.030,.163);
    for(const y of [.078,.088,.098]) k.box(car,trim,.385,y,0,.003,.002,.150);
    k.box(car,'#e8e9e4',.387,.089,0,.004,.014,.049);
    k.box(car,trim,.378,.061,0,.012,.009,.210);
    k.box(car,'#e5e9e9',-.382,.096,0,.008,.015,.052);
    return car;
  }

  function planter(k,parent,x,z,w,treeHeight=0) {
    k.box(parent,'#99a19e',x,.075,z,w,.15,.30);
    k.box(parent,'#535b47',x,.15,z,w-.046,.015,.25);
    const count=Math.ceil(w/.21);
    for(let i=0;i<count;i++) {
      const cx=x+w*((i+.5)/count-.5);
      k.gem(parent,i%2?P.leaf:P.fern,cx,.208,z,.147,.115,.14);
    }
    if(treeHeight) {
      k.cyl(parent,P.wood,x,.15+.33*treeHeight,z,.035,.023,.66*treeHeight,6);
      k.gem(parent,P.fern,x,.15+.74*treeHeight,z,.30*treeHeight,.38*treeHeight,.29*treeHeight);
      k.gem(parent,P.leaf,x+.077,.15+.90*treeHeight,z,.23*treeHeight,.30*treeHeight,.24*treeHeight);
    }
  }

  function urban(k,root) {
    const g=k.group('Kawasan kota',root);
    const towers=[[879,477,2.08,1.58,2.92,4,'light'],[949,483,2.42,1.65,3.48,5,'dark'],
      [1008,496,2.15,1.56,4.92,8,'landmark'],[1079,503,1.99,1.43,2.75,4,'sand']];
    for(const [u,v,w,d,h,floors,style] of towers) {
      const [x,z]=sitePoint(u,v),tower=k.tag(k.group('',g),'menara-kota');
      tower.position.set(x,.84,z);
      if(style==='landmark') tower.userData.catalogPreview=true;
      k.box(tower,'#b8c0be',0,.032,.095,w+.28,.116,d+.44);
      planter(k,tower,-.26*w,d*.5+.19,w*.37,style==='light'?.94:.68);
      const facade=k.group('Fasad kantor',tower);facade.position.y=.09;
      officeBlock(k,facade,w,d,h,floors,style);
    }
    const building=office(k),[bx,bz]=sitePoint(808,492);building.position.set(bx,.84,bz);building.scale.setScalar(.43);g.add(building);
    for(const [u,v,w,d,h] of [[911,504,1.56,1.36,1.28],[995,522,2.00,1.35,1.36],[1053,519,.84,.98,1.20]]) {
      const [x,z]=sitePoint(u,v);
      const unit=k.tag(k.group('',g),'gedung-layanan'),height=h*1.13;
      unit.position.set(x,.82,z);
      const shell=k.box(unit,'#d1d2c8',0,height/2,0,w,height,d);
      shell.material=facadeMaterials(k).light;shell.userData.pbr=true;shell.castShadow=shell.receiveShadow=true;
      glazedFacade(k,unit,w,d,height,1,true);
      const front=d*.5,entry=-.23*w;
      k.box(unit,'#71838b',0,.042,0,w+.07,.084,d+.07);
      k.box(unit,'#536b75',0,height*.37,0,w+.07,.081,d+.07);
      k.box(unit,'#617079',0,height,0,w+.12,.085,d+.12);
      k.box(unit,'#d3d6ca',0,height*.873,0,w+.084,.052,d+.084);
      k.box(unit,'#304956',entry,height*.18,front+.035,w*.21,height*.36,.055);
      k.box(unit,'#8ea9af',entry,height*.22,front+.066,w*.16,height*.18,.012);
      k.box(unit,'#506573',entry,height*.36,front+.12,w*.33,.04,.25);
      k.box(unit,'#a3adaf',entry,.044,front+.10,w*.32,.088,.22);
      for(const side of [-1,1]) k.box(unit,'#a6b0ab',side*w*.47,height*.5,front+.02,.043,height,.06);
      lampAt(unit,entry,height*.36,front+.26,.27);
      lampAt(unit,entry,.027,front+.38,-.54);
      // Recessed ventilation slats and an electrical cabinet beside the entrance.
      k.box(unit,'#354754',w*.23,.29,front+.022,w*.30,.27,.04);
      for(let i=0;i<5;i++) k.box(unit,'#92a2a4',w*.23,.19+i*.048,front+.044,w*.28,.018,.022);
      if(unit.name==='Gedung layanan 02') {
        k.box(unit,'#66777a',0,.225,front+.066,.26,.45,.14);
        k.box(unit,'#d1d7d2',0,.25,front+.144,.22,.32,.021);
      }
      if(w>1) planter(k,unit,-w*.5-.165,.04,.30,.94);
      planter(k,unit,w*.28,front+.17,w*.32);
      panel(k,unit,0,height+.144,0,w*.75,d*.7);
    }
    const road=trafficCircuit(k.THREE);
    for(const [phase,paint] of [[0,P.blue],[.5,P.white]]) {
      const car=parkedCar(k,g,paint);
      car.userData.trafficPhase=phase;
      const p=road.getPointAt(phase),direction=road.getTangentAt(phase);
      car.position.set(p.x/siteScale,p.y,p.z/siteScale);
      car.rotation.y=Math.atan2(-direction.z,direction.x);
    }
  }

  function wind(k,root) {
    const farm=k.group('PLTB di punggung bukit',root);
    const ridge=[[3.75,-11.65],[6.70,-11.92],[9.50,-11.00],[12.24,-9.45],[14.85,-7.52],[17.28,-5.16]];
    ridge.forEach(([x,z],i)=>{
      const start=farm.children.length;
      const y=landHeight(x,z), h=3.45+(i%3)*.18;
      k.cyl(farm,P.concrete,x,y+.01,z,.41,.32,.28);
      k.cyl(farm,P.white,x,y+h/2,z,.17,.092,h,10);
      k.box(farm,P.white,x,y+h,z-.03,.39,.29,.69);
      const rotor=k.group('Rotor '+(i+1),farm);
      rotor.position.set(x,y+h,z+.34);
      rotor.rotation.z=.17+i*.49;
      const blades=[];
      for(let j=0;j<3;j++) {
        const a=j*tau/3, cs=Math.cos(a),sn=Math.sin(a);
        const p=(u,v,w)=>[u*cs-v*sn,u*sn+v*cs,w];
        const hub=p(0,.04,0), heel=p(-.16,.52,.005), edge=p(.090,.56,.02), tip=p(-.09,2.02,-.045), rib=p(-.026,.64,.115);
        for(const [v1,v2,v3,c] of [[hub,edge,rib,P.cream],[hub,rib,heel,P.white],[rib,edge,tip,P.white],[heel,rib,tip,'#d6e4e8'],[tip,edge,hub,P.frame],[heel,tip,hub,P.frame]]) {
          blades.push([v1,v2,v3,c],[v3,v2,v1,c]);
        }
      }
      k.faces(rotor,blades);
      k.gem(rotor,P.white,0,0,.09,.19,.19,.20,1);
      rotor.userData.motion='rotor'; rotor.userData.restAngle=rotor.rotation.z;
      const turbine=k.take(farm,start,'turbin-angin',x,y-.13,z);
      lampAt(turbine,0,h+.31,-.22,.23,'#ff5443');
    });
  }

  // Small equipment nameplates use geometry so their lettering survives GLB export.
  const plantGlyphs={
    A:['010','101','111','101','101'],C:['011','100','100','100','011'],E:['111','100','110','100','111'],
    F:['111','100','110','100','100'],G:['011','100','101','101','011'],H:['101','101','111','101','101'],
    I:['111','010','010','010','111'],L:['100','100','100','100','111'],N:['101','111','111','111','101'],R:['110','101','110','101','101'],
    O:['111','101','101','101','111'],P:['110','101','110','100','100'],
    S:['011','100','010','001','110'],T:['111','010','010','010','010'],U:['101','101','101','101','111'],
    '2':['110','001','010','100','111'],'-':['000','000','111','000','000'],' ':['000','000','000','000','000']
  };
  function plantPlate(k,parent,word,x,y,z,width) {
    const cell=width/(word.length*4+1),height=7*cell;
    k.box(parent,'#213848',x,y,z,width,height,.032);
    const tris=[];
    Array.from(word).forEach((c,col)=>plantGlyphs[c].forEach((row,j)=>{
      for(let i=0;i<3;i++) if(row[i]==='1') {
        const l=x-width/2+(1+4*col+i)*cell,b=y+(1.5-j)*cell;
        const p=[l,b,z+.018],q=[l+cell,b,z+.018],r=[l+cell,b+cell,z+.018],s=[l,b+cell,z+.018];
        tris.push([p,q,r,P.white],[p,r,s,P.white]);
      }
    }));
    k.faces(parent,tris);
  }
  function pipeRun(k,parent,color,points,r=.065) {
    for(let i=1;i<points.length;i++) {
      k.beam(parent,color,points[i-1],points[i],r,10);
      if(i<points.length-1) k.gem(parent,color,...points[i],r*1.08,r*1.08,r*1.08,1);
    }
  }
  function pressureVessel(k,parent,x,z,hydrogen) {
    const tank=k.tag(k.group('',parent),hydrogen?'tangki-hidrogen':'tangki-bola');
    tank.position.set(x,0,z);
    const accent=hydrogen?'#318b86':'#407399',shell=hydrogen?'#e3edeb':'#bdcdd6';
    for(const dx of [-.42,.42]) for(const dz of [-.36,.36]) {
      k.box(tank,P.slate,dx,.43,dz,.095,.83,.095);k.box(tank,P.frame,dx,.061,dz,.23,.12,.20);
    }
    k.gem(tank,shell,0,1.18,0,.83,.82,.83,2);
    k.cyl(tank,accent,0,1.18,0,.833,.833,.105,24);
    k.cyl(tank,P.slate,0,2.04,0,.070,.070,.16);
    k.cyl(tank,accent,0,2.135,0,.14,.14,.045,12);
    k.cyl(tank,accent,0,.38,0,.081,.081,.23);
    plantPlate(k,tank,hydrogen?'H2':'AIR',0,1.22,.824,hydrogen?.37:.48);
  }
  function storagePlants(k,parent) {
    // Equipment and its pipework keep a single local coordinate system on each pad.
    function islandPad(name,x,z,w,d) {
      const group=k.group(name,parent);group.position.set(x,.905,z);group.userData.siteAssembly=true;
      k.pad(group,0,0,w,d,0,.16);return group;
    }
    function equipment(parent,type,x,z) {
      const unit=k.tag(k.group('',parent),type);unit.position.set(x,0,z);return unit;
    }
    const air='#527e9a',hot='#c6804b',cool='#738a98',gas='#448d87';
    const caes=islandPad('Instalasi A-CAES',9.23,6.68,6.10,6.05);
    const h2=islandPad('Terminal hidrogen',13.87,6.47,5.66,5.70);
    for(const x of [-1.73,.34]) pressureVessel(k,caes,x,-1.60,false);
    for(const x of [-1.17,1.15]) pressureVessel(k,h2,x,-1.40,true);

    // Compression and expansion use separate skids and electrical terminals.
    for(const compressor of [true,false]) {
      const machine=equipment(caes,compressor?'kompresor-acaes':'ekspander-acaes',compressor?-1.76:.06,compressor?1.19:1.80);
      const paint=compressor?'#456b88':'#608587';
      k.box(machine,P.slate,0,.09,0,1.58,.18,1.28);
      k.box(machine,P.frame,0,.26,0,1.42,.20,1.07);
      k.beam(machine,paint,[-.57,.62,0],[-.10,.62,0],.32,16);
      k.beam(machine,'#cad2cf',[-.08,.62,0],[.16,.62,0],.11,12);
      k.beam(machine,'#79909b',[.15,.62,0],[.65,.62,0],.27,12);
      for(let i=0;i<5;i++) {
        const a=.19+i*.089;k.beam(machine,'#435960',[a,.62,0],[a+.029,.62,0],.29,12);
      }
      k.box(machine,paint,-.32,.89,0,.31,.27,.33);
      k.box(machine,P.white,.42,.55,.43,.40,.50,.26);
      const port=k.group(compressor?'Born kompresor':'Born generator ekspander',machine);port.position.set(.42,.43,.55);
      plantPlate(k,machine,compressor?'A-CAES':'GEN',0,.27,.66,compressor?.89:.56);
    }
    const tes=equipment(caes,'tangki-tes',2.03,.70);
    k.cyl(tes,P.slate,0,.09,0,.79,.79,.18,24);
    k.cyl(tes,'#dbd2bf',0,1.36,0,.74,.74,2.40,24);
    k.cyl(tes,'#eeeadf',0,2.63,0,.75,.52,.15,24);
    for(const y of [.32,.99,1.66,2.42]) k.cyl(tes,hot,0,y,0,.754,.754,.065,24);
    k.cyl(tes,P.slate,-.18,2.73,0,.14,.14,.08);
    for(const x of [-.12,.12]) k.beam(tes,P.slate,[x,.09,-.78],[x,2.80,-.78],.023);
    for(let i=0;i<13;i++) k.beam(tes,P.frame,[-.12,.20+i*.20,-.78],[.12,.20+i*.20,-.78],.022);
    plantPlate(k,tes,'TES',0,1.45,.75,.71);
    const exchanger=k.group('Penukar kalor',tes);exchanger.position.set(-.62,0,-.89);
    k.box(exchanger,P.slate,0,.13,0,.67,.26,.54);
    for(let i=0;i<8;i++) k.box(exchanger,i%2?cool:P.frame,-.27+i*.077,.59,0,.059,.69,.50);
    const airPipes=equipment(caes,'pipa-proses',0,0),hexX=1.41,hexZ=-.19;
    for(const x of [-1.73,.34]) pipeRun(k,airPipes,air,[[x,.37,-1.60],[x,.37,-.55]]);
    pipeRun(k,airPipes,air,[[-1.73,.37,-.55],[hexX,.37,-.55],[hexX,.48,hexZ]]);
    pipeRun(k,airPipes,air,[[-2.08,.91,1.19],[-2.08,.91,.17],[hexX-.25,.91,.17],[hexX-.25,.78,hexZ]]);
    pipeRun(k,airPipes,air,[[hexX,.68,hexZ],[hexX,.68,.39],[-.26,.68,.39],[-.26,.68,1.80],[-.26,.91,1.80]]);
    pipeRun(k,airPipes,hot,[[hexX+.22,.77,hexZ],[1.72,.77,-.34],[2.03,.77,-.34],[2.03,2.18,-.34],[2.03,2.18,.01]]);
    pipeRun(k,airPipes,cool,[[2.33,.45,.03],[2.33,.45,-.51],[hexX+.16,.45,-.51],[hexX+.16,.45,hexZ]]);

    const fc=equipment(h2,'generator-fuel-cell',0,1.39);
    k.box(fc,P.slate,0,.10,0,3.82,.20,1.72);
    k.box(fc,'#e4e9e6',0,.78,0,3.63,1.26,1.52);
    k.box(fc,gas,0,1.40,0,3.71,.10,1.60);
    k.box(fc,'#293e4a',-.51,.81,.775,2.29,.90,.045);
    for(let i=0;i<22;i++) k.box(fc,'#73898d',-1.56+i*.098,.81,.807,.048,.76,.033);
    for(const x of [-.87,.59]) {
      k.cyl(fc,'#314954',x,1.49,0,.42,.42,.11,18);
      for(let j=0;j<5;j++) k.box(fc,'#99a9aa',x,1.557,0,.71,.022,.037).rotation.y=j*Math.PI/5;
      k.cyl(fc,P.frame,x,1.57,0,.09,.09,.03,10);
    }
    k.box(fc,'#b2c0c1',1.15,.79,.777,.86,1.09,.050);
    plantPlate(k,fc,'FUEL CELL',1.12,.96,.82,1.06);
    k.box(fc,gas,1.12,.59,.816,.55,.10,.04);
    const fcPort=k.group('Born generator fuel cell',fc);fcPort.position.set(1.83,.39,.39);
    const hPipes=equipment(h2,'pipa-proses',0,0);
    for(const x of [-1.17,1.15]) pipeRun(k,hPipes,gas,[[x,.37,-1.40],[x,.37,-.37]]);
    pipeRun(k,hPipes,gas,[[1.15,.37,-.37],[-1.64,.37,-.37],[-1.64,.67,-.37],[-1.64,.67,.68]]);
    k.cyl(hPipes,P.slate,-1.64,.84,.12,.075,.075,.24);
    k.cyl(hPipes,gas,-1.64,.99,.12,.13,.13,.047,12);
  }

  function industry(k,root) {
    const g=k.group('Pembangkit dan terminal tangki',root);
    const pad=(x,z,w,d)=>k.pad(g,x,z,w,d,.905,.15);
    pad(12,1.4,2.95,2.58);pad(15.7,1.0,2.95,2.58);
    for(const [x,z,h] of [[12.0,1.4,2.5],[15.7,1.0,2.98]]) {
      const start=g.children.length;
      k.box(g,P.concrete,x,1.59,z,1.95,1.4,1.62);
      k.box(g,P.slate,x,2.31,z,2.03,.11,1.7);
      k.cyl(g,'#e2dcd0',x-.21,2.33+h/2,z-.22,.22,.155,h,12);
      k.cyl(g,P.coral,x-.21,2.33+h-.19,z-.22,.163,.159,.37,12);
      k.cyl(g,P.slate,x-.21,2.35+h,z-.22,.135,.13,.04,12);
      for(let i=0;i<5;i++) k.box(g,P.slate,x-.74+i*.29,1.54,z+.83,.18,.51,.04);
      k.beam(g,P.frame,[x+.64,.95,z+.78],[x+.64,2.76,z+.78],.10);
      k.beam(g,P.frame,[x+.64,2.76,z+.78],[x+.64,2.76,z-.13],.10);
      plantPlate(k,g,'GT',x+.42,1.90,z+.826,.47);
      const generator=k.take(g,start,'unit-pembangkit',x,.89,z);
      generator.userData.technology='Turbin gas';
      lampAt(generator,-.21,1.53+h,-.22,.24,'#ff5443');
      lampAt(generator,.42,1.07,.89,.29);
      lampAt(generator,.045,.04,1.08,-.8);
    }
    storagePlants(k,g);
    const start=g.children.length,x=8.86,z=.34;
    k.pad(g,x,z,2.37,1.52,.98,.16);
    k.box(g,'#78908c',x,1.54,z,1.39,1.13,1.02);
    for(let i=0;i<9;i++) k.box(g,P.slate,x-.58+i*.15,1.40,z, .065,.72,1.22);
    for(let j=0;j<3;j++) {
      const px=x-.42+j*.42;
      k.cyl(g,P.wood,px,2.37,z,.09,.057,.58);
      for(let i=0;i<4;i++) k.cyl(g,'#805f50',px,2.16+i*.12,z,.14,.07,.06);
    }
    k.take(g,start,'transformator',x,.82,z);
  }

  function shipPowerInlet(k,ship) {
    const inlet=k.group('Soket OPS haluan',ship);
    inlet.position.set(bowInlet.x,bowInlet.y,bowInlet.z);
    k.box(inlet,'#71838a',0,-.34,-.17,.34,.09,.31);
    k.box(inlet,'#e2e9e7',0,-.13,-.16,.29,.37,.25);
    k.beam(inlet,'#bd944b',[0,0,-.065],[0,0,-.012],.125,16);
    k.beam(inlet,'#263c48',[0,0,-.014],[0,0,0],.097,16);
  }

  function shorePowerStation(k,port,shipStation) {
    const T=k.THREE,unit=k.tag(k.group('',port),'ops-dermaga');
    const [x,z]=seaBerth.point(shipStation+bowInlet.x*workingShipScale/siteScale,-shoreSetback);
    unit.position.set(x,.822,z);
    unit.rotation.y=seaBerth.angle;
    k.box(unit,'#788b91',-.35,.045,0,1.40,.09,.87);
    k.box(unit,'#e9eeeb',-.44,.65,0,.95,1.13,.69);
    k.box(unit,P.navy,-.44,1.23,0,1.02,.10,.76);
    k.box(unit,'#76b7b6',-.44,1.16,-.351,.95,.055,.022);
    const face=k.group('Pintu kabinet OPS',unit);
    face.position.set(-.44,0,-.352);face.rotation.y=Math.PI;
    plantPlate(k,face,'OPS',0,.89,.012,.66);
    for(let i=0;i<4;i++) k.box(face,'#728a92',.04,.28+i*.061,.012,.44,.025,.022);
    k.box(face,'#3a5363',-.35,.60,.038,.043,.16,.048);
    const side=k.group('Pelat samping OPS',unit);
    side.position.set(-.922,0,0);side.rotation.y=-Math.PI/2;
    plantPlate(k,side,'OPS',0,.85,.008,.52);
    k.cyl(unit,'#263f4b',-.78,1.30,-.17,.078,.078,.065,12);
    k.cyl(unit,'#537473',-.78,1.38,-.17,.063,.063,.13,12);
    const lamp=k.group('Indikator daya OPS',unit);
    lamp.position.set(-.78,1.38,-.17);lamp.userData.shoreJoint='lamp';
    k.cyl(lamp,'#4cfaab',0,0,0,.072,.066,.13,12);
    lamp.scale.setScalar(.01);

    // Open holster to the right of the cabinet, and the strain relief for the cable.
    k.box(unit,'#718690',.17,.49,-.15,.38,.07,.26);
    for(const sx of [.18,.42]) k.box(unit,'#385665',sx,.555,-.15,.035,.105,.22);
    k.beam(unit,P.slate,[-.06,.55,-.29],[.06,.55,-.29],.081,12);
    const plug=k.group('Steker OPS',unit);
    plug.position.fromArray(shorePlugPoses[0]);plug.userData.shoreJoint='plug';
    k.beam(plug,'#334958',[0,0,-.064],[0,0,.05],.078,12);
    k.beam(plug,'#e4b550',[0,0,.016],[0,0,.10],.112,12);
    k.beam(plug,'#365d70',[0,0,.096],[0,0,.245],.089,12);
    k.beam(plug,'#273e4a',[0,0,.239],[0,0,.33],.063,12);
    for(const dz of [.13,.18,.23]) k.beam(plug,'#273e4a',[0,0,dz],[0,0,dz+.018],.095,12);

    // All poses have identical tube topology. Their endpoints interpolate with the plug.
    const cablePose=([px,py,pz])=>{
      const tail=pz+.33;
      const curve=new T.CubicBezierCurve3(new T.Vector3(.06,.55,-.29),
        new T.Vector3(.24,.25,-.43),new T.Vector3(px,py-.09,tail+.45),new T.Vector3(px,py,tail));
      return new T.TubeGeometry(curve,18,.048,9,false);
    };
    const [cable,...poses]=shorePlugPoses.map(cablePose);
    for(const attribute of ['position','normal']) cable.morphAttributes[attribute]=poses.map(p=>p.attributes[attribute]);
    const lead=new T.Mesh(cable,new T.MeshStandardMaterial({color:'#263d4b',roughness:.90}));
    lead.name='Kabel fleksibel OPS';lead.userData.shoreJoint='cable';
    lead.castShadow=lead.receiveShadow=true;unit.add(lead);
  }

  function harbor(k,root) {
    const builder=()=>meshBuilder(k.THREE);
    const g=k.group('Pelabuhan logistik',root);
    const deck=k.tag(k.group('',g),'dermaga');
    k.slab(deck,apron,[basin],.82,.77);
    // Score slab joints only where the deck is solid, including around the wet dock.
    for(const axis of [0,1]) {
      for(let line=-32;line<18;line+=3.45) {
        const cuts=[];
        for(const ring of [apron,basin]) ring.forEach((a,i)=>{
          const b=ring[(i+1)%ring.length];
          if((a[axis]>line)===(b[axis]>line)) return;
          const t=(line-a[axis])/(b[axis]-a[axis]);
          cuts.push(a[1-axis]+t*(b[1-axis]-a[1-axis]));
        });
        cuts.sort((a,b)=>a-b);
        for(let j=0;j+1<cuts.length;j+=2) {
          const mid=(cuts[j]+cuts[j+1])/2,len=cuts[j+1]-cuts[j];
          k.box(deck,'#d8d9d5',axis?mid:line,.822,axis?line:mid,axis?len:.010,.003,axis?.010:len);
        }
      }
    }
    function fenders(a,b) {
      const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),steps=Math.floor(length/1.25);
      for(let i=0;i<steps;i++) {
        const t=(i+.5)/steps,x=a[0]+t*dx,z=a[1]+t*dz;
        const block=k.box(deck,'#56656a',x,.43,z,.115,.49,.13);
        block.rotation.y=Math.atan2(-dz,dx);
        if(i%3===0) k.cyl(deck,'#d4b35b',x,.89,z,.069,.09,.13);
      }
    }
    waterfront.slice(1).forEach((b,i)=>fenders(waterfront[i],b));
    basin.forEach((a,i)=>fenders(a,basin[(i+1)%basin.length]));
    // A local water surface also makes the recessed basin readable in the standalone GLB.
    const sea=k.group('Perairan dermaga',g),seaOutline=[berth(jettyLength+1.1,channelWidth+jettyWidth+.95),
      ...plan([[568,349],[654,380],[830,500],[655,649]]),berth(jettyLength+1.1,-jettyWidth-.95)];
    const water=[];
    for(let i=1;i<seaOutline.length-1;i++) {
      const pts=[seaOutline[0],seaOutline[i],seaOutline[i+1]].map(([x,z])=>[x,-.24,z]);
      water.push([pts[0],pts[1],pts[2],'#498fa0'],[pts[2],pts[1],pts[0],'#498fa0']);
    }
    k.faces(sea,water);
    const sheds=[
      [[423,698],[602,631],[346,656],1.02],[[648,605],[743,568],[568,574],.95],
      [[536,409],[622,432],[589,390],.83],[[625,433],[714,456],[676,414],.84],
      [[727,455],[779,469],[767,438],.81]
    ];
    for(const [left,right,back,h] of sheds) {
      const {x,z,w,d,angle}=refPlacement(left,right,back);
      const unit=k.tag(k.group('',g),'gudang');
      unit.position.set(x,.823,z);unit.rotation.y=angle;
      k.box(unit,P.white,0,h/2,0,w,h,d);
      k.box(unit,P.frame,0,h+.04,0,w+.07,.09,d+.07);
      panel(k,unit,0,h+.16,0,w*.91,d*.76);
      k.box(unit,'#7a8c95',0,.07,0,w+.024,.14,d+.024);
      for(const dx of [-.29,0,.29]) {
        lampAt(unit,dx*w,h*.77,d*.5+.20,.23);
        lampAt(unit,dx*w,.023,d*.5+.45,-.68);
        k.box(unit,'#364856',dx*w,h*.38,d*.5+.014,w*.18,h*.76,.045);
        for(let i=0;i<5;i++) k.box(unit,'#738491',dx*w,h*(.13+i*.124),d*.5+.04,w*.15,h*.11,.014);
        k.box(unit,'#405668',dx*w,h*.79,d*.5+.09,w*.23,.034,.19);
        for(const side of [-1,1]) k.box(unit,'#d99b35',w*(dx+.104*side),.103,d*.5+.08,.038,.206,.038);
      }
      k.box(unit,P.blue,-w*.28,h*.91,d*.5+.035,.65,.065,.10);
    }
    // All yards, ships and crane loads share the same eight painted steel finishes.
    const finishes=[
      ['#24578a','NUSANTARA'],['#c4c9c4','ECO REEFER'],['#246a68','NUSANTARA'],
      ['#a64130','CARGO LINE'],['#b96129','TRANS ASIA'],['#344864','MARITIME'],
      ['#813c36','CARGO LINE'],['#437269','PACIFIC']
    ];
    const paint=seeded(2981),containerMeshes=[];
    const cargoMaterials=makeCargoMaterials(k.THREE);
    function container(parent,x,y,z,angle,variant=Math.floor(paint()*finishes.length),name='') {
      const c=name?k.group(name,parent):k.tag(k.group('',parent),'peti-kemas');
      c.userData.assetType='peti-kemas';
      c.position.set(x,y,z);c.rotation.y=angle;
      const source=containerMeshes[variant];
      const mesh=source?source.clone():makeContainer(variant,c);
      if(source) c.add(mesh);
      else containerMeshes[variant]=mesh;
      mesh.name=c.name+' mesh';
      return c;
    }
    function makeContainer(v,parent) {
      const b=builder(),u=(v%2)*.5,t=Math.floor(v/2)*.25;
      const rect=(x,y,w,h)=>[u+x/1024,t+y/1024,u+(x+w)/1024,t+(y+h)/1024];
      const sideUV=rect(12,62,488,188),roof=rect(12,5,488,43),rail=rect(18,60,20,14);
      const steel=rect(443,76,8,7),rubber=rect(468,76,8,7);
      const H=cargoHeight,profile=[0,.34,.46,.84,1];
      // Folded side walls, corner posts, roof and door hardware use one material.
      for(const s of [-1,1]) {
        for(const y of [.014,H-.014]) {
          b.box(0,y,s*.234,1.002,.028,.024,rail);
          b.box(s*.49,y,0,.024,.028,.45,rail);
        }
        for(const end of [-1,1]) b.box(end*.487,H*.5,s*.231,.030,H-.056,.030,rail);
        for(let i=0;i<12;i++) {
          for(let j=0;j<4;j++) {
            const a=(i+profile[j])/12,c=(i+profile[j+1])/12;
            const xa=s*(a-.5)*.944,xc=s*(c-.5)*.944;
            const za=s*(j>=2?.229:.242),zc=s*(j===1||j===2?.229:.242);
            const ua=sideUV[0]+a*(sideUV[2]-sideUV[0]),uc=sideUV[0]+c*(sideUV[2]-sideUV[0]);
            b.quad([xa,.027,za],[xc,.027,zc],[xc,H-.027,zc],[xa,H-.027,za],
              [ua,sideUV[3]],[uc,sideUV[3]],[uc,sideUV[1]],[ua,sideUV[1]]);
          }
        }
        b.box(.489,H*.5,s*.11,.012,H-.056,.217,rubber);
        b.box(.496,H*.5,s*.11,.008,H-.073,.201,rail);
        for(const z of [.048,.155]) b.box(.505,.23,s*z,.009,.404,.011,steel);
      }
      b.quad([-.48,H-.005,-.226],[-.48,H-.005,.226],[.48,H-.005,.226],[.48,H-.005,-.226],
        [roof[0],roof[1]],[roof[0],roof[3]],[roof[2],roof[3]],[roof[2],roof[1]]);
      b.box(0,.016,0,.96,.015,.454,rubber);
      b.box(-.49,.23,0,.018,.408,.442,rail);
      if(v===1) {
        b.box(-.502,.23,0,.012,.34,.366,rubber);
        for(const y of [.16,.30]) b.cyl([-.514,y,.07],[-.507,y,.07],.05,.05,10,steel);
      }
      return b.mesh(parent,cargoMaterials.contMat,'Peti kemas');
    }

    const bays=[3.18,4.09,5.00,6.38,7.29],rows=[1.55,2.20,3.45,4.10];
    for(const side of [-1,1]) {
      for(const [col,d] of bays.entries()) for(const [row,e] of rows.entries()) {
        const [x,z]=berth(d,side<0?-e:channelWidth+e);
        container(g,x,.822,z,-jettyAngle);
        if((col===1||col===2) && row>=2) container(g,x,.822+cargoHeight,z,-jettyAngle);
      }
    }
    const [rearX,rearZ]=sitePoint(610,447),rearAngle=-.13;
    for(let i=-1;i<=1;i++) container(g,rearX+i*1.11*Math.cos(rearAngle),.822,rearZ-i*1.11*Math.sin(rearAngle),rearAngle);
    function makeCargoMaterials(T) {
      // Procedural maritime sky-horizon-ocean reflection map for crisp clearcoat, glass & bronze reflections.
      const envMap=dataTexture(T,128,64,(d,w,h)=>{
        for(let y=0;y<h;y++) {
          const el=1-2*(y+.5)/h;
          for(let x=0;x<w;x++) {
            const az=((x+.5)/w*2-1)*Math.PI;
            const rx=Math.cos(el*Math.PI*.5)*Math.cos(az),ry=Math.sin(el*Math.PI*.5),rz=Math.cos(el*Math.PI*.5)*Math.sin(az);
            const sun=Math.max(0,(-0.46*rx+0.78*ry+0.42*rz))**28;
            let r,g,bl;
            if(el>=0) {
              const t=Math.min(1,el/.68);
              r=228*(1-t)+74*t;g=241*(1-t)+146*t;bl=248*(1-t)+214*t;
            } else {
              const t=Math.min(1,-el/.36);
              r=228*(1-t)+36*t;g=241*(1-t)+108*t;bl=248*(1-t)+130*t;
            }
            const o=(y*w+x)*4;
            d[o]=Math.min(255,r+sun*240);d[o+1]=Math.min(255,g+sun*225);d[o+2]=Math.min(255,bl+sun*195);d[o+3]=255;
          }
        }
      },true);
      envMap.mapping=T.EquirectangularReflectionMapping;

      // Dual Port/Starboard hull PBR baseColor, welded-plate normalMap & wet-sheen roughnessMap.
      const hullBase=terminal=>canvasTexture(T,1024,512,(ctx,w,h)=>{
        const hh=h/2;
        for(let half=0;half<2;half++) {
          const yOff=half*hh,stbd=half===1;
          const grad=ctx.createLinearGradient(0,yOff,0,yOff+hh);
          grad.addColorStop(0,terminal?'#8b2333':'#0b325e');grad.addColorStop(.075,terminal?'#8b2333':'#0b325e');
          grad.addColorStop(.08,'#eff4f8');grad.addColorStop(.105,'#eff4f8');
          grad.addColorStop(.11,terminal?'#bc3242':'#0f447c');grad.addColorStop(.59,terminal?'#aa2c39':'#0d3f74');
          grad.addColorStop(.595,'#f0f5f9');grad.addColorStop(.622,'#f0f5f9');
          grad.addColorStop(.627,'#16222e');grad.addColorStop(.675,'#16222e');
          grad.addColorStop(.68,'#9e342a');grad.addColorStop(1,'#8c2d24');
          ctx.fillStyle=grad;ctx.fillRect(0,yOff,w,hh);
          const rng=seeded(101);
          for(let r=0;r<12;r++) {
            const py=yOff+(r/12)*hh,ph=hh/12,stag=(r%2)*.5;
            for(let c=0;c<28;c++) {
              const px=((c+stag)/28)*w,pw=w/28;
              ctx.fillStyle=rng()>.5?'rgba(255,255,255,0.024)':'rgba(0,0,0,0.028)';
              ctx.fillRect(stbd?w-px-pw:px,py,pw,ph);
            }
            ctx.fillStyle='rgba(0,10,22,0.16)';ctx.fillRect(0,py,w,1);
          }
          const ux=fb=>((stbd?1-fb:fb)*w);
          ctx.fillStyle='#cad2da';
          for(const au of [.80,.835,.87,.90]) ctx.fillRect(ux(au)-4,yOff+hh*.81-2,8,4);
          ctx.fillStyle='#0a1420';
          for(let i=0;i<12;i++) ctx.fillRect(ux(.24+i*.045)-3,yOff+hh*.14-1,6,2.5);
          ctx.save();ctx.translate(0,yOff);ctx.scale(1/2.1,1);
          const tx=fb=>ux(fb)*2.1;
          ctx.fillStyle='#f4f8fc';ctx.strokeStyle='#f4f8fc';ctx.lineWidth=2.4;
          const bx=tx(stbd?.245:.155);
          ctx.font='700 22px "Segoe UI",Arial,sans-serif';ctx.fillText(terminal?'MV SAMUDRA':'MV NUSANTARA',bx,hh*.25);
          ctx.fillStyle='#cde0f0';ctx.font='700 11px "Segoe UI",Arial,sans-serif';ctx.fillText(terminal?'TERMINAL LINE':'IMO 9842610',bx+2,hh*.25+15);
          const sx=tx(stbd?.855:.80);
          ctx.fillStyle='#f4f8fc';ctx.fillText(terminal?'MV SAMUDRA':'MV NUSANTARA',sx,hh*.25);
          ctx.fillStyle='#cde0f0';ctx.font='700 9px "Segoe UI",Arial,sans-serif';ctx.fillText('JAKARTA',sx+16,hh*.25+12);
          for(const [cx,cy,rad] of [[tx(.135),hh*.78,11],[tx(.49),hh*.53,11]]) {
            ctx.beginPath();ctx.arc(cx,cy,rad,0,tau);ctx.stroke();
          }
          const btx=tx(.135),bty=hh*.78;
          ctx.beginPath();ctx.moveTo(btx-7,bty-7);ctx.lineTo(btx+7,bty+7);ctx.moveTo(btx-7,bty+7);ctx.lineTo(btx+7,bty-7);ctx.stroke();
          const plx=tx(.49),ply=hh*.53;
          ctx.beginPath();ctx.moveTo(plx-18,ply);ctx.lineTo(plx+18,ply);ctx.stroke();
          ctx.restore();
        }
      });
      const hullNorm=dataTexture(T,512,256,(d,w,h)=>{
        const hh=h/2;
        for(let y=0;y<h;y++) {
          const ly=(y%hh)/hh,sf=(ly*12)%1,hy=Math.sin(sf*Math.PI);
          const seamY=sf<.05?1:sf>.95?-1:0;
          for(let x=0;x<w;x++) {
            const stbd=y>=hh,ux=stbd?1-x/w:x/w;
            const ff=(ux*58)%1,cf=(ux*28+Math.floor(ly*12)%2*.5)%1;
            const pillow=Math.cos(ff*Math.PI)*hy*.28,seamX=cf<.035?1:cf>.965?-1:0;
            const nx=(pillow+seamX*.32),ny=(seamY*.35),nz=1,inv=1/Math.hypot(nx,ny,nz);
            const o=(y*w+x)*4;
            d[o]=(nx*inv*.5+.5)*255;d[o+1]=(ny*inv*.5+.5)*255;d[o+2]=(nz*inv*.5+.5)*255;d[o+3]=255;
          }
        }
      },false);
      const hullRough=dataTexture(T,256,128,(d,w,h)=>{
        const hh=h/2,rng=seeded(209);
        for(let y=0;y<h;y++) {
          const th=1-(y%hh)/hh,wl=Math.exp(-(((th-.385)/.05)**2));
          for(let x=0;x<w;x++) {
            let r=(th<.33?.40:.21)+(rng()-.5)*.04;
            r*=(1-wl*.38);
            const v=Math.max(22,Math.min(200,Math.round(r*255))),o=(y*w+x)*4;
            d[o]=240;d[o+1]=v;d[o+2]=15;d[o+3]=255;
          }
        }
      },false);

      // 4-band Deck, Hatch Covers, White Superstructure & Funnel/SOLAS Livery texture.
      const deckSuperBase=canvasTexture(T,512,512,(ctx,w,h)=>{
        ctx.fillStyle='#4c5a64';ctx.fillRect(0,0,w,h*.25);
        ctx.strokeStyle='rgba(25,32,38,0.28)';ctx.lineWidth=1;
        for(let i=0;i<16;i++){ctx.beginPath();ctx.moveTo(i*w/16,0);ctx.lineTo(i*w/16,h*.25);ctx.stroke();}
        ctx.fillStyle='#e4c02a';ctx.fillRect(0,h*.03,w,h*.013);ctx.fillRect(0,h*.21,w,h*.013);
        ctx.fillStyle='#606c76';ctx.fillRect(0,h*.25,w,h*.25);
        for(let i=0;i<24;i++){ctx.fillStyle=i%2?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.06)';ctx.fillRect(i*w/24,h*.25,w/48,h*.25);}
        ctx.fillStyle='#f2f6f9';ctx.fillRect(0,h*.50,w,h*.28);
        ctx.strokeStyle='rgba(120,136,148,0.25)';
        for(let i=0;i<18;i++){ctx.beginPath();ctx.moveTo(i*w/18,h*.50);ctx.lineTo(i*w/18,h*.67);ctx.stroke();}
        for(let i=0;i<5;i++){
          const lx=(.10+i*.18)*w,ly=h*.555;
          ctx.fillStyle='#b8c4cc';ctx.fillRect(lx,ly,18,11);
          ctx.fillStyle='#5c6872';for(let s=0;s<3;s++) ctx.fillRect(lx+2,ly+2+s*3,14,1.4);
        }
        const fy=h*.78,fh=h*.22;
        ctx.fillStyle='#20262c';ctx.fillRect(0,fy,w*.5,fh*.20);
        ctx.fillStyle='#f4d61c';ctx.fillRect(0,fy+fh*.20,w*.5,fh*.22);
        ctx.fillStyle='#0e4278';ctx.fillRect(0,fy+fh*.42,w*.5,fh*.30);
        ctx.fillStyle='#f0f4f8';ctx.fillRect(0,fy+fh*.72,w*.5,fh*.28);
        ctx.fillStyle='#ec5818';ctx.fillRect(w*.5,fy,w*.5,fh);
        ctx.fillStyle='#ebf2f8';
        for(let i=0;i<10;i++) ctx.fillRect(w*.52+i*w*.048,fy+fh*.44,w*.03,fh*.12);
      });

      // Each 512 x 256 tile has a faded roof strip and a corrugated side panel.
      const contBase=canvasTexture(T,1024,1024,ctx=>{
        const weather=seeded(1206);
        finishes.forEach(([color,label],i)=>{
          ctx.save();ctx.translate((i%2)*512,Math.floor(i/2)*256);
          ctx.fillStyle=color;ctx.fillRect(0,0,512,256);
          ctx.fillStyle='rgba(244,231,211,.13)';ctx.fillRect(0,0,512,52);
          for(let j=0;j<22;j++) {
            const x=13+j*22;
            ctx.fillStyle='rgba(22,24,25,.23)';ctx.fillRect(x,5,5,42);
            ctx.fillStyle='rgba(255,249,226,.15)';ctx.fillRect(x+5,5,3,42);
          }
          const ink=i===1?'#294155':'#efe8d6';
          ctx.fillStyle=ink;ctx.font='bold 34px Arial,sans-serif';
          ctx.fillText(label,43,164,290);
          ctx.font='bold 14px monospace';ctx.fillText('NSRU '+(412890+i*45673)+' '+(i+1),348,114);
          ctx.fillStyle='#edb748';ctx.fillRect(351,123,22,14);
          ctx.fillStyle='#b9bbb4';ctx.fillRect(436,70,22,20);
          ctx.fillStyle='#30363b';ctx.fillRect(462,70,22,20);
          for(let j=0;j<12;j++) {
            const x=12+j*488/12;
            ctx.fillStyle='rgba(22,19,16,.15)';ctx.fillRect(x+17,65,18,183);
            ctx.fillStyle='rgba(255,241,213,.10)';ctx.fillRect(x,65,3,183);
          }
          for(let j=0;j<96;j++) {
            ctx.fillStyle='rgba(74,39,23,'+(.04+weather()*.16)+')';
            ctx.fillRect(weather()*510,j%2?62:238,1+weather()*4,3+weather()**3*41);
          }
          ctx.restore();
        });
      });

      const Phys=T.MeshPhysicalMaterial||T.MeshStandardMaterial;
      const hullMaterial=terminal=>new Phys({name:terminal?'Cat Merah Kapal Terminal':'Cat Lambung Kapal PBR',map:hullBase(terminal),normalMap:hullNorm,roughnessMap:hullRough,metalnessMap:hullRough,roughness:1,metalness:1,clearcoat:.62,clearcoatRoughness:.13,envMap,envMapIntensity:1.35});
      const dsMat=new Phys({name:'Dek & Anjungan PBR',map:deckSuperBase,roughness:.30,metalness:.14,clearcoat:.32,clearcoatRoughness:.20,envMap,envMapIntensity:1.1});
      const contMat=new T.MeshStandardMaterial({name:'Baja dicat',map:contBase,roughness:.68,metalness:.12});
      const glassMat=new Phys({name:'Kaca Anjungan Reflektif',color:'#225577',roughness:.03,metalness:.30,clearcoat:1,clearcoatRoughness:.015,ior:1.56,envMap,envMapIntensity:2.2});
      const bronzeMat=new T.MeshStandardMaterial({name:'Perunggu Baling-Baling',color:'#e0a856',metalness:.96,roughness:.14,envMap,envMapIntensity:1.85});
      const steelMat=new T.MeshStandardMaterial({name:'Baja Galvanis Kapal',color:'#c7d0d7',metalness:.88,roughness:.23,envMap,envMapIntensity:1.45});
      const darkMat=new T.MeshStandardMaterial({name:'Mesin Dek Kapal',color:'#26303a',metalness:.66,roughness:.35,envMap,envMapIntensity:1.1});
      const emTex=dataTexture(T,64,64,(d,w,h)=>{
        for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
          const c=y<32?(x<32?[255,38,38]:[24,242,116]):(x<32?[255,242,204]:[48,213,255]),o=(y*w+x)*4;
          d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255;
        }
      },true);
      const emMat=new T.MeshStandardMaterial({name:'Lampu Navigasi Kapal',map:emTex,emissive:'#ffffff',emissiveMap:emTex,emissiveIntensity:1.15,roughness:.1});

      return {hullMaterial,dsMat,contMat,glassMat,bronzeMat,steelMat,darkMat,emMat};
    }

    function detailedCargoVessel(parent,a,b,terminal=false) {
      const T=k.THREE,ship=k.tag(k.group('',parent),terminal?'kapal-kargo-terminal':'kapal-kargo');
      const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
      ship.position.set((a[0]+b[0])/2+dx*.035,.015,(a[1]+b[1])/2+dz*.035);
      ship.rotation.y=Math.atan2(-dz,dx);ship.scale.setScalar(span/5.82);

      const sstep=(e0,e1,x)=>{const t=Math.max(0,Math.min(1,(x-e0)/(e1-e0||1e-8)));return t*t*(3-2*t);};
      const {dsMat,glassMat,bronzeMat,steelMat,darkMat,emMat}=cargoMaterials;
      const hullMat=cargoMaterials.hullMaterial(terminal);

      const sheerY=x=>x<-2.22?.612+.148*sstep(-2.22,-3.16,x):x>1.12?.612+.026*sstep(1.12,1.45,x):.612;
      const bulwarkY=x=>sheerY(x)+(x<-2.20?.075+.035*sstep(-2.20,-3.16,x):x>1.15?.058:.054);
      const beamZ=x=>x<-1.85?.69*(Math.max(0,Math.min(1,(x+3.18)/1.33))**.58):x>1.45?.69*(1-.30*(Math.max(0,Math.min(1,(x-1.45)/1.27))**1.65)):.69;
      function hullPt(x,s) {
        const y0=.015,yt=bulwarkY(x),hb=beamZ(x);
        let py,bz;
        if(s<=.16){py=y0;bz=(s/.16)*Math.max(0,hb-.125);}
        else if(s<=.32){const a=((s-.16)/.16)*Math.PI*.5;py=y0+.125*(1-Math.cos(a));bz=Math.max(0,hb-.125)+.125*Math.sin(a);}
        else{py=y0+.125+((s-.32)/.68)*(yt-y0-.125);bz=hb;}
        const yn=Math.max(0,Math.min(1,(py-y0)/Math.max(.1,yt-y0)));
        let px=x,pz=bz;
        if(x<-2.35) {
          const bw=sstep(-2.35,-3.18,x),bulb=Math.exp(-(((yn-.17)/.13)**2));
          px=x+bw*(-.07*(yn**1.35)+.16*((1-yn)**1.7)-.24*bulb);
        }
        if(x<-1.80) {
          const ft=sstep(-1.80,-3.14,x),tu=x<-2.96?Math.max(0,Math.min(1,(-2.96-x)/.22)):0;
          const cap=Math.sqrt(Math.max(0,1-tu*tu));
          const bulbZ=.145*Math.exp(-(((yn-.17)/.13)**2))*sstep(-2.35,-2.95,x)*cap;
          pz=bz*(1-.56*ft*((1-yn)**1.25))*(x<-3.08?cap:1)+bulbZ*Math.sin(Math.min(1,s/.25)*Math.PI*.5);
          if(x<=-3.179) pz=0;
        } else if(x>1.20) {
          const ub=sstep(.30,.54,yn),se=sstep(2.44,1.30,x);
          const sz=bz*(.14+.86*(se**1.35))*se,oz=bz*(.55+.45*ub);
          pz=sz*(1-ub)+oz*ub;
          if(x>2.38&&yn<.46){py+=sstep(2.38,2.72,x)*(.31-y0)*(1-yn/.46);pz*=(.35+.65*sstep(.15,.46,yn));}
        }
        return [px,py,Math.max(0,pz)];
      }

      const UV_DECK=[.02,.02,.98,.23],UV_WALK=[.05,.07,.95,.18],UV_HATCH=[.04,.27,.96,.48],
        UV_WALL=[.03,.52,.97,.67],UV_CLEAN=[.08,.69,.92,.77],UV_FUNNEL=[.03,.79,.47,.99],UV_SOLAS=[.53,.80,.97,.98];
      const bHull=builder(),bDs=builder(),bGlass=builder(),bBronze=builder(),bSteel=builder(),bDark=builder(),bEm=builder();

      // 1. Lofted Hydrodynamic Hull + Bulbous Bow + Propeller + Rudder + Anchors
      const xs=[];
      for(let i=0;i<11;i++) xs.push(-3.18+i*.24/10);
      for(let i=1;i<11;i++) xs.push(-2.94+i*.64/10);
      for(let i=1;i<13;i++) xs.push(-2.30+i*3.50/12);
      for(let i=1;i<=16;i++) xs.push(1.20+i*1.52/16);
      const ss=Array.from({length:21},(_,i)=>i/20),nxC=xs.length,nsC=ss.length;
      const grid=xs.map(x=>ss.map(s=>hullPt(x,s)));
      const hNorms=grid.map((col,i)=>col.map((_,j)=>{
        const a=grid[Math.min(nxC-1,i+1)][j],b=grid[Math.max(0,i-1)][j];
        const c=grid[i][Math.min(nsC-1,j+1)],d=grid[i][Math.max(0,j-1)];
        const dx0=a[0]-b[0],dy0=a[1]-b[1],dz0=a[2]-b[2],dx1=c[0]-d[0],dy1=c[1]-d[1],dz1=c[2]-d[2];
        let nx=dy0*dz1-dz0*dy1,ny=dz0*dx1-dx0*dz1,nz=dx0*dy1-dy0*dx1,l=Math.hypot(nx,ny,nz);
        return l>1e-8?[nx/l,ny/l,nz/l]:[i===0?-1:0,0,1];
      }));
      for(const side of [1,-1]) {
        const base=bHull.pos.length/3;
        for(let i=0;i<nxC;i++) for(let j=0;j<nsC;j++) {
          const [px,py,pz]=grid[i][j],[nx,ny,nz]=hNorms[i][j];
          bHull.pos.push(px,py,side*pz);bHull.norm.push(nx,ny,side*nz);
          const up=Math.max(.02,Math.min(.98,(px+3.32)/6.08*.94+.03)),th=Math.max(0,Math.min(1,(py-.015)/.705));
          bHull.uv.push(side>0?up:1-up,(side>0?.004:.504)+(1-th)*.492);
        }
        for(let i=0;i<nxC-1;i++) for(let j=0;j<nsC-1;j++) {
          const a=base+i*nsC+j,b=a+nsC,c=b+1,d=a+1;
          if(side>0) bHull.idx.push(a,b,c,a,c,d);else bHull.idx.push(a,c,b,a,d,c);
        }
      }
      for(let j=0;j<nsC-1;j++) {
        const [x0,y0,z0]=grid[nxC-1][j],[x1,y1,z1]=grid[nxC-1][j+1];
        const v0=.004+(1-Math.max(0,Math.min(1,(y0-.015)/.705)))*.492,v1=.004+(1-Math.max(0,Math.min(1,(y1-.015)/.705)))*.492;
        bHull.quad([x0,y0,z0],[x0,y0,-z0],[x1,y1,-z1],[x1,y1,z1],[.90,v0],[.96,v0],[.96,v1],[.90,v1],[1,-.08,0]);
      }
      for(const side of [1,-1]) {
        for(let i=0;i<nxC-1;i++) {
          const [px0,yt0,pz0]=grid[i][nsC-1],[px1,yt1,pz1]=grid[i+1][nsC-1];
          const yd0=sheerY(xs[i]),yd1=sheerY(xs[i+1]),iz0=Math.max(0,pz0-.028),iz1=Math.max(0,pz1-.028);
          if(side>0) {
            bHull.quad([px0,yt0,iz0],[px1,yt1,iz1],[px1,yt1,pz1],[px0,yt0,pz0],[.2,.02],[.7,.02],[.7,.006],[.2,.006]);
            bHull.quad([px0,yd0,iz0],[px1,yd1,iz1],[px1,yt1,iz1],[px0,yt0,iz0],[.2,.035],[.7,.035],[.7,.008],[.2,.008]);
          } else {
            bHull.quad([px0,yt0,-pz0],[px1,yt1,-pz1],[px1,yt1,-iz1],[px0,yt0,-iz0],[.2,.006],[.7,.006],[.7,.02],[.2,.02]);
            bHull.quad([px1,yd1,-iz1],[px0,yd0,-iz0],[px0,yt0,-iz0],[px1,yt1,-iz1],[.7,.035],[.2,.035],[.2,.008],[.7,.008]);
          }
        }
        bHull.box(-.25,.075,side*.655,2.30,.014,.055,[.25,.40,.72,.44],{rotX:side*.62});
        bHull.box(-.20,.565,side*.695,3.25,.024,.018,[.20,.08,.78,.10]);
        const yaw=-side*.34;
        bDark.box(-2.68,.55,side*.445,.17,.16,.035,[0,0,1,1],{rotY:yaw});
        bSteel.cyl([-2.68,.61,side*.461],[-2.67,.48,side*.469],.013,.015,8);
        bSteel.box(-2.67,.475,side*.471,.095,.026,.026,[0,0,1,1],{rotY:yaw});
      }
      bHull.cyl([2.28,.148,0],[2.445,.148,0],.052,.036,14,[.82,.38,.92,.44]);
      bSteel.cyl([2.43,.148,0],[2.475,.148,0],.024,.024,12);
      bBronze.cyl([2.465,.148,0],[2.525,.148,0],.033,.029,16);
      bBronze.cyl([2.525,.148,0],[2.565,.148,0],.029,.004,14);
      for(let bi=0;bi<4;bi++) {
        const ang=bi*Math.PI*.5+.35;
        bBronze.box(2.495,.148+.062*Math.cos(ang),.062*Math.sin(ang),.010,.105,.042,[0,0,1,1],{rotX:-ang,rotY:.48});
      }
      bHull.box(2.62,.155,0,.11,.23,.026,[.90,.38,.95,.45],{topScale:[1.12,1.15]});
      bSteel.cyl([2.60,.23,0],[2.60,.32,0],.018,.018,10);

      // 2. Main Deck, Forecastle, Windlasses, Bollards, Railings, Hatch Covers & Lashing Bridges
      for(let i=0;i<nxC-1;i++) {
        const x0=xs[i],x1=xs[i+1],y0=sheerY(x0),y1=sheerY(x1),z0=Math.max(0,beamZ(x0)-.022),z1=Math.max(0,beamZ(x1)-.022);
        const u0=(x0+3.18)/5.90,u1=(x1+3.18)/5.90,yc0=y0+.008*(z0/.69),yc1=y1+.008*(z1/.69);
        bDs.quad([x0,yc0,0],[x0,y0,z0],[x1,y1,z1],[x1,yc1,0],[u0,.125],[u0,.23],[u1,.23],[u1,.125]);
        bDs.quad([x0,y0,-z0],[x0,yc0,0],[x1,yc1,0],[x1,y1,-z1],[u0,.02],[u0,.125],[u1,.125],[u1,.02]);
      }
      const bwy=sheerY(-2.30);
      for(const side of [1,-1]) {
        bDs.box(-2.305,bwy+.062,side*.25,.026,.13,.515,UV_WALL,{rotY:-side*.25});
        const wy=sheerY(-2.68),wz=side*.175;
        bDark.box(-2.68,wy+.022,wz,.22,.036,.17);bDark.box(-2.68,wy+.072,wz,.12,.085,.09);
        bSteel.cyl([-2.68,wy+.082,wz-.105],[-2.68,wy+.082,wz+.105],.016,.016,8);
        bDark.cyl([-2.68,wy+.082,wz+side*.055],[-2.68,wy+.082,wz+side*.082],.048,.048,12);
        bSteel.cyl([-2.68,wy+.082,wz+side*.082],[-2.68,wy+.082,wz+side*.122],.030,.022,10);
        bDark.cyl([-2.68,wy+.105,wz+side*.068],[-2.88,sheerY(-2.88)+.018,side*.24],.013,.013,7);
        const pya=sheerY(2.52);
        bDark.box(2.52,pya+.025,side*.25,.16,.04,.14);
        bDark.cyl([2.52,pya+.065,side*.19],[2.52,pya+.065,side*.31],.036,.036,10);
      }
      bSteel.cyl([-3.10,sheerY(-3.10),0],[-3.12,sheerY(-3.10)+.24,0],.008,.005,7);
      for(const bx of [-2.94,-2.52,-1.95,-1.14,-.05,1.05,1.90,2.60]) {
        const by=sheerY(bx),bz=Math.max(.14,beamZ(bx)-.075);
        for(const side of [1,-1]) {
          bDark.box(bx,by+.008,side*bz,.088,.014,.044);
          for(const d of [-.024,.024]) {
            bDark.cyl([bx+d,by+.012,side*bz],[bx+d,by+.056,side*bz],.012,.012,8);
            bSteel.cyl([bx+d,by+.054,side*bz],[bx+d,by+.062,side*bz],.016,.016,8);
          }
        }
      }
      const addRail=(pts,rh=.068)=>{
        for(let i=0;i<pts.length-1;i++) {
          const [x0,z0]=pts[i],[x1,z1]=pts[i+1],y0=sheerY(x0),y1=sheerY(x1);
          bSteel.cyl([x0,y0+rh,z0],[x1,y1+rh,z1],.0045,.0045,5,undefined,1,false);
          bSteel.cyl([x0,y0+rh*.52,z0],[x1,y1+rh*.52,z1],.0035,.0035,5,undefined,1,false);
          const n=Math.max(1,Math.round(Math.hypot(x1-x0,z1-z0)/.28));
          for(let p=i?1:0;p<=n;p++){const t=p/n,px=x0+t*(x1-x0),pz=z0+t*(z1-z0),py=sheerY(px);bSteel.cyl([px,py,pz],[px,py+rh,pz],.0042,.0042,5);}
        }
      };
      for(const side of [1,-1]) {
        addRail([[-2.18,side*.635],[-1.10,side*.642],[0,side*.642],[1.12,side*.642]]);
        addRail([[1.20,side*.642],[2.05,side*.595],[2.65,side*.445]]);
      }
      addRail([[2.65,-.445],[2.65,.445]]);
      // Lengthen the straight midbody for seven working bays. Keep the bow fittings,
      // shaft and propeller at their original length and the crane landing plane at .612.
      if(terminal) {
        const forward=-1.85,aft=1.12,extra=4.12,beamScale=.78/.69;
        for(const part of [bHull,bDs,bBronze,bSteel,bDark]) {
          for(let i=0;i<part.pos.length;i+=3) {
            const x=part.pos[i], fraction=T.MathUtils.clamp((x-forward)/(aft-forward),0,1);
            part.pos[i]+=extra*fraction-2.12;
            part.pos[i+2]*=beamScale;
            const sx=x>forward && x<aft?1+extra/(aft-forward):1;
            const nx=part.norm[i]/sx,ny=part.norm[i+1],nz=part.norm[i+2]/beamScale;
            const length=Math.hypot(nx,ny,nz)||1;
            part.norm[i]=nx/length;part.norm[i+1]=ny/length;part.norm[i+2]=nz/length;
          }
        }
        for(let i=1;i<bDs.pos.length;i+=3) bDs.pos[i]-=.037;
        shipPowerInlet(k,ship);
      }
      const bayCenters=terminal?Array.from({length:7},(_,bay)=>-3.89+bay*1.10):[-1.68,-.59,.50];
      const hatchOffset=terminal?-.037:0;
      for(const bx of bayCenters) {
        bDs.box(bx,.625+hatchOffset,0,1.01,.028,1.03,UV_HATCH,{skipBottom:true});
        for(const s of [-1,1]) bDs.box(bx,.643+hatchOffset,s*.265,1.03,.012,.505,UV_HATCH,{skipBottom:true});
      }
      const lashStations=terminal?[bayCenters[0]-.55,...bayCenters.map(x=>x+.55)]:[-2.225,-1.135,-.045,1.045];
      for(const lx of lashStations) {
        for(const lz of [-.54,-.18,.18,.54]) bDs.box(lx,.739,lz,.026,.25,.026,UV_WALL);
        bDs.box(lx,.864,0,.056,.016,1.12,UV_HATCH);
        bSteel.cyl([lx-.024,.924,-.55],[lx-.024,.924,.55],.0038,.0038,5);
        if(lx!==lashStations[0]) for(const s of [-1,1]) {
          bSteel.cyl([lx,.854,s*.27],[lx-.045,.652,s*.50],.0032,.0032,5);
          bSteel.cyl([lx,.854,s*.27],[lx-.045,.652,s*.04],.0032,.0032,5);
        }
      }
      bHull.mesh(ship,hullMat,ship.name+' mesh');
      bDs.mesh(ship,dsMat,'Dek dan perlengkapan mesh');
      bBronze.mesh(ship,bronzeMat,'Baling-baling perunggu mesh');
      bSteel.mesh(ship,steelMat,'Perlengkapan baja mesh');
      bDark.mesh(ship,darkMat,'Mesin dek mesh');

      // 3. Upper tiers leave clearance for loads that move with the cranes.
      const contSlots=terminal?[]:[
        [-1.68,.648,-.27,0,true],[-1.68,.648,.27,2,true],[-.59,.648,-.27,3,true],
        [-.59,.648,.27,0,true],[.50,.648,-.27,1,true],[.50,.648,.27,2,true],
        [-.59,1.108,-.27,1,false],[-.59,1.108,.27,3,false],[.50,1.108,-.27,0,false],[.50,1.108,.27,1,false]
      ];
      if(terminal) {
        bayCenters.forEach((x,bay)=>{
          for(const side of [-1,1]) {
            const craneBay=bay%2===1 && side>0;
            const tiers=craneBay?1:(side<0 && (bay===2 || bay===4)?3:2);
            for(let tier=0;tier<tiers;tier++) contSlots.push([x,.612+tier*cargoHeight,side*.28,undefined,true]);
          }
        });
      }
      contSlots.forEach(([cx,cy,cz,v,tagged],idxSlot)=>{
        container(ship,cx,cy,cz,0,v,tagged?'':'Peti kemas atas 0'+(idxSlot-5));
      });

      // 4. Multi-Deck Superstructure, Bridge Wings, Reflective Wheelhouse, SOLAS Lifeboats, Funnel & Radar Mast
      const bridge=k.group('Anjungan',ship);bridge.position.set(terminal?3.72:1.72,terminal?-.037:0,0);
      const aDs=builder(),aGl=builder(),aSt=builder(),aDk=builder(),aEm=builder();
      const y0=.638,h1=.302,y2=y0+h1+.020,h2=.26,y3=y2+h2+.020,h3=.23,yBr=y3+h3,yb=yBr+.028,hb=.245,yRoof=yb+hb;
      const win=(cx,cy,cz,w,h,face)=>{
        if(face==='fwd'){aDk.box(cx+.003,cy,cz,.012,h+.018,w+.018);aGl.box(cx,cy,cz,.012,h,w);}
        else if(face==='aft'){aDk.box(cx-.003,cy,cz,.012,h+.018,w+.018);aGl.box(cx,cy,cz,.012,h,w);}
        else{const s=face==='port'?1:-1;aDk.box(cx,cy,cz-s*.003,w+.018,h+.018,.012);aGl.box(cx,cy,cz,w,h,.012);}
      };
      aDs.box(.02,y0+h1*.5,0,.96,h1,1.06,UV_WALL,{skipBottom:true});
      aDs.box(.02,y0+h1+.010,0,1.02,.022,1.12,UV_CLEAN,{topUv:UV_WALK});
      aDs.box(-.02,y2+h2*.5,0,.80,h2,.90,UV_WALL,{skipBottom:true});
      aDs.box(-.02,y2+h2+.010,0,.88,.020,.98,UV_CLEAN,{topUv:UV_WALK});
      aDs.box(-.05,y3+h3*.5,0,.68,h3,.78,UV_WALL,{skipBottom:true});
      aDs.box(-.08,yBr+.014,0,.76,.028,.92,UV_CLEAN,{topUv:UV_WALK});
      aDs.box(-.17,yBr+.014,0,.36,.028,1.42,UV_CLEAN,{topUv:UV_WALK});
      for(const wz of [-.34,-.14,.14,.34]) win(-.464,y0+.18,wz,.10,.085,'fwd');
      for(const wz of [-.28,-.09,.09,.28]) win(-.424,y2+.145,wz,.11,.09,'fwd');
      for(const wz of [-.23,0,.23]) win(-.394,y3+.13,wz,.13,.085,'fwd');
      for(const [s,fn] of [[1,'port'],[-1,'stbd']]) {
        aDk.box(-.26,y0+.11,s*.533,.10,.19,.014);aDs.box(-.26,y0+.11,s*.538,.084,.174,.010,UV_HATCH);
        for(const px of [-.06,.10,.26,.40]) {
          aSt.torus(px,y0+.18,s*.533,.032,.006,12,5,'z');
          aGl.cyl([px,y0+.18,s*.528],[px,y0+.18,s*.536],.028,.028,10);
        }
        for(const wx of [-.24,-.06,.12,.28]) win(wx,y2+.145,s*.454,.105,.085,fn);
        for(const wx of [-.20,0,.18]) win(wx,y3+.13,s*.394,.11,.085,fn);
        aDs.box(-.17,yBr-.075,s*.53,.24,.15,.28,UV_CLEAN,{topScale:[1.1,1.25]});
        // Enclosed SOLAS orange lifeboat on gravity davits
        const lx=.06,ly=y2+.11,lz=s*.585;
        for(const dd of [-.15,.15]) {
          aSt.box(lx+dd,y2+.055,s*.50,.022,.11,.04);
          aSt.cyl([lx+dd,y2+.10,s*.49],[lx+dd,ly+.095,lz],.011,.009,7);
          aSt.cyl([lx+dd,ly+.095,lz],[lx+dd,ly+.035,lz],.004,.004,5);
        }
        aDs.cyl([lx-.13,ly,lz],[lx+.13,ly,lz],.052,.052,12,UV_SOLAS,.92);
        aDs.cyl([lx-.21,ly+.004,lz],[lx-.13,ly,lz],.010,.052,12,UV_SOLAS,.92);
        aDs.cyl([lx+.13,ly,lz],[lx+.21,ly+.004,lz],.052,.012,12,UV_SOLAS,.92);
        aGl.box(lx+.08,ly+.048,lz,.065,.028,.062);
        // Bridge wing wind-dodger, thruster console, SOLAS lifebuoy & Red/Green navigation light
        const wo=s*.705,wm=s*.5675,ws=.275;
        aDs.box(-.34,yb+.052,wm,.022,.105,ws,UV_CLEAN);
        aDs.box(-.17,yb+.052,wo-s*.011,.35,.105,.022,UV_CLEAN);
        aDs.box(0,yb+.052,wm,.022,.105,ws,UV_CLEAN);
        aDk.box(-.27,yb+.062,s*.61,.055,.11,.085);
        aEm.box(-.265,yb+.120,s*.61,.040,.008,.065,[.55,.55,.95,.95],{rotZ:.25});
        aDs.torus(-.17,yb+.055,wo+s*.012,.036,.011,12,6,'z',UV_SOLAS);
        aDk.box(-.31,yb+.085,wo+s*.014,.068,.048,.036);
        aEm.cyl([-.325,yb+.072,wo+s*.018],[-.325,yb+.104,wo+s*.018],.015,.015,10,s>0?[.05,.05,.45,.45]:[.55,.05,.95,.45]);
      }
      aDs.box(-.08,yb+.052,0,.54,.105,.88,UV_CLEAN,{topScale:[1.05,1.02],topOffset:[-.015,0],skipBottom:true});
      aDk.box(-.24,yb+.095,0,.11,.09,.56);
      for(const sz of [-.18,0,.18]) aEm.box(-.21,yb+.148,sz,.05,.010,.09,[.55,.55,.95,.95],{rotZ:.35});
      const yw0=yb+.102,yw1=yRoof-.018,xb0=-.362,xb1=-.396,pw=.82/7;
      for(let i=0;i<7;i++) {
        const za=-.41+i*pw+.008,zb=-.41+(i+1)*pw-.008;
        aGl.quad([xb0,yw0,za],[xb0,yw0,zb],[xb1,yw1,zb],[xb1,yw1,za],[0,1],[1,1],[1,0],[0,0]);
        aDk.cyl([xb0+.004,yw0-.004,za-.008],[xb1+.004,yw1+.004,za-.008],.008,.008,5);
      }
      aDk.cyl([xb0+.004,yw0-.004,.41],[xb1+.004,yw1+.004,.41],.008,.008,5);
      for(const s of [1,-1]) {
        const zs=s*.436;
        for(let i=0;i<4;i++) {
          const xa=xb0+.03+i*.13,xb=xa+.108,xat=xa-.025*(1-i/3.5),xbt=xb-.025*(1-(i+.8)/3.5);
          if(s>0) aGl.quad([xa,yw0,zs],[xb,yw0,zs],[xbt,yw1,zs],[xat,yw1,zs],[0,1],[1,1],[1,0],[0,0]);
          else aGl.quad([xb,yw0,zs],[xa,yw0,zs],[xat,yw1,zs],[xbt,yw1,zs],[0,1],[1,1],[1,0],[0,0]);
          aDk.cyl([xa-.011,yw0,zs],[xat-.011,yw1,zs],.009,.009,5);
        }
        aDs.box(.14,(yw0+yw1)*.5,s*.36,.12,yw1-yw0,.16,UV_CLEAN);
      }
      aDs.box(.19,(yw0+yw1)*.5,0,.024,yw1-yw0,.58,UV_CLEAN);
      for(const wz of [-.16,.16]) win(.204,(yw0+yw1)*.5,wz,.13,.095,'aft');
      aDs.box(-.11,yRoof,0,.67,.036,.96,UV_CLEAN);
      aDk.box(-.42,yRoof-.008,0,.075,.016,.96,[0,0,1,1],{rotZ:.14});
      const rPts=[[-.41,-.45],[-.41,.45],[.19,.45],[.19,-.45],[-.41,-.45]],my0=yRoof+.018;
      for(let i=0;i<4;i++) {
        const [x0,z0]=rPts[i],[x1,z1]=rPts[i+1];
        aSt.cyl([x0,my0+.058,z0],[x1,my0+.058,z1],.004,.004,5);
        for(const t of [0,.5]) aSt.cyl([x0+t*(x1-x0),my0,z0+t*(z1-z0)],[x0+t*(x1-x0),my0+.058,z0+t*(z1-z0)],.004,.004,5);
      }
      aDs.box(.42,1.12,0,.34,.34,.36,UV_WALL);
      aDs.cyl([.41,1.25,0],[.50,1.93,0],.175,.135,18,UV_FUNNEL,.72);
      aDk.cyl([.495,1.91,0],[.505,1.945,0],.132,.126,16,[0,0,1,1],.72);
      for(const ex of [-.042,.042]) aSt.cyl([.50+ex,1.92,0],[.515+ex,2.02,0],.028,.026,10);
      for(const sz of [-.30,.30]) {
        aSt.cyl([.06,my0,sz],[.06,my0+.055,sz],.022,.016,8);
        aDs.sphere(.06,my0+.095,sz,.058,.058,.058,14,9,UV_CLEAN);
      }
      aSt.cyl([-.08,my0,0],[-.05,my0+.56,0],.026,.012,10);
      aSt.cyl([.05,my0,0],[-.06,my0+.34,0],.013,.010,7);
      aSt.box(-.11,my0+.21,0,.11,.012,.16);aDk.box(-.13,my0+.23,0,.036,.028,.042);
      aDs.box(-.13,my0+.252,0,.022,.022,.28,UV_CLEAN,{rotY:.32});
      aSt.box(-.08,my0+.38,0,.085,.010,.12);aDk.box(-.095,my0+.398,0,.030,.024,.034);
      aDs.box(-.095,my0+.418,0,.018,.018,.21,UV_CLEAN,{rotY:-.45});
      aSt.cyl([-.055,my0+.45,-.22],[-.055,my0+.45,.22],.006,.006,6);
      for(const wz of [-.19,.19]) aSt.cyl([-.055,my0+.45,wz],[-.055,my0+.60,wz],.0028,.0014,5);
      aEm.cyl([-.082,my0+.30,0],[-.082,my0+.33,0],.014,.014,8,[.05,.55,.45,.95]);
      aEm.sphere(-.05,my0+.575,0,.016,.018,.016,8,6,[.05,.55,.45,.95]);

      aDs.mesh(bridge,dsMat,'Anjungan mesh');
      aGl.mesh(bridge,glassMat,'Kaca anjungan mesh');
      aSt.mesh(bridge,steelMat,'Mast radar mesh');
      aDk.mesh(bridge,darkMat,'Bingkai anjungan mesh');
      aEm.mesh(bridge,emMat,'Lampu navigasi mesh');
      return ship;
    }
    function feederVessel(a,b) {
      const ship=k.tag(k.group('',g),'kapal-feeder');
      const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
      ship.position.set((a[0]+b[0])/2+dx*.035,.015,(a[1]+b[1])/2+dz*.035);
      ship.rotation.y=Math.atan2(-dz,dx);ship.scale.setScalar(span/5.82);
      const outline=[[-3.12,0],[-2.42,-.68],[1.99,-.68],[2.66,-.41],[2.70,.41],[1.99,.68],[-2.42,.68]];
      const hull=[];
      for(let i=0;i<outline.length;i++) {
        const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
        const a=[x,.61,z],b=[u,.61,v],c=[x*.97,.23,z*.85],d=[u*.97,.23,v*.85],
          e=[x*.91,.015,z*.66],f=[u*.91,.015,v*.66];
        const topside=P.navy,bottom=P.coral;
        hull.push([a,b,c,topside],[c,b,d,topside],[c,d,e,bottom],[e,d,f,bottom],[[0,.61,0],b,a,'#a6a69c']);
      }
      k.faces(ship,hull);
      for(let i=0;i<4;i++) container(ship,-1.68+Math.floor(i/2)*1.09,.612,i%2?.27:-.27,0,i);
      const bridge=k.group('Anjungan',ship);
      bridge.position.set(1.72,0,0);
      k.box(bridge,P.white,0,1.02,0,.88,.80,1.01);
      const roof=1.49;
      k.box(bridge,'#384f60',0,roof-.15,0,1.00,.24,1.14);
      for(const side of [-1,1]) for(const x of [-.32,0,.32]) k.box(bridge,P.white,x,roof-.15,side*.574,.026,.23,.018);
      k.box(bridge,P.white,0,roof,0,1.07,.085,1.19);
      k.cyl(bridge,P.slate,.51,1.28,0,.14,.13,.85);
      k.beam(bridge,P.slate,[.01,roof,0],[.01,roof+.47,0],.032);
    }
    detailedCargoVessel(g,berth(7.60,channelWidth-.72),berth(1.00,channelWidth-.72));
    const inner=quayFrame(basin[1],basin[2]);
    feederVessel(inner.point(inner.length*.85,-.69),inner.point(inner.length*.23,-.69));
    // The three transverse trolleys line up with the upper tiers of alternate ship bays.
    const shipStation=craneStation+.59*workingShipScale/siteScale,span=5.82*workingShipScale;
    detailedCargoVessel(g,seaBerth.point(shipStation-.535*span,shipOffset),
      seaBerth.point(shipStation+.465*span,shipOffset),true);
    shorePowerStation(k,g,shipStation);

    const craneSpacing=2.20*workingShipScale/siteScale;
    for(const x of [-.67,.67]) {
      const from=seaBerth.point(craneStation-craneSpacing-1.20,-craneSetback+x/siteScale);
      const to=seaBerth.point(craneStation+craneSpacing+1.20,-craneSetback+x/siteScale);
      k.beam(deck,'#859095',[from[0],.835,from[1]],[to[0],.835,to[1]],.031);
    }
    for(const [bay,phase] of [[0,0],[-1,8],[1,16]]) {
      const station=craneStation+bay*craneSpacing;
      const crane=k.tag(k.group('',g),'derek');
      const [cx,cz]=seaBerth.point(station,-craneSetback);
      lampAt(crane,-.35,5.69,0,.31,'#ff5443');
      lampAt(crane,-.64,3.82,1.03,.38);
      lampAt(crane,0,.029,0,-1.36);
      crane.position.set(cx,.822,cz);crane.rotation.y=seaBerth.angle+Math.PI/2;
      for(const z of [-.84,.84]) {
        for(const x of [-.67,.67]) {
          k.box(crane,P.slate,x,.08,z,.36,.16,.32);
          k.beam(crane,'#dfdfdc',[x,.12,z],[x*.79,3.57,z],.092);
        }
        k.beam(crane,'#c9cdd0',[-.64,.36,z],[.54,2.83,z],.044);
        k.beam(crane,'#c9cdd0',[.64,.36,z],[-.54,2.83,z],.044);
        k.box(crane,'#dfdfdc',0,3.32,z,1.47,.19,.17);
      }
      for(const x of [-.53,.53]) k.box(crane,'#dfdfdc',x,3.48,0,.17,.17,1.86);
      const boomStart=yardReach-.42,boomEnd=shipReach+.49;
      for(const z of [-.29,.29]) {
        for(const y of [3.66,4.00]) k.box(crane,'#f5f4ed',(boomStart+boomEnd)/2,y,z,boomEnd-boomStart,.084,.08);
        for(let j=0;j<13;j++) {
          const x=boomStart+(boomEnd-boomStart)*j/13,dx=(boomEnd-boomStart)/13;
          k.beam(crane,'#f5f4ed',[x,j%2?4:3.66,z],[x+dx,j%2?3.66:4,z],.038);
        }
        k.beam(crane,'#dfdfdc',[-.46,3.70,z],[-.35,5.62,z],.066);
        for(const x of [boomStart+.17,boomEnd-.13]) k.beam(crane,P.slate,[-.35,5.62,z],[x,4.02,z],.025);
      }
      k.box(crane,'#f5f4ed',-.35,5.61,0,.17,.10,.68);
      k.box(crane,'#c9cdd0',-.64,3.80,.65,.69,.49,.49);
      k.box(crane,'#536672',-.54,3.86,.904,.39,.22,.015);
      const trolley=k.group('Troli rel',crane);trolley.userData.work='trolley';
      k.box(trolley,'#98444a',0,3.57,0,.40,.12,.76);
      const ropes=k.group('Kabel angkat',trolley);ropes.userData.work='ropes';ropes.position.y=cableTop;
      for(const z of [-.25,.25]) k.cyl(ropes,P.slate,0,-.5,z,.017,.017,1,6);
      const head=k.group('Spreader',trolley);head.userData.work='spreader';
      k.box(head,'#ac3b3f',0,.042,0,.47,.084,1.13);
      const freight=container(crane,0,0,0,Math.PI/2,[2,4,0][bay+1]);freight.userData.work='craneLoad';
      freight.scale.setScalar(workingShipScale);
      for(const part of [trolley,ropes,head,freight]) part.userData.cranePhase=phase;
    }

    for(const [index,across] of [-.63,channelWidth+.63].entries()) {
      const [x,z]=berth(1.50,across),{unit,truck,lift}=makeForklift(k,g);
      unit.position.set(x,.823,z);unit.rotation.y=-jettyAngle;
      const pallet=k.group('Palet barang',unit);
      for(const [part,work] of [[truck,'truck'],[lift,'fork'],[pallet,'pallet']]) {
        part.userData.work=work;part.userData.shift=index*9;
      }
      for(const pz of [-.24,0,.24]) k.box(pallet,P.wood,0,.054,pz,.65,.108,.065);
      k.box(pallet,'#bd996e',0,.127,0,.70,.038,.56);
      for(const pz of [-.137,.137]) k.box(pallet,P.cream,0,.315,pz,.64,.34,.255);
      for(const px of [-.20,.20]) k.box(pallet,'#9eabb0',px,.49,0,.026,.014,.54);
    }
    g.traverse(part=>{if(part.userData.work) poseWork(part,0);});
  }

  function makeForklift(k,parent) {
    const unit=k.tag(k.group('',parent),'forklift');
    const truck=k.group('Sasis forklift',unit),lift=k.group('Kereta garpu',truck);
    for(const dx of [-.38,.37]) for(const side of [-1,1]) {
      k.cyl(truck,P.slate,dx,.20,side*.26,.20,.20,.11,12).rotation.x=Math.PI/2;
      k.cyl(truck,P.frame,dx,.20,side*.319,.09,.09,.012,10).rotation.x=Math.PI/2;
    }
    k.box(truck,P.yellow,0,.40,0,.96,.39,.58);
    k.box(truck,P.slate,.09,.66,0,.31,.09,.39);
    k.box(truck,P.slate,.22,.78,0,.07,.28,.38);
    for(const side of [-1,1]) {
      k.box(truck,P.slate,.37,.82,side*.25,.054,.66,.054);
      k.box(truck,P.navy,-.48,.70,side*.23,.08,1.30,.07);
      k.box(lift,P.slate,-.54,.20,side*.16,.065,.35,.06);
      k.box(lift,P.slate,-.82,.054,side*.16,.62,.056,.077);
    }
    k.box(truck,P.blue,.02,1.15,0,.82,.08,.68);
    k.box(lift,P.frame,-.54,.23,0,.07,.085,.48);
    return {unit,truck,lift};
  }

  function chargingArea(k,root) {
    const station=k.tag(k.group('',root),'stasiun-pengisian'),fleet=k.group('Kendaraan area pengisian',root);
    for(const group of [station,fleet]) {
      group.position.set(chargeOrigin[0],.823,chargeOrigin[1]);group.rotation.y=chargeQuay.angle;
    }
    for(const x of [-2.78,0,2.78]) {
      const roof=k.tag(k.group('',station),'kanopi-parkir');
      roof.position.x=x;
      lampAt(roof,0,1.48,1.19,.37,'#b1ecff');
      lampAt(roof,0,.041,1.38,-1.30,'#a5eaff');
      for(const side of [-1,1]) {
        const px=side*.95;
        k.box(roof,P.slate,px,.76,.30,.072,1.52,.08);
        k.beam(roof,P.frame,[px,1.18,.30],[px,1.50,.90],.033);
      }
      k.box(roof,P.navy,0,1.53,.66,2.43,.069,1.0);
      k.box(roof,P.white,0,1.585,.66,2.48,.065,1.04);
      k.box(roof,P.blue,-.86,1.625,.66,.57,.018,.94);
      const bolt=[[.065,-.33],[-.16,.043],[-.031,.043],[-.062,.33],[.165,-.072],[.025,-.072]];
      const triangles=k.THREE.ShapeUtils.triangulateShape(bolt.map(([u,v])=>new k.THREE.Vector2(u,v)),[]);
      k.faces(roof,triangles.map(([a,b,c])=>[c,b,a].map(i=>[-.86+bolt[i][0],1.639,.66+bolt[i][1]]).concat(P.white)));
    }
    // Local X follows the quay, local +Z faces the access aisle.
    k.box(station,'#b6c7c7',0,.028,.38,8.06,.056,.38);
    for(const bay of chargeBays) {
      const {x,moving}=bay,kind=bay.vehicle||'ev',fork=kind==='forklift';
      const z=fork?1.34:1.22,h=fork?.44:.13;
      const laneEnd=fork?2.58:2.17;
      for(const side of [-1,1]) k.box(station,'#9dbbbb',x+side*.48,.006,(.54+laneEnd)/2,.028,.009,laneEnd-.54);
      k.box(station,'#9dbbbb',x,.006,laneEnd,.99,.009,.026);
      const px=x-.31;
      k.box(station,P.navy,px,.46,.45,.27,.82,.26);
      k.box(station,P.white,px,.49,.467,.23,.73,.25);
      k.box(station,P.slate,px,.647,.599,.168,.168,.022);
      k.box(station,'#9ceadd',px,.67,.612,.125,.042,.012);
      k.box(station,'#8ea6ae',px,.562,.603,.094,.027,.018);
      // A coiled lead ends at a guide. Its straight end extends to the vehicle inlet.
      const guide=.66,inlet=z-(fork?.487:.391),travel=inlet-guide,cord='#354657';
      const points=[[px-.045,.49,.59],[px-.11,.40,.67],[px-.11,.20,.69],
        [px-.035,.13,.72],[x-.09,.14,.72],[x,h,guide]];
      for(let i=1;i<points.length;i++) k.beam(station,cord,points[i-1],points[i],.023,8);
      const lead=k.group('Ujung kabel '+kind,station),plug=k.group('Konektor '+kind,station);
      lead.position.set(x,h,guide);k.beam(lead,cord,[0,0,0],[0,0,travel],.024,8);
      plug.position.set(x,h,inlet);k.box(plug,P.navy,0,0,-.039,.078,.068,.078);
      k.box(plug,'#64bfc1',0,0,-.015,.081,.071,.018);
      const lamp=k.group('Indikator pengisian '+kind,station);
      lamp.position.set(px-.075,.748,.607);
      k.box(lamp,'#39cf9f',.075,0,0,.15,.041,.020);
      if(moving) {
        for(const [part,joint] of [[lead,'lead'],[plug,'plug'],[lamp,'lamp']]) {
          part.userData.charging={kind,joint,guide,travel};
        }
      }
      const vehicle=fork?makeForklift(k,fleet).unit:parkedCar(k,fleet,x<0?P.blue:P.white);
      // spread() widens the site once, before the first animation frame.
      vehicle.position.set(x/siteScale,0,z/siteScale);vehicle.rotation.y=Math.PI/2;
      k.box(vehicle,P.slate,fork?.485:.389,h,0,.008,.080,.093);
      if(moving) vehicle.userData.chargeTrip=kind;
      if(moving && !fork) vehicle.userData.catalogPreview=true;
    }
  }

  // Both paths are in the berth frame, in installed units. The forklift travels
  // forks-first to the jetty and reverses into its bay. The EV backs out, then
  // drives a loop on the service apron and returns nose-first to its inlet.
  function chargingRoutes(T) {
    const curve=pts=>new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)));
    const truck=chargeBays.find(b=>b.vehicle==='forklift').x,ev=chargeBays.find(b=>b.moving&&!b.vehicle).x;
    return {
      forklift:curve([[truck,1.34],[truck,2.08],[truck-.22,2.87],[-4.36,3.55],[-5.23,3.75],[-5.93,3.75]]),
      reverse:curve([[ev,1.22],[ev,1.82],[ev-.14,2.50],[ev-.61,3.00],[ev-1.32,3.13],[ev-1.49,3.13]]),
      loop:curve([[ev-1.49,3.13],[ev-.7,3.13],[1.5,3.13],[3.49,3.13],[4.04,3.3],[4.20,3.66],
        [3.99,4.02],[3.42,4.13],[1.17,4.13],[ev+.66,3.97],[ev+.12,3.45],[ev,2.75],[ev,1.82],[ev,1.22]])
    };
  }
  function eased(t,start,end) {
    const u=range(t,start,end);return u*u*(3-2*u);
  }
  function chargeTravel(routes,kind,time) {
    const t=time%workDuration;
    let curve,u,backward;
    if(kind==='forklift') {
      curve=routes.forklift;u=eased(t,7,12.6)-eased(t,15,20.5);backward=true;
    } else if(t<9.8) {
      curve=routes.reverse;u=eased(t,6.35,9.5);backward=true;
    } else {
      curve=routes.loop;u=eased(t,9.8,20);backward=false;
    }
    const p=curve.getPointAt(u),d=curve.getTangentAt(u);
    return {p,yaw:Math.atan2(-d.z,d.x)+(backward?Math.PI:0)};
  }
  function chargingContact(kind,time) {
    const t=time%workDuration,start=kind==='forklift'?6.10:5.40,end=kind==='forklift'?20.55:20.05;
    return 1-eased(t,start,start+.82)+eased(t,end,end+.82);
  }

  // At the two stops the spreader can lift free while the load stays on its deck.
  // Each key specifies time, trolley position, spreader underside, load position and load base.
  const liftKeys=[
    [0,shipReach,shipDeck+workingLoadHeight,shipReach,shipDeck],
    [3,shipReach,2.52,shipReach,2.52-workingLoadHeight],
    [7,yardReach,2.52,yardReach,2.52-workingLoadHeight],
    [10,yardReach,workingLoadHeight,yardReach,0],
    [12,yardReach,1.32,yardReach,0],
    [14,yardReach,workingLoadHeight,yardReach,0],
    [16.5,yardReach,2.52,yardReach,2.52-workingLoadHeight],
    [20,shipReach,2.52,shipReach,2.52-workingLoadHeight],
    [22.6,shipReach,shipDeck+workingLoadHeight,shipReach,shipDeck],
    [23.3,shipReach,shipDeck+workingLoadHeight+.22,shipReach,shipDeck],
    [24,shipReach,shipDeck+workingLoadHeight,shipReach,shipDeck]
  ];
  // Truck travel, tine lift and pallet travel. The truck backs clear of the parked pallet.
  const forkKeys=[
    [0,0,0,0],[1.5,0,.31,0],[8.5,6.30,.31,6.30],[10,6.30,0,6.30],
    [11.7,7.22,0,6.30],[13,7.22,0,6.30],[14.7,6.30,0,6.30],
    [16,6.30,.31,6.30],[22.5,0,.31,0],[24,0,0,0]
  ];
  function sampleWork(keys,t) {
    let j=1;
    while(j<keys.length-1 && t>keys[j][0]) j++;
    const a=keys[j-1],b=keys[j],p=(t-a[0])/(b[0]-a[0]),ease=p*p*(3-2*p);
    return a.slice(1).map((v,i)=>v+(b[i+1]-v)*ease);
  }
  // Hoist from the holster, line up with the inlet, then insert straight along its axis.
  const shoreKeys=[
    [0,0,0,0],[.70,0,0,0],[1.55,1,0,0],[3.20,0,1,0],
    [4,0,0,1],[7.8,0,0,1],[8.6,0,1,0],[10.2,1,0,0],[11.1,0,0,0],[12,0,0,0]
  ];
  function shoreTrack(T,node,times) {
    const joint=node.userData.shoreJoint;
    if(joint==='lamp') {
      const keys=[0,4,7.8,12,16,19.8,24],values=[];
      for(const t of keys) {
        const scale=t%12>=4 && t%12<7.8 ? 1 : .01;
        values.push(scale,scale,scale);
      }
      return new T.VectorKeyframeTrack(node.uuid+'.scale',keys,values,T.InterpolateDiscrete);
    }
    const values=[];
    for(const t of times) {
      const weights=sampleWork(shoreKeys,t%12);
      if(joint==='cable') values.push(...weights);
      else {
        const start=shorePlugPoses[0];
        for(let axis=0;axis<3;axis++) {
          let coordinate=start[axis];
          weights.forEach((weight,i)=>{coordinate+=weight*(shorePlugPoses[i+1][axis]-start[axis]);});
          values.push(coordinate);
        }
      }
    }
    return joint==='cable'
      ? new T.NumberKeyframeTrack(node.uuid+'.morphTargetInfluences',times,values)
      : new T.VectorKeyframeTrack(node.uuid+'.position',times,values);
  }
  function poseWork(node,time) {
    const {work,shift,cranePhase}=node.userData,t=(time+(shift??cranePhase??0))%workDuration;
    if(shift!==undefined) {
      const [x,h,load]=sampleWork(forkKeys,t);
      if(work==='truck') node.position.x=x;
      if(work==='fork') node.position.y=h;
      if(work==='pallet') node.position.set(load-.86,Math.max(0,h-.026),0);
    } else {
      const [x,h,load,base]=sampleWork(liftKeys,t);
      if(work==='trolley') node.position.x=x;
      if(work==='spreader') node.position.y=h;
      if(work==='ropes') node.scale.y=cableTop-h-.084;
      if(work==='craneLoad') node.position.set(load,base,0);
    }
  }
  function createOperationsClip(T,root) {
    const tracks=[],times=Array.from({length:workDuration*20+1},(_,i)=>i/20);
    let circuit,chargeRoutes;
    root.traverse(node=>{
      const {trafficPhase,chargeTrip,charging}=node.userData;
      if(node.userData.motion==='heave'||node.userData.motion==='wake') waveTracks(T,node,times,tracks);
      if(node.userData.shoreJoint) tracks.push(shoreTrack(T,node,times));
      if(node!==root && (trafficPhase!==undefined || chargeTrip)) {
        if(chargeTrip) chargeRoutes??=chargingRoutes(T);else circuit??=trafficCircuit(T);
        const positions=[],rotations=[],axis=new T.Vector3(0,1,0),q=new T.Quaternion();
        for(const t of times) {
          let p,yaw;
          if(chargeTrip) ({p,yaw}=chargeTravel(chargeRoutes,chargeTrip,t));
          else {
            const u=(t/workDuration+trafficPhase)%1,tangent=circuit.getTangentAt(u);
            p=circuit.getPointAt(u);yaw=Math.atan2(-tangent.z,tangent.x);
          }
          positions.push(...p.toArray());rotations.push(...q.setFromAxisAngle(axis,yaw).toArray());
        }
        tracks.push(new T.VectorKeyframeTrack(node.uuid+'.position',times,positions),
          new T.QuaternionKeyframeTrack(node.uuid+'.quaternion',times,rotations));
      }
      if(charging) {
        const {kind,joint,guide,travel}=charging,prop=joint==='plug'?'position':'scale',values=[];
        for(const t of times) {
          const extension=chargingContact(kind,t),length=.07+.93*extension;
          if(joint==='plug') values.push(node.position.x,node.position.y,guide+travel*length);
          else if(joint==='lead') values.push(1,1,length);
          else values.push(extension>.999?1:.02,1,1);
        }
        tracks.push(new T.VectorKeyframeTrack(node.uuid+'.'+prop,times,values));
      }
      if(node===root || !node.userData.work) return;
      const prop=node.userData.work==='ropes'?'scale':'position',saved=node[prop].clone(),values=[];
      for(const t of times) {poseWork(node,t);values.push(...node[prop].toArray());}
      node[prop].copy(saved);
      tracks.push(new T.VectorKeyframeTrack(node.uuid+'.'+prop,times,values));
    });
    return tracks.length?new T.AnimationClip('Operasi pelabuhan',workDuration,tracks).optimize():null;
  }

  function vegetation(k,root,rng) {
    const g=k.group('Vegetasi dan batu pesisir',root);
    const occupied=[];
    const clearance=[];
    root.traverse(o=>{
      if(o.userData.assetType==='turbin-angin') clearance.push([o.position.x,o.position.z,2.28]);
      if(o.userData.assetType==='inverter') clearance.push([o.position.x,o.position.z,1.42]);
    });
    for(let i=0;i<1450;i++) {
      const x=(rng()-.5)*44,z=(rng()-.5)*30,a=Math.atan2(z/15,x/22);
      const r=Math.hypot(x/22,z/15)/coast(a), y=landHeight(x,z);
      if(inPolygon(x,z,apron) || inPolygon(x,z,excavation) || clearance.some(([px,pz,r])=>Math.hypot(x-px,z-pz)<r)) continue;
      const shore=r>.78 && r<.946;
      const inland=(z< -7.25 && x<-.7) || (z< -3.9 && x>4.2 && Math.cos(x*.77+z*1.27)>.25)
        || (x<-12.2 && z>3.65 && z<8) || (x>15.7 && z>4.3) || (x>4.9 && x<8.5 && z<.6 && z>-3.2);
      if(!(shore||inland) || r>.946 || y<.38 || (x < -8 && z>-6.7 && z<3.6) ||
        (x>-9.5 && x<5.6 && z>3.4 && z<11.15) || (x>7.45 && x<15.7 && z>-.85 && z<10.8) ||
        (x>6.5 && x<16.63 && z>3.81 && z<9.33) ||
        occupied.some(p=>Math.hypot(x-p[0],z-p[1])<1.30)) continue;
      occupied.push([x,z]);
      tree(k,g,x,y-.05,z,.48+rng()*.45,shore && rng()>.35,rng()*tau);
    }
    for(let i=0;i<69;i++) {
      const a=rng()*tau,r=coast(a)*(.936+rng()*.069),x=22*r*Math.cos(a),z=15*r*Math.sin(a);
      if(inPolygon(x,z,apron) || inPolygon(x,z,excavation)) continue;
      const s=.14+rng()*.34;
      k.gem(g,i%3?'#aaa49a':'#d2be99',x,landHeight(x,z)-.03,z,s*1.65,s*.81,s).rotation.y=a;
    }
  }
  const motionCache=new WeakMap();
  const flowDuration=12, flowAccent='#1a78c2', flowIdle='#f1efea', waveLength=1.86;
  const flowTime=time=>((time%flowDuration)+flowDuration)%flowDuration;
  const dischargeAt=6.55;
  const branchArrival=bank=>3.49+bank*.16;
  // Both the live gauges and glTF animation follow the conduit clock.
  const chargeTimes=Array.from({length:5},(_,bank)=>[
    0,branchArrival(bank),dischargeAt-.45+bank*.08,dischargeAt+bank*.08,flowDuration-.28,flowDuration
  ]);
  function batteryCharge(bank,time) {
    const t=flowTime(time),[,start,full,reverse,low]=chargeTimes[bank];
    return .23+.77*(range(t,start,full)-range(t,reverse,low));
  }
  function flowState(data,time) {
    const t=flowTime(time);
    return {t,head:range(t,data.from,data.to),dir:data.storage && t>=dischargeAt?-1:1};
  }
  function flowMaterial(T,data) {
    const material=new T.MeshStandardMaterial({name:'Konduit maket putih',color:flowIdle,roughness:.72});
    const u={front:{value:0},clock:{value:0},sign:{value:1},length:{value:data.length},
      phase:{value:data.offset},blue:{value:new T.Color(flowAccent)}};
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{flowFront:u.front,flowClock:u.clock,flowSign:u.sign,flowLength:u.length,flowPhase:u.phase,flowBlue:u.blue});
      shader.vertexShader='varying float flowU;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nflowU=uv.x;');
      shader.fragmentShader='varying float flowU;uniform float flowFront,flowClock,flowSign,flowLength,flowPhase;uniform vec3 flowBlue;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          float energized = 1.0 - smoothstep(flowFront-.001,flowFront+.001,flowU);
          diffuseColor.rgb=mix(diffuseColor.rgb,flowBlue,energized);`)
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          float spanPhase=fract((flowPhase+flowU*flowLength*flowSign-flowClock*7.05)/1.86);
          float band=smoothstep(0.0,.12,spanPhase)*(1.0-smoothstep(.30,.46,spanPhase));
          totalEmissiveRadiance+=flowBlue*(.55+1.85*band)*energized;`);
    };
    return {material,u};
  }
  function grid(T,root) {
    const network=new T.Group();network.name='Jaringan aliran energi';network.userData.assetType='jaringan-energi';root.add(network);
    let laid=0;
    const foam=new T.MeshStandardMaterial({name:'Busa putih · penyangga',color:'#eef3f8',roughness:.83});
    const card=new T.MeshStandardMaterial({name:'Karton putih · terminal',color:'#f8f6f0',roughness:.92});
    function fitting(name,pos,w,h,d,mat=card) {
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.name=name;mesh.position.copy(pos);
      mesh.castShadow=mesh.receiveShadow=true;network.add(mesh);return mesh;
    }
    const at=(x,z,y=.992)=>new T.Vector3(x*siteScale,y,z*siteScale);
    const photo=(u,v)=>at(...sitePoint(u,v));
    const unit=(name)=>root.getObjectByName(name).getWorldPosition(new T.Vector3());
    const ground=root.getObjectByName('Pantai dan perbukitan mesh');
    const ray=new T.Raycaster();root.updateMatrixWorld(true);
    function draped(points,floor=.82,clearance=.12) {
      const result=[];
      for(let j=1;j<points.length;j++) {
        const a=points[j-1],b=points[j],n=Math.max(1,Math.ceil(a.distanceTo(b)/.95));
        for(let i=j===1?0:1;i<=n;i++) {
          const p=a.clone().lerp(b,i/n);
          ray.set(new T.Vector3(p.x,20,p.z),new T.Vector3(0,-1,0));
          const hit=ray.intersectObject(ground,false)[0];
          p.y=Math.max(floor,hit?hit.point.y:floor)+clearance;result.push(p);
        }
      }
      return result;
    }
    function line(name,points,window,radius=.080,storage=false) {
      points=points.filter((p,i)=>!i || p.distanceTo(points[i-1])>.008);
      const curve=new T.CurvePath();let start=points[0];
      for(let j=1;j<points.length-1;j++) {
        const p=points[j],prior=points[j-1],next=points[j+1];
        const r=Math.min(.28,p.distanceTo(prior)*.36,p.distanceTo(next)*.36);
        const a=p.clone().add(prior.clone().sub(p).setLength(r)),b=p.clone().add(next.clone().sub(p).setLength(r));
        curve.add(new T.LineCurve3(start,a));curve.add(new T.QuadraticBezierCurve3(a,p,b));start=b;
      }
      curve.add(new T.LineCurve3(start,points.at(-1)));
      const length=curve.getLength(),steps=Math.max(14,Math.ceil(length*8));
      const data={from:window[0],to:window[1],storage,length,offset:laid,radius};
      const {material,u}=flowMaterial(T,data);
      const mesh=new T.Mesh(new T.TubeGeometry(curve,steps,radius,8,false),material);
      mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;network.add(mesh);
      mesh.userData.flow=data;mesh.flowUniforms=u;laid+=length;
    }
    const bus=unit('Transformator daya 01');bus.y=1.04;
    // A transverse busbar joins four separate socket entries behind the transformer skirt.
    // Each lane turns west in socket order. Branches leave the common corridor farther downstream.
    const terminal=i=>new T.Vector3(bus.x-.57+i*.38,1.10,bus.z+.62);
    const knee=(p,z)=>new T.Vector3(p.x,p.y,z*siteScale);
    const cityPort=terminal(0),storagePort=terminal(1),solarPort=terminal(2),plantPort=terminal(3);
    fitting('Rak terminal empat saluran',new T.Vector3(bus.x,1.055,bus.z+.52),1.67,.26,.27);
    for(let i=0;i<4;i++) fitting('Sepatu konduit '+(i+1),terminal(i),.19,.21,.26,foam);
    const ridge=[], turbines=[];
    for(let i=1;i<=6;i++) {
      const p=unit('Turbin angin '+String(i).padStart(2,'0'));turbines.push(p);
      ridge.push(p.clone().add(new T.Vector3(0,0,.97)));
    }
    for(let i=0;i<6;i++) {
      line('Tap turbin '+(i+1),draped([turbines[i],ridge[i]]),[.04,.36],.067);
      if(i<5) line('Kolektor angin '+(i+1),draped(i<3?[ridge[i],ridge[i+1]]:[ridge[i+1],ridge[i]]),[.25,.95],.074);
    }
    const hillRun=draped([ridge[3],at(11.7,-6.75),at(9.23,-4.2),at(8.86,-2.3),at(8.86,-.48)]);
    const north=new T.Vector3(bus.x,.99,bus.z-.52);
    fitting('Terminal suplai utara',north,.22,.22,.27,foam);
    line('PLTB ke bus', [...hillRun,north],[.90,1.55]);
    const inv=at(3.64,11.33), pvSpine=2.66;
    for(let i=0;i<5;i++) {
      const z=4.65+i*1.33;
      line('Kolektor surya '+(i+1),[at(-6.70,z),at(pvSpine,z)],[.45+i*.075,1.23+i*.04],.055);
    }
    line('PLTS ke inverter',[at(pvSpine,4.65),at(pvSpine,11.33),inv],[1.16,1.55]);
    const inv2=at(4.49,11.33);
    line('Inverter ke bus',[inv,inv2,at(5.44,11.33),at(5.44,2.09,1.10),knee(solarPort,2.09),solarPort],[1.55,2.65]);
    line('Bus ke penyimpanan',[storagePort,knee(storagePort,1.80),at(3.26,1.80,1.10),at(3.26,9.91)],[2.75,3.85],.080,true);
    for(let i=0;i<chargeTimes.length;i++) {
      const z=4.63+i*1.32;
      line('Cabang baterai '+(i+1),[at(3.26,z),at(4.18,z,1.05)],[3.12+i*.14,branchArrival(i)],.060,true);
    }
    line('Pembangkit timur ke kolektor',[at(15.7,1.0),at(15.7,-.49),at(12,-.49)],[5.15,5.72]);
    const east=new T.Vector3(bus.x+.76,1.06,bus.z);
    fitting('Terminal suplai timur',east,.26,.21,.20,foam);
    line('Pembangkit barat ke bus',[at(12,1.4),at(12,-.49),at(9.69,-.49),at(9.69,.34,1.06),east],[5.38,6.45]);
    const cityJunction=photo(909,581);
    const polePositions=[at(6.45,1.51),at(3.35,1.51),new T.Vector3(cityJunction.x,1,.70*siteScale)];
    for(const [i,p] of polePositions.entries()) {
      fitting('Tiang penyulang '+(i+1),new T.Vector3(p.x,1.86,p.z),.12,2.04,.12,foam);
      fitting('Lengan tiga fasa',new T.Vector3(p.x,2.89,p.z),.15,.12,.85);
      for(const phase of [-.28,0,.28]) fitting('Isolator',new T.Vector3(p.x,3.02,p.z+phase),.075,.20,.075);
    }
    line('Bus ke pangkal penyulang',[cityPort,knee(cityPort,1.51),at(6.45,1.51,1.10)],[7.55,7.85]);
    const last=polePositions.at(-1);
    for(const [phaseIndex,off] of [-.28,0,.28].entries()) {
      const ends=polePositions.map(p=>new T.Vector3(p.x,3.14,p.z+off));
      line('Naikan fasa '+(phaseIndex+1),[at(6.45,1.51,1.10),new T.Vector3(ends[0].x,1.10,ends[0].z),ends[0]],[7.85,8.03],.034);
      for(let j=1;j<ends.length;j++) {
        const pts=Array.from({length:11},(_,i)=>{const t=i/10,p=ends[j-1].clone().lerp(ends[j],t);p.y-=.19*4*t*(1-t);return p;});
        line('Bentang '+j+' fasa '+(phaseIndex+1),pts,[8.03+(j-1)*.39,8.03+j*.39],.033);
      }
      line('Turunan fasa '+(phaseIndex+1),[ends.at(-1),new T.Vector3(last.x,1.10,last.z+off)],[8.81,8.99],.034);
    }
    line('Penyulang ke kota',[new T.Vector3(last.x,1.10,last.z),cityJunction],[8.99,9.25]);
    const town=unit('Gedung layanan 02');town.y=1.00;town.z+=.78;
    line('Distribusi kota',[cityJunction,photo(947,557),town],[9.25,9.50]);
    const buried=(u,v)=>at(...sitePoint(u,v),-.52);
    const transit=buried(772,551),branch=buried(712,483);
    line('Kota ke pelabuhan',[cityJunction,buried(909,581),buried(852,565),transit],[9.25,9.55]);
    line('Feeder dermaga depan',[transit,buried(735,588),buried(635,632),buried(481,699),buried(353,747),buried(289,763)],[9.50,10.05]);
    const craneFeed=seaBerth.point(craneStation+.84/siteScale,-craneSetback-.67/siteScale);
    line('Feeder derek dan dermaga dalam',[transit,buried(753,511),branch,buried(667,467),buried(545,434),at(...craneFeed,-.52),at(...craneFeed,.86)],[9.50,10.05]);
    const chargeSupply=(s,y)=>at(...chargeQuay.point(chargeQuay.length*.5+s/siteScale,-.45/siteScale),y);
    line('Suplai stasiun pengisian dermaga',[branch,chargeSupply(4.0,-.52),chargeSupply(-3.65,-.52),chargeSupply(-3.65,.91)],[9.80,10.20],.056);
    const compressor=unit('Born kompresor'),expander=unit('Born generator ekspander'),fuelCell=unit('Born generator fuel cell');
    const tray=(socket,z)=>new T.Vector3(socket.x,1.015,z*siteScale);
    line('Bus ke kompresor A-CAES',[plantPort,knee(plantPort,2.38),at(6.36,2.38,1.10),at(6.36,3.80),
      at(7.14,3.80),at(7.14,8.59),tray(compressor,8.59),compressor],[2.75,4.35],.066);
    const collector=at(11.56,8.45,1.015);
    fitting('Kotak pengumpul daya industri',collector,.27,.39,.28);
    line('Ekspander A-CAES ke kolektor',[expander,tray(expander,8.45),collector],[5.45,6.20],.064);
    line('Fuel cell ke kolektor',[fuelCell,tray(fuelCell,8.45),collector],[5.20,6.12],.064);
    // Five independent radial feeders meet at the station's central riser.
    const hub=unit('Gardu lepas pantai');hub.y=.08;
    waveSites.forEach(([x,z],i)=>{
      const route=[at(x,z,.055)];
      // Clear the jacket legs and pass the outer eastern feeder seaward of WEC 2.
      if(i===0)route.push(at(13.18,13.35,.055));
      if(i===3)route.push(at(16.22,14.42,.055),at(15.49,14.17,.055));
      line('WEC '+(i+1)+' ke gardu lepas pantai',[...route,hub],[.04,1.32],.048);
    });
    const landing=[hub,...draped([at(13.58,12.11),at(11.56,10.82)],0,.085)];
    // Cross the raised coastal road at the same height as the plant conduits.
    landing.push(at(11.56,10.54));
    line('Gardu lepas pantai ke kolektor',[...landing,collector],[1.32,2.08],.068);
    // Surface the existing shared feeder between the plant pads and the substation.
    line('Kolektor generator ke bus',[collector,at(11.56,3.34),at(9.52,3.34),
      at(9.52,.66,1.06),east],[2.08,2.74],.079);
    return network;
  }
  function flowRuns(T,root) {
    if(!motionCache.has(root)) {
      const runs=[],gauges=[];
      root.traverse(mesh=>{
        if(mesh.userData.charge) gauges.push(mesh);
        if(!mesh.userData.flow) return;
        if(!mesh.flowUniforms) {
          const {material,u}=flowMaterial(T,mesh.userData.flow);
          mesh.material=material;mesh.flowUniforms=u;
        }
        runs.push(mesh);
      });
      motionCache.set(root,{runs,gauges});
    }
    return motionCache.get(root);
  }
  function updateEnergyFlow(T,root,time) {
    const {runs,gauges}=flowRuns(T,root);
    for(const strip of gauges) strip.scale.x=batteryCharge(strip.parent.userData.bank,time);
    for(const mesh of runs) {
      const {t,head,dir}=flowState(mesh.userData.flow,time),u=mesh.flowUniforms;
      u.front.value=head*1.004-.002;u.clock.value=t;u.sign.value=dir;
    }
  }
  function createEnergyIsland(T) {
    const k=workshop(T),root=k.group('Pulau Energi'),rng=seeded(2031);
    terrain(k,root,rng);roads(k,root);solar(k,root);urban(k,root);wind(k,root);
    industry(k,root);harbor(k,root);chargingArea(k,root);vegetation(k,root,rng);
    offshoreSubstation(k,root);k.bake(root);
    waveFarm(k,root);
    // Widen installed footprints and their setbacks while keeping equipment at its authored size.
    // Nested cargo stays aboard its vessel; street furniture stays with its building.
    function spread(node) {
      node.position.x*=siteScale;node.position.z*=siteScale;
      if(node.userData.siteAssembly || (node.userData.assetType && node.userData.assetType!=='dermaga')) return;
      if(node.isMesh){node.scale.x*=siteScale;node.scale.z*=siteScale;return;}
      node.children.forEach(spread);
    }
    root.children.forEach(spread);
    grid(T,root);updateEnergyFlow(T,root,0);
    return root;
  }
  function createOfficeBuilding(T) {
    const k=workshop(T),root=office(k);k.bake(root);return root;
  }
  function sampleAsset(root,id) {
    let source;
    root.traverse(o=>{if(o.userData.assetType===id && (!source || o.userData.catalogPreview)) source=o;});
    if(!source) throw new RangeError('Jenis aset tidak tersedia: '+id);
    const unit=source.clone();
    unit.name=catalog[id];
    unit.position.set(0,0,0);unit.rotation.set(0,0,0);unit.scale.setScalar(1);
    return unit;
  }
  function createEquipment(T,id) {
    if(!Object.hasOwn(catalog,id)) throw new RangeError('Jenis aset tidak tersedia: '+id);
    if(id==='jaringan-energi') return sampleAsset(createEnergyIsland(T),id);
    if(id==='gedung-kantor') return createOfficeBuilding(T);
    const k=workshop(T),root=k.group('Peralatan');
    if(id==='pohon' || id==='palem') tree(k,root,0,0,0,1,id==='palem',.4);
    else if(id==='konverter-gelombang') waveConverter(k,root);
    else if(id==='turbin-angin') wind(k,root);
    else if(['meja-panel-surya','baterai-bess','inverter'].includes(id)) solar(k,root);
    else if(['transformator','unit-pembangkit','tangki-bola','tangki-hidrogen','tangki-tes',
      'kompresor-acaes','ekspander-acaes','generator-fuel-cell','pipa-proses'].includes(id)) industry(k,root);
    else if(['stasiun-pengisian','kanopi-parkir','mobil'].includes(id)) chargingArea(k,root);
    else if(['menara-kota','gedung-layanan'].includes(id)) urban(k,root);
    else harbor(k,root);
    const unit=sampleAsset(root,id);
    k.bake(unit);
    if(id==='baterai-bess') updateEnergyFlow(T,unit,0);
    return unit;
  }
  const sceneEye=[eye[0]*siteScale,.82+(eye[1]-.82)*siteScale,eye[2]*siteScale];
  globalThis.ArdianAssets={createEnergyIsland,createEquipment,createOfficeBuilding,sampleAsset,createOperationsClip,createWindowLights,updateEnergyFlow,batteryCharge,chargeTimes,flowState,flowDuration,flowAccent,flowIdle,waveLength,catalog,siteScale,referenceView:{eye:sceneEye,target:[0,.82,3*siteScale],focalLength:lens}};
})();
