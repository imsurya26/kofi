import * as THREE from 'three';

function createCoffeeBean(
  beanMaterial: THREE.MeshStandardMaterial,
  creaseMaterial: THREE.MeshStandardMaterial,
  sharedLobeGeo: THREE.SphereGeometry,
  sharedCreaseGeo: THREE.TubeGeometry
): THREE.Group {
  const bean = new THREE.Group();
  bean.name = 'coffee-bean';

  const leftLobe = new THREE.Mesh(sharedLobeGeo, beanMaterial);
  leftLobe.position.set(-0.015, 0, 0);
  leftLobe.rotation.z = 0.14;
  leftLobe.scale.set(0.58, 0.54, 1.38);
  leftLobe.castShadow = true;
  leftLobe.receiveShadow = true;

  const rightLobe = new THREE.Mesh(sharedLobeGeo, beanMaterial);
  rightLobe.position.set(0.015, 0, 0);
  rightLobe.rotation.z = -0.14;
  rightLobe.scale.set(0.58, 0.54, 1.38);
  rightLobe.castShadow = true;
  rightLobe.receiveShadow = true;

  const crease = new THREE.Mesh(sharedCreaseGeo, creaseMaterial);
  crease.position.set(0, 0.002, 0);

  bean.add(leftLobe, rightLobe, crease);
  return bean;
}

export function createKofiCoffeeObject(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'kofi-pour-over-sculpture';

  // Materials calibrated for procedural studio Lightformer reflections
  const walnutMaterial = new THREE.MeshStandardMaterial({
    color: '#342117',
    roughness: 0.44,
    metalness: 0.05,
    envMapIntensity: 1.15,
  });

  const brassMaterial = new THREE.MeshStandardMaterial({
    color: '#cca064',
    roughness: 0.27,
    metalness: 0.88,
    envMapIntensity: 1.45,
  });

  const ivoryCeramicMaterial = new THREE.MeshStandardMaterial({
    color: '#f3ebdd',
    roughness: 0.74,
    metalness: 0.03,
    envMapIntensity: 0.9,
  });

  const stonewareClayTrimMaterial = new THREE.MeshStandardMaterial({
    color: '#b57749',
    roughness: 0.56,
    metalness: 0.06,
    envMapIntensity: 1.0,
  });

  const smokedGlassMaterial = new THREE.MeshPhysicalMaterial({
    color: '#533e32',
    roughness: 0.07,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.48,
    reflectivity: 0.92,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    envMapIntensity: 1.65,
    side: THREE.DoubleSide,
  });

  const glassHandleMaterial = new THREE.MeshPhysicalMaterial({
    color: '#5a4337',
    roughness: 0.08,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.48,
    transparent: true,
    opacity: 0.74,
    depthWrite: true,
    envMapIntensity: 1.65,
  });

  const brewBodyMaterial = new THREE.MeshStandardMaterial({
    color: '#2d1307',
    emissive: '#3e1a09',
    emissiveIntensity: 0.16,
    roughness: 0.14,
    metalness: 0.06,
    envMapIntensity: 1.35,
  });

  const brewSurfaceMaterial = new THREE.MeshStandardMaterial({
    color: '#471e0b',
    emissive: '#280f05',
    emissiveIntensity: 0.12,
    roughness: 0.09,
    metalness: 0.12,
    envMapIntensity: 1.55,
  });

  const cremaMaterial = new THREE.MeshStandardMaterial({
    color: '#c98e54',
    emissive: '#6e4018',
    emissiveIntensity: 0.1,
    roughness: 0.34,
    metalness: 0.06,
    envMapIntensity: 1.15,
  });

  const beanMaterial = new THREE.MeshStandardMaterial({
    color: '#2c1810',
    roughness: 0.35,
    metalness: 0.05,
    envMapIntensity: 1.18,
  });

  const creaseMaterial = new THREE.MeshStandardMaterial({
    color: '#150a05',
    roughness: 0.65,
    metalness: 0.02,
    envMapIntensity: 0.75,
  });

  const groundsBedMaterial = new THREE.MeshStandardMaterial({
    color: '#311c12',
    roughness: 0.84,
    metalness: 0.02,
    envMapIntensity: 0.65,
  });

  // 1. Dark roasted walnut round saucer coaster (CylinderGeometry + chamfered rim)
  const saucerGroup = new THREE.Group();
  saucerGroup.name = 'walnut-saucer';

  const saucerBaseGeo = new THREE.CylinderGeometry(1.18, 1.11, 0.072, 64);
  const saucerBase = new THREE.Mesh(saucerBaseGeo, walnutMaterial);
  saucerBase.position.y = -0.962;
  saucerBase.castShadow = true;
  saucerBase.receiveShadow = true;

  const saucerRimProfile = [
    new THREE.Vector2(0.56, -0.926),
    new THREE.Vector2(0.62, -0.926),
    new THREE.Vector2(0.66, -0.892),
    new THREE.Vector2(1.09, -0.892),
    new THREE.Vector2(1.155, -0.842),
    new THREE.Vector2(1.205, -0.842),
    new THREE.Vector2(1.238, -0.878),
    new THREE.Vector2(1.18, -0.926),
  ];
  const saucerRimGeo = new THREE.LatheGeometry(saucerRimProfile, 64);
  const saucerRim = new THREE.Mesh(saucerRimGeo, walnutMaterial);
  saucerRim.castShadow = true;
  saucerRim.receiveShadow = true;

  const saucerInlayGeo = new THREE.TorusGeometry(0.652, 0.007, 12, 72);
  const saucerInlay = new THREE.Mesh(saucerInlayGeo, brassMaterial);
  saucerInlay.rotation.x = Math.PI / 2;
  saucerInlay.position.y = -0.893;

  saucerGroup.add(saucerBase, saucerRim, saucerInlay);
  root.add(saucerGroup);

  // 2. Rich espresso / amber brew volume & crema highlight inside server
  const brewGroup = new THREE.Group();
  brewGroup.name = 'espresso-brew';

  const brewProfile = [
    new THREE.Vector2(0.0, -0.878),
    new THREE.Vector2(0.435, -0.878),
    new THREE.Vector2(0.515, -0.745),
    new THREE.Vector2(0.565, -0.575),
    new THREE.Vector2(0.515, -0.355),
    new THREE.Vector2(0.0, -0.355),
  ];
  const brewGeo = new THREE.LatheGeometry(brewProfile, 56);
  const brewMesh = new THREE.Mesh(brewGeo, brewBodyMaterial);
  brewMesh.renderOrder = 1;

  const brewTopGeo = new THREE.CircleGeometry(0.513, 56);
  const brewTopMesh = new THREE.Mesh(brewTopGeo, brewSurfaceMaterial);
  brewTopMesh.rotation.x = -Math.PI / 2;
  brewTopMesh.position.y = -0.353;
  brewTopMesh.renderOrder = 1;

  const outerCremaGeo = new THREE.TorusGeometry(0.472, 0.022, 12, 64);
  const outerCrema = new THREE.Mesh(outerCremaGeo, cremaMaterial);
  outerCrema.rotation.x = Math.PI / 2;
  outerCrema.scale.set(1, 1, 0.34);
  outerCrema.position.y = -0.351;
  outerCrema.renderOrder = 2;

  const innerCremaGeo = new THREE.TorusGeometry(0.28, 0.008, 10, 48);
  const innerCrema = new THREE.Mesh(innerCremaGeo, cremaMaterial);
  innerCrema.rotation.x = Math.PI / 2;
  innerCrema.scale.set(1, 1, 0.4);
  innerCrema.position.y = -0.351;
  innerCrema.renderOrder = 2;

  brewGroup.add(brewMesh, brewTopMesh, outerCrema, innerCrema);
  root.add(brewGroup);

  // 3. Smoked borosilicate glass server with curved handle
  const serverGroup = new THREE.Group();
  serverGroup.name = 'borosilicate-server';

  const glassFootGeo = new THREE.CylinderGeometry(0.48, 0.445, 0.044, 56);
  const glassFoot = new THREE.Mesh(glassFootGeo, glassHandleMaterial);
  glassFoot.position.y = -0.904;
  glassFoot.castShadow = true;

  const serverProfile = [
    new THREE.Vector2(0.445, -0.925),
    new THREE.Vector2(0.495, -0.892),
    new THREE.Vector2(0.558, -0.755),
    new THREE.Vector2(0.608, -0.575),
    new THREE.Vector2(0.552, -0.335),
    new THREE.Vector2(0.442, -0.145),
    new THREE.Vector2(0.415, -0.068),
    new THREE.Vector2(0.458, -0.006),
    new THREE.Vector2(0.436, 0.004),
    new THREE.Vector2(0.402, -0.055),
  ];
  const serverGeo = new THREE.LatheGeometry(serverProfile, 64);
  const serverBody = new THREE.Mesh(serverGeo, smokedGlassMaterial);
  serverBody.renderOrder = 3;
  serverBody.castShadow = true;

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.415, -0.125, 0),
    new THREE.Vector3(0.625, -0.125, 0),
    new THREE.Vector3(0.775, -0.315, 0),
    new THREE.Vector3(0.715, -0.555, 0),
    new THREE.Vector3(0.545, -0.685, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 36, 0.036, 16, false);
  const handleMesh = new THREE.Mesh(handleGeo, glassHandleMaterial);
  handleMesh.castShadow = true;
  handleMesh.renderOrder = 3;

  serverGroup.add(glassFoot, serverBody, handleMesh);
  root.add(serverGroup);

  // 4. Matte ivory ribbed ceramic pour-over dripper resting on the server rim
  const dripperGroup = new THREE.Group();
  dripperGroup.name = 'ivory-ceramic-dripper';

  const collarLocatorGeo = new THREE.CylinderGeometry(0.378, 0.355, 0.05, 56);
  const collarLocator = new THREE.Mesh(collarLocatorGeo, ivoryCeramicMaterial);
  collarLocator.position.y = -0.032;
  collarLocator.castShadow = true;

  const collarFlangeProfile = [
    new THREE.Vector2(0.125, -0.012),
    new THREE.Vector2(0.558, -0.012),
    new THREE.Vector2(0.576, 0.008),
    new THREE.Vector2(0.562, 0.036),
    new THREE.Vector2(0.215, 0.036),
    new THREE.Vector2(0.125, 0.004),
  ];
  const collarFlangeGeo = new THREE.LatheGeometry(collarFlangeProfile, 64);
  const collarFlange = new THREE.Mesh(collarFlangeGeo, ivoryCeramicMaterial);
  collarFlange.castShadow = true;
  collarFlange.receiveShadow = true;

  const collarClayRimGeo = new THREE.TorusGeometry(0.574, 0.009, 10, 64);
  const collarClayRim = new THREE.Mesh(
    collarClayRimGeo,
    stonewareClayTrimMaterial
  );
  collarClayRim.rotation.x = Math.PI / 2;
  collarClayRim.position.y = 0.01;

  const dripperConeProfile = [
    new THREE.Vector2(0.112, 0.002),
    new THREE.Vector2(0.218, 0.034),
    new THREE.Vector2(0.325, 0.255),
    new THREE.Vector2(0.468, 0.545),
    new THREE.Vector2(0.625, 0.848),
    new THREE.Vector2(0.648, 0.888),
    new THREE.Vector2(0.628, 0.908),
    new THREE.Vector2(0.594, 0.882),
    new THREE.Vector2(0.436, 0.565),
    new THREE.Vector2(0.285, 0.265),
    new THREE.Vector2(0.142, 0.042),
    new THREE.Vector2(0.112, 0.002),
  ];
  const dripperConeGeo = new THREE.LatheGeometry(dripperConeProfile, 64);
  const dripperCone = new THREE.Mesh(dripperConeGeo, ivoryCeramicMaterial);
  dripperCone.castShadow = true;
  dripperCone.receiveShadow = true;

  // Exterior vertical ceramic ribs hugging the conical exterior
  const ribCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.232, 0.062, 0),
    new THREE.Vector3(0.34, 0.278, 0),
    new THREE.Vector3(0.478, 0.562, 0),
    new THREE.Vector3(0.612, 0.836, 0),
  ]);
  const sharedRibGeo = new THREE.TubeGeometry(ribCurve, 22, 0.015, 10, false);
  const ribCount = 20;
  for (let i = 0; i < ribCount; i++) {
    const rib = new THREE.Mesh(sharedRibGeo, ivoryCeramicMaterial);
    rib.rotation.y = (i / ribCount) * Math.PI * 2;
    rib.castShadow = true;
    rib.receiveShadow = true;
    dripperGroup.add(rib);
  }

  // Fresh damp single-origin grounds bed nestled inside the ceramic cone
  const groundsGeo = new THREE.CylinderGeometry(0.278, 0.165, 0.09, 40);
  const groundsBed = new THREE.Mesh(groundsGeo, groundsBedMaterial);
  groundsBed.position.y = 0.23;
  groundsBed.receiveShadow = true;

  const bloomCremaGeo = new THREE.TorusGeometry(0.19, 0.015, 10, 40);
  const bloomCrema = new THREE.Mesh(bloomCremaGeo, cremaMaterial);
  bloomCrema.rotation.x = Math.PI / 2;
  bloomCrema.scale.set(1, 1, 0.35);
  bloomCrema.position.y = 0.275;

  dripperGroup.add(
    collarLocator,
    collarFlange,
    collarClayRim,
    dripperCone,
    groundsBed,
    bloomCrema
  );
  root.add(dripperGroup);

  // 5. Five sculpted roasted coffee beans resting on the walnut saucer ledge
  const beansGroup = new THREE.Group();
  beansGroup.name = 'roasted-beans';

  const sharedLobeGeo = new THREE.SphereGeometry(0.052, 20, 14);
  const creaseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.022, -0.056),
    new THREE.Vector3(0.004, 0.026, -0.018),
    new THREE.Vector3(-0.004, 0.026, 0.018),
    new THREE.Vector3(0, 0.022, 0.056),
  ]);
  const sharedCreaseGeo = new THREE.TubeGeometry(creaseCurve, 14, 0.007, 8, false);

  const beanPlacements: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: number;
  }> = [
    { pos: [-0.74, -0.865, 0.38], rot: [0.06, 0.62, -0.05], scale: 1.05 },
    { pos: [-0.87, -0.865, 0.19], rot: [-0.04, -0.48, 0.08], scale: 0.96 },
    { pos: [-0.67, -0.865, 0.56], rot: [0.08, 1.38, 0.04], scale: 1.0 },
    { pos: [0.06, -0.866, 0.89], rot: [-0.05, 0.88, -0.06], scale: 1.02 },
    { pos: [0.23, -0.866, 0.82], rot: [0.05, -0.84, 0.05], scale: 0.94 },
  ];

  for (const placement of beanPlacements) {
    const bean = createCoffeeBean(
      beanMaterial,
      creaseMaterial,
      sharedLobeGeo,
      sharedCreaseGeo
    );
    bean.position.set(...placement.pos);
    bean.rotation.set(...placement.rot);
    bean.scale.setScalar(placement.scale);
    beansGroup.add(bean);
  }
  root.add(beansGroup);

  // 6. Tiny brushed-brass cupping spoon resting beside the roasted beans
  const spoonGroup = new THREE.Group();
  spoonGroup.name = 'brass-cupping-spoon';

  const spoonBowlGeo = new THREE.SphereGeometry(
    0.088,
    24,
    14,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.44
  );
  const spoonBowlMat = brassMaterial.clone();
  spoonBowlMat.side = THREE.DoubleSide;
  const spoonBowl = new THREE.Mesh(spoonBowlGeo, spoonBowlMat);
  spoonBowl.scale.set(0.84, -0.34, 1.18);
  spoonBowl.position.set(0, 0.012, 0);
  spoonBowl.castShadow = true;

  const spoonHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.008, -0.095),
    new THREE.Vector3(0, 0.014, -0.24),
    new THREE.Vector3(0, 0.024, -0.44),
    new THREE.Vector3(0, 0.032, -0.57),
  ]);
  const spoonHandleGeo = new THREE.TubeGeometry(
    spoonHandleCurve,
    20,
    0.011,
    10,
    false
  );
  const spoonHandle = new THREE.Mesh(spoonHandleGeo, brassMaterial);
  spoonHandle.castShadow = true;

  const spoonFinialGeo = new THREE.SphereGeometry(0.02, 14, 10);
  const spoonFinial = new THREE.Mesh(spoonFinialGeo, brassMaterial);
  spoonFinial.scale.set(0.9, 0.35, 1.45);
  spoonFinial.position.set(0, 0.032, -0.575);
  spoonFinial.castShadow = true;

  spoonGroup.add(spoonBowl, spoonHandle, spoonFinial);
  spoonGroup.position.set(0.45, -0.876, 0.82);
  spoonGroup.rotation.set(0, -0.98, 0);
  root.add(spoonGroup);

  return root;
}
