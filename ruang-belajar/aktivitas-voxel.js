'use strict';

function createSchoolActivities(T, scene, geometry, material, C, batch) {
  const actors = [];
  const blocks = [];
  const colors = ['#C93939', '#234B73', '#7D8891', C.navy];
  const skin = ['#BD835D', '#DAA27C', '#A77152', '#E0B291'];

  function joint(parent, x, y, z) {
    const node = new T.Object3D();
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }

  function block(parent, x, y, z, width, height, depth, color) {
    const node = joint(parent, x, y, z);
    node.scale.set(width, height, depth);
    blocks.push({node, color});
  }

  function student(type, id, x, z, activity, direction = 0) {
    const root = new T.Object3D();
    root.position.set(x, .12, z);
    root.rotation.y = direction;
    root.scale.setScalar([.78, .90, .98, 1.04][type]);
    const body = joint(root, 0, 0, 0);
    const shirt = type === 3 ? [C.coral, '#87ACAB', C.navy, C.yellow][id % 4] : C.white;
    const face = skin[id % 4];
    const lower = colors[type];
    block(body, 0,.72,0, .41,.42,.25, shirt);
    block(body, 0,1.075,0, .29,.31,.28, face);
    block(body, 0,1.24,-.024, .31,.12,.31, '#4A3B36');
    for (const eye of [-.066,.066]) block(body, eye,1.095,.146, .031,.030,.016, C.navy);
    if (type < 3) {
      block(body, 0,.79,.138, .062,.19,.028, lower);
      block(body, 0,.72,-.16, .30,.33,.16, [C.coral,C.navy,'#8C7659'][id % 3]);
    }
    const arms = [], legs = [];
    for (const side of [-1, 1]) {
      const arm = joint(body, side*.25, .83, 0);
      block(arm, 0,-.10,0, .11,.20,.17, shirt);
      block(arm, 0,-.27,.02, .10,.18,.14, face);
      arms.push(arm);
      const leg = joint(body, side*.105, .54, 0);
      block(leg, 0,-.23,0, .16,.47,.18, lower);
      block(leg, 0,-.445,.035, .17,.13,.27, C.navy);
      legs.push(leg);
    }
    if (type === 2) block(arms[0], 0,-.22,.10, .23,.29,.07, id % 2 ? C.coral : C.glass);
    actors.push({root, body, arms, legs, type, x, z, activity, direction, phase: id*1.73});
  }

  // Leave a clear passing lane at SD and a clear half-court at SMP.
  student(0,0,-7.85,15.35,'pass',Math.PI/2);
  student(0,1,-4.05,15.35,'receive',-Math.PI/2);
  student(1,0,6.45,14.45,'dribble',.45);
  for (let i=0; i<5; i++) {
    student(0,i+2,-8+i*1.03,13.42+i%2*.55, i%2 ? 'talk' : 'walk', i%2 ? .35 : 1.2);
    student(1,i+1,2.25+i*1.08,12.85+i%2*.55, i%2 ? 'wave' : 'walk', .6);
  }
  student(1,6,3.3,15.42,'walk',1.45);
  for (let i=0; i<7; i++) {
    student(2,i,-8.5+(i%4)*1.68, i<4 ? .32 : 1.65, 'readWalk', i%2 ? .98 : -1.1);
  }
  for (const [id,x] of [[0,3.2],[1,7.2]]) student(3,id,x,1.99,'type');
  for (let i=0; i<5; i++) student(3,i+2,2.4+i*1.4,3.48+i%2*.55, i%2 ? 'walk' : 'talk', i%2 ? 1.22 : .5);

  const people = new T.InstancedMesh(geometry, material, blocks.length);
  people.instanceMatrix.setUsage(T.DynamicDrawUsage);
  people.frustumCulled = false;
  people.receiveShadow = true;
  blocks.forEach(({color}, i) => people.setColorAt(i, new T.Color(color)));
  scene.add(people);

  const shade = new T.InstancedMesh(
    new T.CircleGeometry(1, 10),
    new T.MeshBasicMaterial({color: '#394538', transparent: true, opacity: .19, depthWrite: false}),
    actors.length
  );
  shade.frustumCulled = false;
  shade.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(shade);
  const footprint = new T.Object3D();
  footprint.rotation.x = -Math.PI / 2;
  footprint.scale.set(.24, .15, 1);

  const football = batch();
  football.box(0,0,0,.30,.30,.30,C.white);
  football.box(0,.154,0,.13,.02,.13,C.navy);
  football.box(0,0,.154,.12,.12,.02,C.navy);
  const ball = football.finish();
  const basketball = batch();
  basketball.box(0,0,0,.27,.27,.27,'#DD804D');
  basketball.box(0,0,0,.278,.035,.278,'#68432F');
  const basketBall = basketball.finish();
  ball.castShadow = basketBall.castShadow = false;
  scene.add(ball, basketBall);

  function animate(time) {
    const pass = (1 - Math.cos(time * 1.65)) / 2;
    const bounce = Math.abs(Math.sin(time * 3.1));
    for (const [index, a] of actors.entries()) {
      const {root, body, arms, legs, activity} = a;
      const beat = time + a.phase;
      if (activity === 'walk' || activity === 'readWalk') {
        const angle = time * .72 + a.phase;
        const along = .66 * Math.sin(angle), across = .24 * Math.cos(angle);
        const s = Math.sin(a.direction), c = Math.cos(a.direction);
        root.position.x = a.x + along*s + across*c;
        root.position.z = a.z + along*c - across*s;
        root.rotation.y = a.direction + Math.atan2(-.24*Math.sin(angle), .66*Math.cos(angle));
        const stride = Math.sin(beat*4.6);
        legs[0].rotation.x = arms[1].rotation.x = stride*.39;
        legs[1].rotation.x = -stride*.39;
        arms[0].rotation.x = activity === 'readWalk' ? -.9 : -stride*.39;
        body.position.y = .025*Math.abs(stride);
      } else if (activity === 'pass' || activity === 'receive') {
        const near = activity === 'pass' ? 1-pass : pass;
        legs[1].rotation.x = -.91*Math.pow(near, 9);
        arms[0].rotation.z = -.24 - near*.22;
      } else if (activity === 'dribble') {
        arms[1].rotation.x = -.45 - .88*bounce;
        body.position.y = -.06*(1-bounce);
      } else if (activity === 'type') {
        body.position.y = .05;
        legs[0].rotation.x = legs[1].rotation.x = -1.25;
        arms[0].rotation.x = -1.05 + .12*Math.sin(beat*4);
        arms[1].rotation.x = -1.05 - .12*Math.sin(beat*4);
      } else {
        arms[1].rotation.z = (activity === 'wave' ? 2.35 : .55) + .22*Math.sin(beat*2);
        root.rotation.y = a.direction + .17*Math.sin(beat);
      }
      const onCourt = a.type === 1 && Math.abs(root.position.x-5.3)<3.2 && Math.abs(root.position.z-14.48)<1.56;
      root.position.y = onCourt ? .292 : .12;
      footprint.position.set(root.position.x, root.position.y+.008, root.position.z);
      footprint.updateMatrix();
      shade.setMatrixAt(index, footprint.matrix);
      root.updateMatrixWorld(true);
    }
    blocks.forEach(({node}, i) => people.setMatrixAt(i, node.matrixWorld));
    people.instanceMatrix.needsUpdate = true;
    shade.instanceMatrix.needsUpdate = true;
    ball.position.set(-7.51 + pass*3.12, .32 + .20*Math.sin(Math.PI*pass), 15.35);
    ball.rotation.z = -pass*12;
    basketBall.position.set(6.82, .45 + .50*bounce, 14.61);
  }
  animate(0);
  return animate;
}
