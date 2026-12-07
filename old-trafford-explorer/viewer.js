import * as T from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { loadStadium } from './stadium-model.js';

const find = (id) => document.getElementById(id);
const viewport = find('viewport');
const stage = find('stage');
const status = find('status');
const viewButtons = [...document.querySelectorAll('[data-view]')];
find('credits').addEventListener('click', () => find('about').showModal());
find('photo-button').addEventListener('click', () => find('photo').showModal());

const viewLabels = {
  aerial: 'Aerial view',
  west: 'Stretford End',
  north: 'Sir Alex Ferguson Stand',
  east: 'East Stand exterior',
  south: 'Sir Bobby Charlton Stand',
  pitch: 'Pitchside',
};
const actionButtons = [...document.querySelectorAll('.tools button, .views button, .lighting button')];
actionButtons.forEach((button) => { button.disabled = true; });

const scenes = {
  day: {
    fog: 0xb6d1e1, sky: 0x438fce, ground: 0x7e8586, hemi: 1.75, sun: 2.65,
    sunPosition: [82, 104, 102], shadowRadius: 2.3, fill: .64, lamps: .18, sunshine: 1,
  },
  night: {
    fog: 0x192338, sky: 0x172238, ground: 0x333d51, hemi: .76, sun: .30,
    sunPosition: [-95, 132, 65], shadowRadius: 1, fill: 2.1, lamps: 4.8, sunshine: 0,
  },
};

async function start() {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Interactive 3D stadium. Use arrow keys to look around and plus or minus to zoom.');
  stage.append(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, matchMedia('(max-width: 650px)').matches ? 1.45 : 1.8));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  scene.fog = new T.FogExp2(scenes.day.fog, .0011);
  const camera = new T.PerspectiveCamera(37, 1, .13, 3000);
  camera.rotation.order = 'YXZ';
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = .105;
  controls.enablePan = false;
  controls.minPolarAngle = .15;
  controls.maxPolarAngle = 1.46;
  controls.minDistance = 143;
  controls.maxDistance = 690;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const { root, lamps, updateSeatDetail, views } = await loadStadium();
  scene.add(root);

  const floor = new T.Mesh(new T.PlaneGeometry(5000, 5000), new T.MeshStandardMaterial({ color: 0x929995, roughness: 1 }));
  floor.position.y = -.40;
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const skyGradient = new T.ShaderMaterial({
    uniforms: {
      horizon: { value: new T.Color() },
      zenith: { value: new T.Color() },
      sunDirection: { value: new T.Vector3() },
      sunshine: { value: 0 },
    },
    vertexShader: `
      varying vec3 worldPosition;
      void main() {
        worldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 worldPosition;
      uniform vec3 horizon;
      uniform vec3 zenith;
      uniform vec3 sunDirection;
      uniform float sunshine;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 cell = floor(p);
        vec2 f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(hash(cell), hash(cell + vec2(1., 0.)), f.x),
                   mix(hash(cell + vec2(0., 1.)), hash(cell + vec2(1., 1.)), f.x), f.y);
      }

      void main() {
        vec3 direction = normalize(worldPosition - cameraPosition);
        float fade = smoothstep(-.12, mix(.61, .36, sunshine), direction.y);
        vec3 color = mix(horizon, zenith, fade);
        if (sunshine > 0.) {
          vec2 p = direction.xz / max(direction.y + .24, .28) * vec2(2.6, 5.8);
          float cloud = noise(p) * .62 + noise(p * 2.08) * .26 + noise(p * 4.3) * .12;
          cloud = smoothstep(.60, .80, cloud) * smoothstep(.025, .20, direction.y);
          color = mix(color, vec3(.91, .95, 1.), cloud * .68);
          float sunAngle = max(dot(direction, sunDirection), 0.);
          float halo = pow(sunAngle, 70.);
          float disc = smoothstep(.99992, .99998, sunAngle);
          color += vec3(1., .81, .52) * (halo * .30 + disc * 5.);
        } else {
          float glow = pow(max(dot(direction, normalize(vec3(-.55, .23, .42))), 0.), 14.);
          color += glow * horizon * .17;
        }
        gl_FragColor = vec4(color, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: T.BackSide, depthWrite: false,
  });
  const sky = new T.Mesh(new T.SphereGeometry(730, 36, 18), skyGradient);
  sky.renderOrder = -1;
  scene.add(sky);

  const ambient = new T.HemisphereLight(0xe6f2ff, 0xbfb7a8, 2.05);
  const sun = new T.DirectionalLight(0xffe1b6, 3.05);
  sun.castShadow = true;
  sun.shadow.camera.left = -150;
  sun.shadow.camera.right = 150;
  sun.shadow.camera.top = 146;
  sun.shadow.camera.bottom = -146;
  sun.shadow.camera.far = 365;
  sun.shadow.normalBias = .06;
  sun.shadow.bias = -.00012;
  sun.shadow.mapSize.set(2048, 2048);
  const fill = new T.DirectionalLight(0xaecbff, 1);
  fill.position.set(20, 66, -83);
  const flood = [];
  for (const [x, z, y] of [[-65, 13, 29], [65, -13, 29], [0, -45, 33], [0, 43, 17]]) {
    const light = new T.SpotLight(0xffebd9, 6000, 180, 1.03, .62, 2);
    light.position.set(x, y, z);
    light.target.position.set(x * -.12, 0, z * -.06);
    flood.push(light);
    scene.add(light, light.target);
  }
  scene.add(sun, ambient, fill);

  let selected = 'aerial';
  let cameraTarget = new T.Vector3();
  let animation;
  let dirty = true;
  let insideDrag;
  const look = new T.Euler(0, 0, 0, 'YXZ');

  function reframe() {
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (selected === 'aerial') {
      camera.setViewOffset(w, h, w > 790 ? -w * .115 : 0, w < 600 ? -h * .118 : h * .038, w, h);
    } else {
      camera.clearViewOffset();
    }
    camera.updateProjectionMatrix();
    dirty = true;
  }

  function viewPose(key) {
    const view = views[key];
    const target = new T.Vector3(...view.target);
    const position = new T.Vector3(...view.position);
    const horizontal = T.MathUtils.degToRad(view.horizontalFov);
    const lensAspect = key === 'aerial' ? 1.6 : Math.max(1.28, Math.min(camera.aspect, 2.15));
    if (key === 'aerial') {
      const fit = T.MathUtils.clamp(1.60 / camera.aspect, 1, 1.85);
      position.sub(target).multiplyScalar(fit).add(target);
    }
    const fov = T.MathUtils.radToDeg(2 * Math.atan(Math.tan(horizontal / 2) / lensAspect));
    return { position, target, fov };
  }

  function applyPose(position, target, fov) {
    camera.position.copy(position);
    cameraTarget.copy(target);
    camera.lookAt(target);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    dirty = true;
  }

  function select(key, immediate = false) {
    const previous = selected;
    const oldAim = selected === 'aerial' && controls.enabled ? controls.target.clone() : cameraTarget.clone();
    selected = key;
    const goal = viewPose(key);
    controls.enabled = false;
    viewport.classList.toggle('inside', key !== 'aerial');
    find('current-label').textContent = viewLabels[key].toUpperCase();
    find('hint').textContent = key === 'aerial' ? 'Drag to orbit · Scroll or pinch to zoom' : 'Drag to look around · Scroll or pinch to zoom';
    for (const button of viewButtons) button.setAttribute('aria-pressed', String(button.dataset.view === key));
    reframe();
    const finish = () => {
      applyPose(goal.position, goal.target, goal.fov);
      controls.target.copy(goal.target);
      if (key === 'aerial') controls.update();
      controls.enabled = key === 'aerial';
    };
    if (immediate || motion.matches) {
      animation = undefined;
      finish();
    } else {
      const position = camera.position.clone();
      const crossing = (previous === 'aerial') !== (key === 'aerial');
      const midpoints = previous === 'aerial'
        ? [new T.Vector3(0, 79, 0), new T.Vector3(0, 21, 0)]
        : [new T.Vector3(0, 21, 0), new T.Vector3(0, 79, 0)];
      const path = crossing ? new T.CatmullRomCurve3([position, ...midpoints, goal.position]) : null;
      const orientation = camera.quaternion.clone();
      const arrival = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(goal.position, goal.target, camera.up));
      animation = {
        started: performance.now(), duration: crossing ? 1650 : 770,
        position, target: oldAim, orientation, arrival, fromFov: camera.fov, goal, finish, path,
      };
    }
  }

  function setLighting(key) {
    const values = scenes[key];
    scene.fog.color.set(values.fog);
    skyGradient.uniforms.horizon.value.set(values.fog);
    skyGradient.uniforms.zenith.value.set(values.sky);
    floor.material.color.set(values.ground);
    ambient.intensity = values.hemi;
    sun.intensity = values.sun;
    sun.position.set(...values.sunPosition);
    sun.shadow.radius = values.shadowRadius;
    skyGradient.uniforms.sunDirection.value.copy(sun.position).normalize();
    skyGradient.uniforms.sunshine.value = values.sunshine;
    fill.intensity = values.fill;
    flood.forEach((light) => { light.intensity = key === 'night' ? 4900 : 0; });
    lamps.forEach((material) => { material.emissiveIntensity = values.lamps; });
    for (const name of Object.keys(scenes)) find(name).setAttribute('aria-pressed', String(name === key));
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }

  function zoom(factor) {
    if (animation) return;
    if (selected === 'aerial') {
      const distance = controls.getDistance();
      const updated = T.MathUtils.clamp(distance * factor, controls.minDistance, controls.maxDistance);
      camera.position.sub(controls.target).multiplyScalar(updated / distance).add(controls.target);
      controls.update();
    } else {
      camera.fov = T.MathUtils.clamp(camera.fov * factor, 29, 83);
      camera.updateProjectionMatrix();
    }
    dirty = true;
  }

  function aim(horizontal, vertical) {
    if (animation) return;
    look.setFromQuaternion(camera.quaternion);
    look.y -= horizontal;
    look.x = T.MathUtils.clamp(look.x - vertical, -1.4, 1.4);
    look.z = 0;
    camera.quaternion.setFromEuler(look);
    cameraTarget.copy(camera.getWorldDirection(new T.Vector3())).multiplyScalar(65).add(camera.position);
    dirty = true;
  }

  const pointers = new Map();
  canvas.addEventListener('pointerdown', (event) => {
    if (selected === 'aerial' || animation || event.button > 0) return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    insideDrag = pointers.size === 2 ? pointerDistance() : undefined;
  });
  function pointerDistance() {
    const [a, b] = pointers.values();
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  }
  canvas.addEventListener('pointermove', (event) => {
    const last = pointers.get(event.pointerId);
    if (!last || selected === 'aerial') return;
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    if (pointers.size === 2) {
      const next = pointerDistance();
      if (next > 8 && insideDrag > 8) zoom(insideDrag / next);
      insideDrag = next;
    } else if (pointers.size === 1) {
      aim((event.clientX - last[0]) * .004, (event.clientY - last[1]) * .004);
    }
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, ({ pointerId }) => { pointers.delete(pointerId); });
  }
  canvas.addEventListener('wheel', (event) => {
    if (selected === 'aerial') return;
    event.preventDefault();
    zoom(Math.exp(T.MathUtils.clamp(event.deltaY, -90, 90) * .003));
  }, { passive: false });
  canvas.addEventListener('keydown', (event) => {
    const steps = { ArrowLeft: [.1, 0], ArrowRight: [-.1, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] };
    if (event.key === '+' || event.key === '=') zoom(.86);
    else if (event.key === '-') zoom(1.16);
    else if (steps[event.key]) {
      const [horizontal, vertical] = steps[event.key];
      if (selected !== 'aerial') aim(horizontal, vertical);
      else if (!animation) {
        const spherical = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
        spherical.theta += horizontal;
        spherical.phi = T.MathUtils.clamp(spherical.phi + vertical, controls.minPolarAngle, controls.maxPolarAngle);
        camera.position.setFromSpherical(spherical).add(controls.target);
        controls.update();
        dirty = true;
      }
    } else return;
    event.preventDefault();
  });

  for (const button of viewButtons) button.addEventListener('click', () => select(button.dataset.view));
  for (const key of Object.keys(scenes)) find(key).addEventListener('click', () => setLighting(key));
  find('zoom-in').addEventListener('click', () => zoom(.84));
  find('zoom-out').addEventListener('click', () => zoom(1.19));
  find('reset').addEventListener('click', () => select(selected));
  const fullscreen = find('fullscreen');
  fullscreen.hidden = !viewport.requestFullscreen;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await viewport.requestFullscreen();
    } catch {
      fullscreen.disabled = true;
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
    fullscreen.title = label;
    fullscreen.setAttribute('aria-label', label);
  });
  controls.addEventListener('change', () => { dirty = true; });
  new ResizeObserver(reframe).observe(stage);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    status.textContent = 'The 3D view paused. Reload to reopen the stadium.';
    status.hidden = false;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true;
    status.hidden = true;
    dirty = true;
  });

  actionButtons.forEach((button) => { button.disabled = false; });
  reframe();
  setLighting('day');
  select('aerial', true);
  renderer.setAnimationLoop((now) => {
    if (animation) {
      const t = T.MathUtils.clamp((now - animation.started) / animation.duration, 0, 1);
      const eased = t * t * (3 - 2 * t);
      const { goal } = animation;
      const position = animation.path?.getPoint(eased) ?? animation.position.clone().lerp(goal.position, eased);
      applyPose(position, animation.target.clone().lerp(goal.target, eased),
        T.MathUtils.lerp(animation.fromFov, goal.fov, eased));
      camera.quaternion.copy(animation.orientation).slerp(animation.arrival, eased);
      if (t === 1) {
        animation.finish();
        animation = undefined;
      }
    } else if (controls.enabled) controls.update();
    if (dirty) {
      updateSeatDetail(camera);
      renderer.render(scene, camera);
      dirty = false;
    }
  });
  status.hidden = true;
}

start().catch((error) => {
  console.error(error);
  stage.querySelector('canvas')?.remove();
  status.replaceChildren('Live 3D could not load. ', Object.assign(document.createElement('a'), {
    href: './model/pitchside.jpg',
    textContent: 'Open the Blender pitchside render',
  }));
  status.hidden = false;
});
