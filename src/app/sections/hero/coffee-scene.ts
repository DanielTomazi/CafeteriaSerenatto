import {
  ACESFilmicToneMapping,
  AmbientLight,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  Material,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  ShaderMaterial,
  SplineCurve,
  Texture,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createBeanGeometry } from './bean-geometry';
import { createLatteTexture } from './latte-art';

interface Bean {
  radius: number;
  angle: number;
  height: number;
  speed: number;
  scale: number;
  spin: Vector3;
}

const STEAM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const STEAM_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p *= 2.1;
      amplitude *= 0.5;
    }
    return value;
  }
  void main() {
    vec2 uv = vUv;
    uv.x += (fbm(vec2(uv.y * 2.0 - uTime * 0.25, 3.0)) - 0.5) * 0.55 * uv.y;
    float wisps = fbm(vec2(uv.x * 5.0, uv.y * 2.2 - uTime * 0.38));
    float column = smoothstep(0.42, 0.0, abs(uv.x - 0.5));
    float fade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
    float edge = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);
    float alpha = smoothstep(0.42, 0.85, wisps) * column * fade * edge * uOpacity;
    gl_FragColor = vec4(vec3(0.95, 0.93, 0.88), alpha);
  }
`;

/** Cena 3D do hero: xícara procedural, arte em latte que gira, vapor e grãos em órbita. */
export class CoffeeScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(30, 1, 0.1, 60);
  private readonly cup = new Group();
  private readonly beans: Bean[] = [];
  private readonly dummy = new Object3D();
  private readonly pointer = new Vector2();
  private readonly swirl = { value: 0 };
  private readonly steam: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly beanMesh: InstancedMesh;
  private readonly environment: Texture;
  private readonly resizeObserver: ResizeObserver;
  private readonly visibility: IntersectionObserver;

  private frame = 0;
  private elapsed = 0;
  private last = 0;
  private scroll = 0;
  private smoothScroll = 0;
  private swirlTarget = 0;
  private visible = true;
  /** Texto embaixo da xícara (celular e tablet) em vez de ao lado. */
  private stacked = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly animated: boolean,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;

    const pmrem = new PMREMGenerator(this.renderer);
    this.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.environment;
    this.scene.environmentIntensity = 0.42;

    this.addLights();
    this.buildCup();
    this.steam = this.buildSteam();
    this.beanMesh = this.buildBeans();
    this.scene.add(this.cup);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement!);
    this.visibility = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.schedule();
    });
    this.visibility.observe(canvas);
    this.resize();
  }

  /** Progresso da rolagem do hero, de 0 a 1: a câmera sobe até olhar dentro da xícara. */
  setScroll(progress: number): void {
    this.scroll = progress;
  }

  setPointer(x: number, y: number): void {
    this.pointer.set(x, y);
  }

  /** Mexe o café: a arte se enrola e volta ao lugar aos poucos. */
  stir(): void {
    this.swirlTarget = Math.min(this.swirlTarget + 7, 16);
  }

  dispose(): void {
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.visibility.disconnect();
    this.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      const material = object.material as Material & { map?: Texture | null };
      material.map?.dispose();
      material.dispose();
    });
    this.beanMesh.dispose();
    this.environment.dispose();
    this.renderer.dispose();
  }

  private addLights(): void {
    const key = new DirectionalLight('#ffe9c8', 2.6);
    key.position.set(-4, 7, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 6;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });

    const rim = new PointLight('#e0a95a', 60, 20);
    rim.position.set(4.5, 2.5, -4);
    this.scene.add(key, rim, new AmbientLight('#9db8a6', 0.35));
  }

  private buildCup(): void {
    const porcelain = new MeshPhysicalMaterial({
      color: '#f1eee5',
      roughness: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      side: DoubleSide,
    });
    const point = (x: number, y: number) => new Vector2(x, y);

    const outer = new SplineCurve([
      point(0.56, 0.04),
      point(0.62, 0.12),
      point(0.86, 0.32),
      point(1.1, 0.7),
      point(1.24, 1.12),
      point(1.32, 1.5),
      point(1.325, 1.55),
      point(1.29, 1.57),
      point(1.255, 1.54),
      point(1.17, 1.12),
      point(1.02, 0.72),
      point(0.74, 0.4),
      point(0.01, 0.3),
    ]).getPoints(110);
    const body = new Mesh(new LatheGeometry(outer, 96), porcelain);

    const handle = new Mesh(
      new TubeGeometry(
        new CatmullRomCurve3([
          new Vector3(1.24, 1.32, 0),
          new Vector3(1.52, 1.4, 0),
          new Vector3(1.84, 1.22, 0),
          new Vector3(1.82, 0.86, 0),
          new Vector3(1.5, 0.6, 0),
          new Vector3(1.02, 0.6, 0),
        ]),
        64,
        0.088,
        18,
      ),
      porcelain,
    );
    handle.rotation.y = -0.55;

    const saucer = new Mesh(
      new LatheGeometry(
        new SplineCurve([
          point(0.01, -0.06),
          point(0.72, -0.06),
          point(0.8, -0.02),
          point(1.4, 0.08),
          point(2.08, 0.27),
          point(2.14, 0.31),
          point(2.08, 0.335),
          point(1.4, 0.16),
          point(0.86, 0.06),
          point(0.6, 0.05),
          point(0.01, 0.05),
        ]).getPoints(90),
        96,
      ),
      porcelain,
    );

    const coffee = new Mesh(new CircleGeometry(1.215, 96), this.buildCoffeeMaterial());
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 1.36;

    const gold = new MeshStandardMaterial({ color: '#c9a25c', metalness: 1, roughness: 0.28 });
    const cupRim = new Mesh(new TorusGeometry(1.297, 0.016, 10, 128), gold);
    cupRim.position.y = 1.568;
    const saucerRim = new Mesh(new TorusGeometry(2.125, 0.018, 10, 160), gold);
    saucerRim.position.y = 0.325;
    for (const rim of [cupRim, saucerRim]) rim.rotation.x = Math.PI / 2;

    body.castShadow = handle.castShadow = true;
    body.receiveShadow = handle.receiveShadow = saucer.receiveShadow = true;
    coffee.receiveShadow = true;
    this.cup.add(body, handle, saucer, coffee, cupRim, saucerRim);
  }

  private buildCoffeeMaterial(): MeshStandardMaterial {
    const material = new MeshStandardMaterial({ map: createLatteTexture(), roughness: 0.38 });
    material.onBeforeCompile = (shader) => {
      shader.uniforms['uSwirl'] = this.swirl;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uSwirl;')
        .replace(
          '#include <map_fragment>',
          /* glsl */ `
          vec2 fromCenter = vMapUv - 0.5;
          float reach = 1.0 - smoothstep(0.0, 0.5, length(fromCenter));
          float turn = uSwirl * reach * reach;
          mat2 spin = mat2(cos(turn), -sin(turn), sin(turn), cos(turn));
          diffuseColor *= texture2D(map, spin * fromCenter + 0.5);
          `,
        );
    };
    return material;
  }

  private buildSteam(): Mesh<PlaneGeometry, ShaderMaterial> {
    const steam = new Mesh(
      new PlaneGeometry(2.3, 3.4),
      new ShaderMaterial({
        vertexShader: STEAM_VERTEX,
        fragmentShader: STEAM_FRAGMENT,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0.5 } },
        transparent: true,
        depthWrite: false,
      }),
    );
    steam.position.y = 3.05;
    this.cup.add(steam);
    return steam;
  }

  private buildBeans(): InstancedMesh {
    const count = innerWidth < 768 ? 14 : 26;
    const mesh = new InstancedMesh(
      createBeanGeometry(),
      new MeshPhysicalMaterial({
        color: '#4a2412',
        roughness: 0.5,
        clearcoat: 0.25,
        clearcoatRoughness: 0.45,
      }),
      count,
    );
    for (let i = 0; i < count; i++) {
      this.beans.push({
        radius: MathUtils.randFloat(2.5, 4.2),
        angle: (i / count) * Math.PI * 2 + Math.random() * 0.4,
        height: MathUtils.randFloat(-1.3, 3.1),
        speed: MathUtils.randFloat(0.05, 0.12),
        scale: MathUtils.randFloat(0.13, 0.25),
        spin: new Vector3().randomDirection(),
      });
      mesh.setColorAt(i, new Color().setScalar(MathUtils.randFloat(0.45, 1)));
    }
    this.scene.add(mesh);
    return mesh;
  }

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement!;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // Em telas largas a xícara ocupa a direita; no celular, a metade de cima.
    this.stacked = width < 1024;
    if (!this.stacked) this.camera.setViewOffset(width, height, -width * 0.23, 0, width, height);
    else this.camera.setViewOffset(width, height, 0, height * 0.2, width, height);
    this.camera.updateProjectionMatrix();
    this.schedule();
  }

  private schedule(): void {
    cancelAnimationFrame(this.frame);
    if (this.visible) this.frame = requestAnimationFrame((now) => this.tick(now));
  }

  private tick(now: number): void {
    const delta = this.last ? Math.min((now - this.last) / 1000, 0.05) : 0;
    this.last = now;
    if (this.animated) this.elapsed += delta;
    this.render(delta);
    if (this.animated) this.schedule();
  }

  private render(delta: number): void {
    const time = this.elapsed;
    this.smoothScroll = MathUtils.damp(this.smoothScroll, this.scroll, 6, delta);
    this.swirlTarget = MathUtils.damp(this.swirlTarget, 0, 0.7, delta);
    this.swirl.value = MathUtils.damp(this.swirl.value, this.swirlTarget, 3, delta);

    // Quanto mais estreita a tela, mais longe a câmera, para o pires caber inteiro.
    const { aspect } = this.camera;
    const distance = this.stacked
      ? MathUtils.clamp(7.9 / aspect, 14, 21)
      : Math.max(16.4 / aspect, 10.8);
    const elevation = MathUtils.lerp(0.5, 1.35, this.smoothScroll);
    this.camera.position.set(
      0,
      0.8 + Math.sin(elevation) * distance,
      Math.cos(elevation) * distance * (1 - this.smoothScroll * 0.2),
    );
    this.camera.lookAt(0, 0.9, 0);

    const follow = this.animated ? 3 : 1000;
    this.cup.rotation.y = MathUtils.damp(
      this.cup.rotation.y,
      this.pointer.x * 0.35 + this.smoothScroll * 1.2,
      follow,
      delta,
    );
    this.cup.rotation.x = MathUtils.damp(this.cup.rotation.x, this.pointer.y * 0.08, follow, delta);
    this.cup.position.y = Math.sin(time * 0.8) * 0.06;

    this.steam.rotation.y = -this.cup.rotation.y;
    this.steam.material.uniforms['uTime'].value = time;
    this.steam.material.uniforms['uOpacity'].value = 0.5 * (1 - this.smoothScroll);

    this.beans.forEach((bean, i) => {
      const angle = bean.angle + time * bean.speed + this.smoothScroll * 1.4;
      this.dummy.position.set(
        Math.cos(angle) * bean.radius,
        bean.height + Math.sin(time * 0.6 + i) * 0.14,
        Math.sin(angle) * bean.radius,
      );
      this.dummy.quaternion.setFromAxisAngle(bean.spin, time * bean.speed * 5 + i * 2.4);
      this.dummy.scale.setScalar(bean.scale);
      this.dummy.updateMatrix();
      this.beanMesh.setMatrixAt(i, this.dummy.matrix);
    });
    this.beanMesh.instanceMatrix.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }
}
