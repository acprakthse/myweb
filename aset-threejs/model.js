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
    'turbin-angin':'Turbin angin', 'meja-panel-surya':'Meja panel surya', 'baterai-bess':'Kontainer baterai BESS',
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
      const pieces = g.children.filter(o => o.isMesh && !o.userData.siteBoard && !o.morphTargetInfluences);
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

  // Ribbon windows wrap all four elevations. The flagship has a red stair core and radio roof.
  function officeBlock(k,parent,w,d,h,floors,style) {
    const light=style==='light',landmark=style==='landmark';
    const trim=light?'#e1e3e2':'#263039',roof='#43494e',red='#bb3637',pitch=h/floors;
    k.box(parent,trim,0,h/2,0,w,h,d);
    for(let floor=0;floor<floors;floor++) {
      const y=floor*pitch,glassH=pitch*(floor===0?.87:.58);
      const centerY=y+glassH*.5+.024;
      for(const side of [-1,1]) {
        for(const facade of [true,false]) {
          const length=facade?w:d,depth=(facade?d:w)*.5;
          const columns=facade?8:6,cell=length/columns;
          for(let i=0;i<columns;i++) {
            const mid=(i+.5)*cell-length/2;
            const reflection=(i+floor*3+(side<0?1:0))%9;
            const color=reflection===0?'#756e61':reflection<3?'#c49664':reflection<6?'#edc38a':'#ffdaa7';
            const front=side*(depth+.010);
            k.box(parent,color,facade?mid:front,centerY,facade?front:mid,
              facade?cell*.89:.015,glassH,facade?.015:cell*.89);
          }
        }
      }
      k.box(parent,light?'#adb2b3':'#1d252d',0,y+.018,0,w+.065,.036,d+.065);
    }
    const parapet=light?'#e4e6e5':red;
    k.box(parent,roof,0,h+.012,0,w+.05,.055,d+.05);
    for(const side of [-1,1]) {
      k.box(parent,parapet,0,h+.052,side*d/2,w+.065,.105,.06);
      k.box(parent,parapet,side*w/2,h+.052,0,.06,.105,d+.06);
    }
    k.box(parent,'#3f4750',-.19*w,h+.14,-.18*d,w*.31,.26,d*.29);
    for(const x of [.12,.31]) {
      k.box(parent,'#899095',x*w,h+.073,.12*d,.16*w,.105,.19*d);
      k.cyl(parent,'#535e64',x*w,h+.134,.12*d,.056*w,.056*w,.021,10);
    }
    k.box(parent,red,.18*w,.35*pitch,d*.5+.033,.23*w,.70*pitch,.055);
    k.box(parent,'#394451',.18*w,.31*pitch,d*.5+.067,.16*w,.62*pitch,.029);
    k.box(parent,'#ffdaa7',.18*w,.31*pitch,d*.5+.086,.009,.55*pitch,.009);
    if(landmark) {
      k.box(parent,red,w*.48,h*.52,-d*.28,w*.18,h*1.04,d*.44);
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
    const root=group('Gedung perkantoran'), g=group('Fasad lima lantai',root);
    k.pad(g,0,0,5.2,4.65,.22,.22);
    const building=group('Badan kantor',g);building.position.set(0,.22,-.16);
    officeBlock(k,building,3.48,2.90,4.23,5,'dark');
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
    for(let i=0;i<5;i++) {
      const start=g.children.length;
      const x=4.18,z=4.63+i*1.32;
      k.pad(g,x,z,1.98,1.17,.935,.13);
      k.box(g,P.white,x,1.26,z,1.73,.73,.90);
      k.box(g,P.navy,x,1.26,z+.46,1.65,.48,.03);
      for(let j=0;j<5;j++) k.box(g,P.frame,x-.65+j*.32,1.27,z+.49,.04,.46,.035);
      k.box(g,P.yellow,x-.72,1.52,z+.48,.18,.08,.035);
      k.take(g,start,'baterai-bess',x,.805,z);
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

  function urban(k,root) {
    const g=k.group('Kawasan kota',root);
    const towers=[[879,477,2.08,1.58,2.57,4,'light'],[949,483,2.42,1.65,3.07,5,'dark'],
      [1008,496,2.15,1.56,4.32,7,'landmark'],[1079,503,1.99,1.43,2.42,4,'light']];
    for(const [u,v,w,d,h,floors,style] of towers) {
      const [x,z]=sitePoint(u,v),tower=k.tag(k.group('',g),'menara-kota');
      tower.position.set(x,.84,z);
      if(style==='landmark') tower.userData.catalogPreview=true;
      k.box(tower,P.concrete,0,.045,0,w+.18,.09,d+.24);
      const facade=k.group('Fasad kantor',tower);facade.position.y=.09;
      officeBlock(k,facade,w,d,h,floors,style);
    }
    const building=office(k),[bx,bz]=sitePoint(808,492);building.position.set(bx,.84,bz);building.scale.setScalar(.43);g.add(building);
    for(const [u,v,w,d,h] of [[911,504,1.56,1.36,1.28],[995,522,2.00,1.35,1.36],[1053,519,.84,.98,1.20]]) {
      const [x,z]=sitePoint(u,v);
      const start=g.children.length;
      k.box(g,'#e0e2e1',x,.82+h/2,z,w,h,d);
      for(const side of [-1,1]) {
        const front=z+side*(d*.5+.012);
        k.box(g,'#525b60',x,.82+h*.67,front,w+.026,h*.30,.028);
        for(let bay=0;bay<6;bay++) k.box(g,bay%4?'#d5b791':'#9a9286',
          x+(bay-2.5)*w/6,.82+h*.67,front+side*.020,w*.143,h*.24,.012);
        k.box(g,'#717980',x+side*(w*.5+.012),.82+h*.67,z,.027,h*.30,d+.026);
      }
      k.box(g,'#788187',x,.82+h,z,w+.12,.085,d+.12);
      k.box(g,'#5c656b',x-w*.23,.82+h*.185,z+d*.5+.020,w*.20,h*.37,.033);
      k.box(g,'#b7bec2',x-w*.23,.82+h*.38,z+d*.5+.07,w*.28,.034,.15);
      panel(k,g,x,.82+h+.12,z,w*.75,d*.7);
      k.take(g,start,'gedung-layanan',x,.82,z);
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
      k.take(farm,start,'turbin-angin',x,y-.13,z);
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
      k.take(g,start,'unit-pembangkit',x,.89,z).userData.technology='Turbin gas';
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
      for(const dx of [-.29,0,.29]) k.box(unit,P.slate,dx*w,h*.44,d*.5+.014,w*.18,h*.71,.045);
      k.box(unit,P.blue,-w*.28,h*.91,d*.5+.035,.65,.065,.10);
    }
    function container(parent,x,y,z,angle,variant) {
      const c=k.tag(k.group('',parent),'peti-kemas');
      c.position.set(x,y,z);c.rotation.y=angle;
      const paper=['#f8f6f0','#eef3f8','#f3f1ea'][variant%3],edge='#fcfbf8',recess='#d7dbd8';
      k.box(c,paper,0,.230,0,1.00,.422,.487);
      for(const side of [-1,1]) {
        for(let i=0;i<10;i++) k.box(c,paper,(i-4.5)*.092,.231,side*.246,.023,.355,.017);
        for(const h of [.015,.445]) k.box(c,edge,0,h,side*.245,1.03,.03,.020);
        for(const x of [-.500,.500]) k.box(c,edge,x,.23,side*.243,.030,cargoHeight,.024);
        k.box(c,recess,.502,.224,side*.11,.008,.363,.204);
        k.box(c,paper,.507,.224,side*.11,.008,.345,.190);
        k.box(c,edge,.513,.229,side*.104,.008,.365,.010);
      }
      for(let i=0;i<6;i++) k.box(c,paper,(i-2.5)*.155,.445,0,.030,.009,.444);
      return c;
    }
    const bays=[3.18,4.09,5.00,6.38,7.29],rows=[1.55,2.20,3.45,4.10];
    for(const side of [-1,1]) {
      for(const [col,d] of bays.entries()) for(const [row,e] of rows.entries()) {
        const [x,z]=berth(d,side<0?-e:channelWidth+e);
        container(g,x,.822,z,-jettyAngle,col+row);
        if((col===1||col===2) && row>=2) container(g,x,.822+cargoHeight,z,-jettyAngle,col+row+1);
      }
    }
    const [rearX,rearZ]=sitePoint(610,447),rearAngle=-.13;
    for(let i=-1;i<=1;i++) container(g,rearX+i*1.11*Math.cos(rearAngle),.822,rearZ-i*1.11*Math.sin(rearAngle),rearAngle,i+1);
    function vessel(type,a,b,small,working=false) {
      const ship=k.tag(k.group('',g),type);
      const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
      ship.position.set((a[0]+b[0])/2+dx*.035,.015,(a[1]+b[1])/2+dz*.035);
      ship.rotation.y=Math.atan2(-dz,dx);ship.scale.setScalar(span/5.82);
      const outline=working?
        [[-5.30,0],[-5.04,-.38],[-4.38,-.78],[3.92,-.78],[4.65,-.58],[4.72,.48],[4.32,.71],[3.92,.78],[-4.38,.78],[-5.04,.38]]:
        [[-3.12,0],[-2.42,-.68],[1.99,-.68],[2.66,-.41],[2.70,.41],[1.99,.68],[-2.42,.68]];
      const hull=[];
      for(let i=0;i<outline.length;i++) {
        const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
        const sheer=lx=>.61+(working?Math.max(0,-lx-4.38)*.18:0);
        const a=[x,sheer(x),z],b=[u,sheer(u),v],c=[x*.97,.23,z*.85],d=[u*.97,.23,v*.85],
          e=[x*.91,.015,z*.66],f=[u*.91,.015,v*.66];
        const topside=working?'#bd3035':P.navy,bottom=working?'#762e38':P.coral;
        hull.push([a,b,c,topside],[c,b,d,topside],[c,d,e,bottom],[e,d,f,bottom],[[0,.61,0],b,a,working?'#dddcd7':'#a6a69c']);
        if(working) k.beam(ship,'#f2f1eb',a,b,.026,6);
      }
      k.faces(ship,hull);
      if(working) {
        shipPowerInlet(k,ship);
        for(let bay=0;bay<7;bay++) for(const side of [-1,1]) {
          const x=-3.89+bay*1.10,z=side*.28;
          const handling=side>0 && bay%2===1;
          const tiers=handling?1:bay===0 || bay===6?2:2+(side<0 && bay%2===0?1:0);
          for(let tier=0;tier<tiers;tier++) container(ship,x,.612+tier*cargoHeight,z,0,bay+tier+(side+1));
        }
        for(const side of [-1,1]) {
          k.beam(ship,'#f9f7ef',[-4.41,.81,side*.72],[3.71,.81,side*.72],.015);
          for(let i=0;i<15;i++) k.cyl(ship,'#e0e2de',-4.41+i*.58,.715,side*.72,.015,.015,.20,5);
          k.cyl(ship,'#505d61',-4.69,.685,side*.21,.067,.072,.14,9);
          k.cyl(ship,'#505d61',4.37,.69,side*.35,.067,.072,.14,9);
        }
      } else {
        for(let i=0;i<(small?4:6);i++) container(ship,-1.68+Math.floor(i/2)*1.09,.612,i%2?.27:-.27,0,i);
      }
      const aft=working?3.63:1.72,bridge=k.group('Anjungan',ship);
      bridge.position.set(aft,0,0);
      k.box(bridge,P.white,0,1.02,0,.88,.80,1.01);
      if(working) {
        k.box(bridge,P.white,.07,1.44,0,.78,.44,1.01);
        for(const side of [-1,1]) {
          for(const x of [-.24,0,.24]) k.box(bridge,'#475868',x,1.04,side*.511,.125,.12,.016);
          k.box(bridge,'#c6ccd0',0,1.35,side*.54,.95,.06,.14);
        }
      }
      const roof=working?1.85:1.49;
      k.box(bridge,'#384f60',0,roof-.15,0,1.00,.24,1.14);
      for(const side of [-1,1]) for(const x of [-.32,0,.32]) k.box(bridge,P.white,x,roof-.15,side*.574,.026,.23,.018);
      k.box(bridge,P.white,0,roof,0,1.07,.085,1.19);
      k.cyl(bridge,P.slate,.51,1.28,0,.14,.13,.85);
      k.beam(bridge,P.slate,[.01,roof,0],[.01,roof+.47,0],.032);
      if(working) {
        k.gem(bridge,P.white,-.22,roof+.15,.32,.078,.078,.078,1);
        k.box(bridge,P.slate,.01,roof+.36,0,.06,.047,.38);
      }
    }
    vessel('kapal-kargo',berth(7.60,channelWidth-.72),berth(1.00,channelWidth-.72),false);
    const inner=quayFrame(basin[1],basin[2]);
    vessel('kapal-feeder',inner.point(inner.length*.85,-.69),inner.point(inner.length*.23,-.69),true);
    // The three transverse trolleys line up with the upper tiers of alternate ship bays.
    const shipStation=craneStation+.59*workingShipScale/siteScale,span=5.82*workingShipScale;
    vessel('kapal-kargo-terminal',seaBerth.point(shipStation-.535*span,shipOffset),
      seaBerth.point(shipStation+.465*span,shipOffset),false,true);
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
      const freight=container(crane,0,0,0,Math.PI/2,1);freight.userData.work='craneLoad';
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
  function flowState(data,time) {
    const t=((time%flowDuration)+flowDuration)%flowDuration;
    return {t,head:range(t,data.from,data.to),dir:data.storage && t>=6.55?-1:1};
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
    function draped(points) {
      const result=[];
      for(let j=1;j<points.length;j++) {
        const a=points[j-1],b=points[j],n=Math.max(1,Math.ceil(a.distanceTo(b)/.95));
        for(let i=j===1?0:1;i<=n;i++) {
          const p=a.clone().lerp(b,i/n);
          ray.set(new T.Vector3(p.x,20,p.z),new T.Vector3(0,-1,0));
          const hit=ray.intersectObject(ground,false)[0];
          p.y=Math.max(.82,hit?hit.point.y:.82)+.12;result.push(p);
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
    for(let i=0;i<5;i++) {
      const z=4.63+i*1.32;
      line('Cabang baterai '+(i+1),[at(3.26,z),at(4.18,z,1.05)],[3.12+i*.14,3.49+i*.16],.060,true);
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
    const town=unit('Gedung layanan 02');town.y=1.00;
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
    line('Kolektor generator ke bus',[collector,at(11.56,8.45,-.52),at(11.56,3.80,-.52),
      at(12,-.49,-.52),at(12,-.49)],[6.12,6.55],.079);
    return network;
  }
  function flowRuns(T,root) {
    if(!motionCache.has(root)) {
      const runs=[];
      root.traverse(mesh=>{
        if(!mesh.userData.flow) return;
        if(!mesh.flowUniforms) {
          const {material,u}=flowMaterial(T,mesh.userData.flow);
          mesh.material=material;mesh.flowUniforms=u;
        }
        runs.push(mesh);
      });
      motionCache.set(root,runs);
    }
    return motionCache.get(root);
  }
  function updateEnergyFlow(T,root,time) {
    for(const mesh of flowRuns(T,root)) {
      const {t,head,dir}=flowState(mesh.userData.flow,time),u=mesh.flowUniforms;
      u.front.value=head*1.004-.002;u.clock.value=t;u.sign.value=dir;
    }
  }
  function createEnergyIsland(T) {
    const k=workshop(T),root=k.group('Pulau Energi'),rng=seeded(2031);
    terrain(k,root,rng);roads(k,root);solar(k,root);urban(k,root);wind(k,root);
    industry(k,root);harbor(k,root);chargingArea(k,root);vegetation(k,root,rng);k.bake(root);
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
    else if(id==='turbin-angin') wind(k,root);
    else if(['meja-panel-surya','baterai-bess','inverter'].includes(id)) solar(k,root);
    else if(['transformator','unit-pembangkit','tangki-bola','tangki-hidrogen','tangki-tes',
      'kompresor-acaes','ekspander-acaes','generator-fuel-cell','pipa-proses'].includes(id)) industry(k,root);
    else if(['stasiun-pengisian','kanopi-parkir','mobil'].includes(id)) chargingArea(k,root);
    else if(['menara-kota','gedung-layanan'].includes(id)) urban(k,root);
    else harbor(k,root);
    const unit=sampleAsset(root,id);k.bake(unit);return unit;
  }
  const sceneEye=[eye[0]*siteScale,.82+(eye[1]-.82)*siteScale,eye[2]*siteScale];
  globalThis.ArdianAssets={createEnergyIsland,createEquipment,createOfficeBuilding,sampleAsset,createOperationsClip,updateEnergyFlow,flowState,flowDuration,flowAccent,flowIdle,waveLength,catalog,siteScale,referenceView:{eye:sceneEye,target:[0,.82,3*siteScale],focalLength:lens}};
})();
