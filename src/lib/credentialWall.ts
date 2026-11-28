import {
  BoxGeometry, DirectionalLight, Group, HemisphereLight, MathUtils, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OrthographicCamera, PlaneGeometry, Raycaster, Scene, SRGBColorSpace,
  Texture, Vector2, WebGLRenderer,
} from 'three';

export function mountCredentialWall(host: HTMLElement, images: HTMLImageElement[], initial: number, onSelect: (index: number) => void) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 2, -2, .1, 30);
  camera.position.z = 10;
  scene.add(new HemisphereLight(0xfff3df, 0x745262, 2.2));
  const light = new DirectionalLight(0xffe2c6, 3);
  light.position.set(-3, 4, 6);
  scene.add(light);
  const brass = new MeshStandardMaterial({ color: 0xa78d73, roughness: .36, metalness: .45 });
  const mount = new BoxGeometry(1.84, 1.37, .12);
  const sheet = new PlaneGeometry(1, 1);
  const frames = images.map((img, index) => {
    const frame = new Group();
    const texture = new Texture(img);
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
    const paper = new Mesh(sheet, new MeshBasicMaterial({ map: texture }));
    const aspect = img.naturalWidth / img.naturalHeight;
    paper.scale.set(Math.min(1.71, 1.24 * aspect), Math.min(1.24, 1.71 / aspect), 1);
    paper.position.z = .067;
    frame.add(new Mesh(mount, brass), paper);
    frame.userData.index = index;
    scene.add(frame);
    return { frame, paper, texture, lift: 0 };
  });
  let active = initial;
  let animation = 0;
  let previous = 0;
  function draw() {
    frames.forEach(({ frame, lift }, i) => {
      const column = i % 2 === 0 ? -1 : 1;
      const row = (Math.ceil(frames.length / 2) - 1) / 2 - Math.floor(i / 2);
      frame.position.set(column * 1.55 * (1 - .70 * lift), row * 1.95 * (1 - .85 * lift), 2 * lift);
      frame.rotation.y = -column * .20 * (1 - lift);
      frame.scale.setScalar(1 + .62 * lift);
    });
    renderer.render(scene, camera);
  }
  function tick(now: number) {
    const seconds = MathUtils.clamp(now - previous, 0, 60) / 1000;
    previous = now;
    let moving = false;
    frames.forEach((item, i) => {
      const target = Number(i === active);
      item.lift = MathUtils.damp(item.lift, target, 7, seconds);
      if (Math.abs(target - item.lift) < .002) item.lift = target;
      else moving = true;
    });
    draw();
    animation = moving ? requestAnimationFrame(tick) : 0;
  }
  function select(index: number) {
    active = index;
    if (!animation) {
      previous = performance.now();
      animation = requestAnimationFrame(tick);
    }
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    const half = Math.max(1.95, 2.68 * h / w);
    camera.top = half;
    camera.bottom = -half;
    camera.right = half * w / h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    draw();
  }
  const ray = new Raycaster();
  function pick(event: MouseEvent) {
    const rect = host.getBoundingClientRect();
    ray.setFromCamera(new Vector2((event.clientX - rect.left) * 2 / rect.width - 1, 1 - (event.clientY - rect.top) * 2 / rect.height), camera);
    const hit = ray.intersectObjects(scene.children, true)[0];
    if (hit?.object.parent) onSelect(hit.object.parent.userData.index);
  }
  const canvas = renderer.domElement;
  canvas.addEventListener('click', pick);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  host.appendChild(canvas);
  resize();
  select(initial);
  return { select, dispose() {
    observer.disconnect();
    cancelAnimationFrame(animation);
    canvas.removeEventListener('click', pick);
    canvas.remove();
    frames.forEach(({ paper, texture }) => { paper.material.dispose(); texture.dispose(); });
    mount.dispose();
    sheet.dispose();
    brass.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  } };
}
