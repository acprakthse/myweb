'use strict';
(() => {
  const reset = document.getElementById('reset-view');
  const hint = document.getElementById('gesture-hint');
  const views = [];
  function fallback() {
    reset.hidden = true;
    hint.textContent = 'Tampilan gambar. Pilih bagian sel di bawah untuk membandingkan kedua sel.';
    for (const host of document.querySelectorAll('.viewport')) {
      host.querySelector('img').hidden = false;
      const canvas = host.querySelector('canvas');
      if (canvas) canvas.hidden = true;
    }
  }
  if (!window.THREE || !THREE.OrbitControls) { fallback(); return; }

  const sphere = new THREE.SphereGeometry(1, 40, 28);
  const neutral = new THREE.Color('#c8cec3');
  const startDirection = new THREE.Vector3(.14, -.52, 1).normalize();
  function buildCell(isPlant) {
    const cell = new THREE.Group();
    const palette = [];
    function material(key, color) {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: .64, side: THREE.DoubleSide });
      palette.push({ key, mat, original: mat.color.clone() });
      return mat;
    }
    function mesh(parent, geometry, mat, key) {
      const object = new THREE.Mesh(geometry, mat);
      object.userData.part = key;
      parent.add(object);
      return object;
    }
    function oval(parent, key, mat, x, y, z, rx, ry, rz) {
      const object = mesh(parent, sphere, mat, key);
      object.position.set(x, y, z);
      object.scale.set(rx, ry, rz);
      return object;
    }
    function tube(parent, key, mat, points, radius) {
      const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
      return mesh(parent, new THREE.TubeGeometry(curve, Math.max(20, points.length * 6), radius, 8, false), mat, key);
    }
    const wall = material('wall', '#689553');
    const membrane = material('membrane', '#c77958');
    const cytoplasm = material('cytoplasm', isPlant ? '#ecdb9f' : '#f0bc9d');
    // A dish-shaped cutaway. Each layer is real geometry and can be picked at its rim.
    function perimeter(angle) {
      const c = Math.cos(angle), s = Math.sin(angle);
      if (isPlant) return [2.88 * Math.sign(c) * Math.pow(Math.abs(c), .58), 2.04 * Math.sign(s) * Math.pow(Math.abs(s), .61)];
      const r = 1 + .045 * Math.sin(3 * angle + .8) + .035 * Math.cos(5 * angle);
      return [2.57 * c * r, 2.1 * s * r];
    }
    function surface(key, mat, rings) {
      const vertices = [], indices = [], slices = 120;
      for (const [radius, depth] of rings) {
        for (let i = 0; i < slices; i++) {
          const [x, y] = perimeter(i * 2 * Math.PI / slices);
          vertices.push(x * radius, y * radius, depth);
        }
      }
      for (let row = 0; row < rings.length - 1; row++) {
        for (let i = 0; i < slices; i++) {
          const a = row * slices + i, b = row * slices + (i + 1) % slices;
          indices.push(a, b, a + slices, b, b + slices, a + slices);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      mesh(cell, geo, mat, key);
    }
    const exterior = [[0, -1.23], [.30, -1.19], [.57, -1.06], [.78, -.86], [.92, -.58], [.985, -.25], [1, .03], [.99, .12]];
    if (isPlant) {
      surface('wall', wall, [...exterior, [.94, .14], [.918, .05]]);
      surface('membrane', membrane, [[.918, .05], [.91, .095], [.888, .07], [.88, -.095]]);
    } else {
      surface('membrane', membrane, [...exterior, [.966, .135], [.945, -.095]]);
    }
    surface('cytoplasm', cytoplasm, [[isPlant ? .88 : .945, -.095], [.69, -.19], [.36, -.25], [0, -.27]]);

    const nuc = material('nucleus', '#9675b0'), core = material('nucleus', '#624878');
    const nx = isPlant ? -1.87 : -.43, ny = isPlant ? -.22 : .25;
    const nr = isPlant ? .50 : .80;
    oval(cell, 'nucleus', nuc, nx, ny, .12, nr, nr * .90, nr * .77);
    oval(cell, 'nucleus', core, nx + .08, ny + .04, .12 + nr * .68, nr * .38, nr * .33, nr * .17);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      oval(cell, 'nucleus', core, nx + .79 * nr * Math.cos(a), ny + .70 * nr * Math.sin(a), .13 + nr * .46, .046, .037, .03);
    }
    const mitoBase = material('mitochondrion', '#be6948'), folds = material('mitochondrion', '#ffcc8f');
    function mitochondrion(x, y, angle, size) {
      const group = new THREE.Group();
      cell.add(group); group.position.set(x, y, .02); group.rotation.z = angle; group.scale.setScalar(size);
      oval(group, 'mitochondrion', mitoBase, 0, 0, 0, .51, .24, .22);
      const ridge = [];
      for (let i = 0; i <= 20; i++) {
        const x = (i - 10) * .038, y = .094 * Math.sin(i * Math.PI * .36);
        ridge.push([x, y, .22 * Math.sqrt(1 - (x / .51) ** 2 - (y / .24) ** 2)]);
      }
      tube(group, 'mitochondrion', folds, ridge, .032);
    }
    if (isPlant) {
      mitochondrion(-.46, -1.44, -.16, .82);
      mitochondrion(1.70, 1.17, -.32, .73);
      const vac = material('vacuole', '#76c8ca');
      const sac = oval(cell, 'vacuole', vac, .35, .06, -.085, 1.46, 1.05, .36);
      sac.rotation.z = .12;
      const plastid = material('chloroplast', '#63aa62'), grana = material('chloroplast', '#357849');
      const disc = new THREE.CylinderGeometry(.098, .098, .035, 16);
      for (const [x,y,a] of [[-1.51,1.12,.22], [.05,1.43,-.12], [1.97,-.70,1.2], [-1.63,-1.27,-.23]]) {
        const group = new THREE.Group();
        group.position.set(x,y,.035); group.rotation.z = a; cell.add(group);
        oval(group,'chloroplast',plastid,0,0,0,.52,.245,.20);
        for (let j = -1; j <= 1; j++) {
          for (let k = 0; k < 3; k++) {
            const plate = mesh(group, disc, grana, 'chloroplast');
            plate.rotation.x = .80;
            plate.position.set(j * .21, (k-1)*.031, .166 + k*.024 - Math.abs(j)*.02);
          }
        }
      }
    } else {
      mitochondrion(1.32, .86, -.36, 1);
      mitochondrion(-1.62, .68, .84, .92);
      mitochondrion(-.33, -1.47, -.14, .92);
      const straw = material('centriole', '#c79936');
      const rod = new THREE.CylinderGeometry(.031, .031, .46, 8);
      for (const [x,y,angle] of [[1.16,-.65,.48],[1.57,-.55,2.04]]) {
        const group = new THREE.Group(); cell.add(group); group.position.set(x,y,.13); group.rotation.set(.58,.12,angle);
        for (let i=0; i<9; i++) {
          const a = 2 * Math.PI * i / 9;
          const strand = mesh(group,rod,straw,'centriole');
          strand.position.set(.12*Math.cos(a),0,.12*Math.sin(a));
        }
      }
    }
    const gold = material('golgi', '#e29b44');
    const golgi = new THREE.Group();
    cell.add(golgi);
    if (isPlant) { golgi.position.set(.97,-1.39,.01); golgi.scale.setScalar(.75); }
    else { golgi.position.set(-1.44,-.72,.03); golgi.rotation.z = -.48; }
    for (let i=0; i<4; i++) {
      const y = i * .112, w = .46 - Math.abs(i-1.5)*.045;
      tube(golgi, 'golgi', gold, [[-w,y+.10,.07],[-w*.57,y-.005,.1],[0,y-.05,.12],[w*.57,y,.1],[w,y+.13,.07]], .065);
    }
    // Small inclusions add texture to the cut surface and belong to the cytoplasm selection.
    const grain = material('cytoplasm', isPlant ? '#d6bb80' : '#ca947b');
    const grains = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.026, 1), grain, 115);
    const pose = new THREE.Object3D();
    for (let i=0; i<grains.count; i++) {
      const radius = .84 * Math.sqrt((i+.5)/grains.count);
      const [x,y] = perimeter(i*2.39996);
      pose.position.set(x*radius,y*radius,-.235+.16*radius*radius);
      pose.updateMatrix(); grains.setMatrixAt(i,pose.matrix);
    }
    grains.userData.part='cytoplasm'; cell.add(grains);
    cell.rotation.z = isPlant ? -.11 : .08;
    return { cell, palette };
  }

  function makeView(type) {
    const host = document.getElementById(type + '-view');
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setClearColor(0, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const canvas = renderer.domElement;
    canvas.setAttribute('aria-label', type === 'plant' ? 'Model 3D sel tumbuhan' : 'Model 3D sel hewan');
    canvas.setAttribute('role','img');
    host.append(canvas);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xfffcdf, 0xb3b9c7, 1.8));
    const light = new THREE.DirectionalLight(0xfff5dc, 2.1);
    light.position.set(-3,5,8); scene.add(light);
    const rim = new THREE.DirectionalLight(0xd7edf3, .9);
    rim.position.set(5,-2,2); scene.add(rim);
    const { cell, palette } = buildCell(type === 'plant'); scene.add(cell);
    const camera = new THREE.OrthographicCamera(-3,3,3,-3,.1,60);
    camera.position.copy(startDirection).multiplyScalar(11);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.minZoom = .65; controls.maxZoom = 3;
    controls.update(); controls.saveState();
    function draw() { renderer.render(scene,camera); }
    function resize() {
      const w=host.clientWidth, h=host.clientHeight;
      if (!w || !h) return;
      const aspect=w/h, halfHeight=Math.max(2.30,3.15/aspect);
      camera.left=-halfHeight*aspect; camera.right=halfHeight*aspect;
      camera.top=halfHeight; camera.bottom=-halfHeight;
      camera.updateProjectionMatrix(); renderer.setSize(w,h,false); draw();
    }
    new ResizeObserver(resize).observe(host); resize();
    host.querySelector('img').hidden = true;
    const ray = new THREE.Raycaster();
    let press = null;
    canvas.addEventListener('pointerdown', event => {
      press = event.isPrimary && event.button === 0 ? [event.clientX,event.clientY] : null;
    });
    canvas.addEventListener('pointercancel', () => { press=null; });
    canvas.addEventListener('pointermove', event => {
      if (press && Math.hypot(event.clientX-press[0],event.clientY-press[1])>6) press=null;
    });
    canvas.addEventListener('pointerup', event => {
      if (!press || !event.isPrimary) return;
      press=null;
      const r=canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2),camera);
      const hit=ray.intersectObject(cell,true)[0];
      if (hit) selectStructure(hit.object.userData.part);
    });
    canvas.addEventListener('webglcontextlost', fallback);
    return { camera, controls, palette, draw };
  }
  try {
    views.push(makeView('plant'), makeView('animal'));
  } catch (error) { console.warn('Model 3D tidak tersedia',error); fallback(); return; }
  let syncing = false;
  views.forEach((view, index) => {
    view.controls.addEventListener('change', () => {
      if (syncing) return;
      syncing=true;
      const other=views[1-index];
      other.camera.position.copy(view.camera.position);
      other.camera.zoom=view.camera.zoom; other.camera.updateProjectionMatrix(); other.controls.update();
      view.draw(); other.draw(); syncing=false;
    });
  });
  reset.addEventListener('click', () => views[0].controls.reset());
  document.addEventListener('structurechange', event => {
    const key=event.detail;
    for (const view of views) {
      for (const {key: part, mat, original} of view.palette) {
        const selected = key === part || (key === 'differences' && structures[part].in !== 'both');
        mat.color.copy(original);
        if (key !== 'all' && !selected) mat.color.lerp(neutral,.86);
        mat.emissive.copy(original).multiplyScalar(selected ? .24 : 0);
      }
      view.draw();
    }
  });
})();
