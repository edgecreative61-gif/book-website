"use client";

import { use, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { bookDimensions, loadBookTextures, type Book3DData, type BookTextures } from "./textures";

export interface BookPose {
  /** 0 = closed, 1 = cover fully open. */
  open: number;
  /** Leaves turned, 0..2. Fractions turn a leaf part-way. */
  turned: number;
}

interface BookModelProps {
  book: Book3DData;
  pose: BookPose;
  /** Optional mutable value 0..1, e.g. scroll progress, mixed into the idle rotation. */
  drift?: { current: number };
  onSelect?: () => void;
  reducedMotion?: boolean;
}

const LEAVES = 2;
const SEGMENTS = 28;

/** Critically damped approach used for every animated value: smooth, never overshoots. */
function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}

/**
 * Bends a leaf as it turns: the outer edge leads, so the page curls while it lifts.
 * Lives outside the component because it mutates GPU buffers every frame.
 * Returns the lift amount (0 at rest, 1 mid-turn).
 */
function bendLeaf(geometry: THREE.BufferGeometry, width: number, t: number) {
  const theta = -Math.PI * t;
  const lift = Math.sin(Math.PI * t);
  const bend = 0.9 * lift;
  const ds = width / SEGMENTS;
  const xs = new Float32Array(SEGMENTS + 1);
  const zs = new Float32Array(SEGMENTS + 1);
  let x = 0;
  let z = 0;
  for (let i = 1; i <= SEGMENTS; i++) {
    const phi = theta - bend * Math.pow(i / SEGMENTS, 1.6);
    x += Math.cos(phi) * ds;
    z += -Math.sin(phi) * ds;
    xs[i] = x;
    zs[i] = z;
  }
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  for (let v = 0; v < pos.count; v++) {
    const col = v % (SEGMENTS + 1);
    pos.setX(v, xs[col]);
    pos.setZ(v, zs[col]);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return lift;
}

function Leaf({
  index,
  width,
  height,
  pivotX,
  baseZ,
  coverThickness,
  textures,
  progress,
}: {
  index: number;
  width: number;
  height: number;
  pivotX: number;
  baseZ: number;
  coverThickness: number;
  textures: { recto: THREE.Texture; verso: THREE.Texture };
  progress: { current: number };
}) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, SEGMENTS, 1);
    g.translate(width / 2, 0, 0);
    return g;
  }, [width, height]);
  const groupRef = useRef<THREE.Group>(null);
  const last = useRef(-1);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    const t = progress.current;
    if (Math.abs(t - last.current) < 1e-4) return;
    last.current = t;

    const lift = bendLeaf(geometry, width, t);

    if (groupRef.current) {
      // Rise above the open front cover as the leaf settles on the left.
      const settle = coverThickness + 0.006 * (LEAVES - index + 1);
      groupRef.current.position.z = baseZ + t * settle + lift * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={[pivotX, 0, baseZ]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial map={textures.recto} roughness={0.92} side={THREE.FrontSide} />
      </mesh>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial map={textures.verso} roughness={0.92} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

export function BookModel({ book, pose, drift, onSelect, reducedMotion }: BookModelProps) {
  const textures = use(loadBookTextures(book)) as BookTextures;
  const { H, W, D, cover: c } = bookDimensions(book.pages);

  const root = useRef<THREE.Group>(null);
  const coverPivot = useRef<THREE.Group>(null);
  const openProgress = useRef(0);
  const leafProgress = useMemo(() => Array.from({ length: LEAVES }, () => ({ current: 0 })), []);
  const [hovered, setHovered] = useState(false);

  useLayoutEffect(() => {
    document.body.style.cursor = hovered && onSelect ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered, onSelect]);

  const blockW = W - 0.1;
  const blockH = H - 0.12;
  const blockD = D - 2 * c - 0.04;
  const pivotX = -W / 2 + 0.03;
  const leafBaseZ = (i: number) => D / 2 - c - 0.004 * (i + 1);

  const coverColor = book.cover.background;
  const coverMaterials = useMemo(() => {
    const plain = new THREE.MeshStandardMaterial({ color: coverColor, roughness: 0.85, bumpMap: textures.weave, bumpScale: 1.4 });
    const front = new THREE.MeshStandardMaterial({
      map: textures.front,
      roughnessMap: textures.frontOrm,
      metalnessMap: textures.frontOrm,
      roughness: 1,
      metalness: 1,
      bumpMap: textures.weave,
      bumpScale: 0.45,
      envMapIntensity: 2.2,
    });
    const inside = new THREE.MeshStandardMaterial({ map: textures.endpaper, roughness: 0.85 });
    const back = new THREE.MeshStandardMaterial({ map: textures.back, roughness: 0.8, bumpMap: textures.weave, bumpScale: 1.2 });
    const spine = new THREE.MeshStandardMaterial({ map: textures.spine, roughness: 0.55, metalness: 0.3, envMapIntensity: 1.3 });
    // BoxGeometry face order: +x, -x, +y, -y, +z, -z
    return {
      front: [plain, plain, plain, plain, front, inside],
      back: [plain, plain, plain, plain, inside, back],
      spineMat: spine,
      all: [plain, front, inside, back, spine],
    };
  }, [coverColor, textures]);

  const blockMaterials = useMemo(() => {
    const v = new THREE.MeshStandardMaterial({ map: textures.edgeV, roughness: 0.95 });
    const h = new THREE.MeshStandardMaterial({ map: textures.edgeH, roughness: 0.95 });
    const top = new THREE.MeshStandardMaterial({ map: textures.finalPage, roughness: 0.92 });
    return { list: [v, v, h, h, top, v], all: [v, h, top] };
  }, [textures]);

  useEffect(
    () => () => {
      coverMaterials.all.forEach((m) => m.dispose());
      blockMaterials.all.forEach((m) => m.dispose());
    },
    [coverMaterials, blockMaterials],
  );

  useFrame((state, dt) => {
    const delta = Math.min(dt, 1 / 30);
    const speed = reducedMotion ? 30 : 4.2;
    openProgress.current = damp(openProgress.current, pose.open, speed, delta);
    leafProgress.forEach((p, i) => {
      const target = THREE.MathUtils.clamp(pose.turned - i, 0, 1);
      p.current = damp(p.current, target, speed * 0.9, delta);
    });

    if (coverPivot.current) coverPivot.current.rotation.y = -Math.PI * openProgress.current;

    const g = root.current;
    if (!g) return;
    const o = openProgress.current;
    const d = drift?.current ?? 0;
    const pointer = reducedMotion ? { x: 0, y: 0 } : state.pointer;
    // Closed: three-quarter view showing the spine. Open: square to the reader.
    const targetRY = (1 - o) * (0.52 + d * 0.9) + pointer.x * 0.18 * (1 - o * 0.6);
    const targetRX = -0.08 - o * 0.32 + pointer.y * -0.08 + d * 0.2;
    const targetX = o * (W / 2) * 0.98;
    g.rotation.y = damp(g.rotation.y, targetRY, 3.2, delta);
    g.rotation.x = damp(g.rotation.x, targetRX, 3.2, delta);
    g.position.x = damp(g.position.x, targetX, 3.2, delta);
    const s = hovered && o < 0.05 ? 1.03 : 1;
    g.scale.setScalar(damp(g.scale.x, s, 6, delta));
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect?.();
  };

  return (
    <group
      ref={root}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Back board */}
      <mesh position={[0, 0, -D / 2 + c / 2]} material={coverMaterials.back} castShadow receiveShadow>
        <boxGeometry args={[W, H, c]} />
      </mesh>
      {/* Rounded spine */}
      <mesh position={[-W / 2, 0, 0]} material={coverMaterials.spineMat} castShadow>
        <cylinderGeometry args={[D / 2, D / 2, H, 40, 1, true, -Math.PI, Math.PI]} />
      </mesh>
      {/* Page block */}
      <mesh position={[pivotX + blockW / 2, 0, (D / 2 - c - 0.02) - blockD / 2]} material={blockMaterials.list} castShadow receiveShadow>
        <boxGeometry args={[blockW, blockH, blockD]} />
      </mesh>
      {/* Turning leaves */}
      {textures.leaves.map((leaf, i) => (
        <Leaf
          key={i}
          index={i}
          width={blockW}
          height={blockH}
          pivotX={pivotX}
          baseZ={leafBaseZ(i)}
          coverThickness={c}
          textures={leaf}
          progress={leafProgress[i]}
        />
      ))}
      {/* Front board on its hinge */}
      <group ref={coverPivot} position={[-W / 2, 0, D / 2 - c / 2]}>
        <mesh position={[W / 2, 0, 0]} material={coverMaterials.front} castShadow receiveShadow>
          <boxGeometry args={[W, H, c]} />
        </mesh>
      </group>
    </group>
  );
}
