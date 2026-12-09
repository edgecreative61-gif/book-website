"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, PresentationControls } from "@react-three/drei";
import { BookModel, type BookPose } from "./book-model";
import type { Book3DData } from "./textures";

export interface BookStageProps {
  book: Book3DData;
  pose: BookPose;
  active: boolean;
  reducedMotion: boolean;
  drift?: { current: number };
  onSelect?: () => void;
  onReady?: () => void;
  /** Camera distance; larger shows more of the scene. */
  distance?: number;
  /** Drag-to-turn. Turn off when scroll drives the book. */
  interactive?: boolean;
}

function Controls({ interactive, children }: { interactive: boolean; children: React.ReactNode }) {
  if (!interactive) return <>{children}</>;
  return (
    <PresentationControls global={false} cursor snap speed={1.4} zoom={1} rotation={[0, 0, 0]} polar={[-0.35, 0.35]} azimuth={[-0.9, 0.9]}>
      {children}
    </PresentationControls>
  );
}

function Ready({ onReady }: { onReady?: () => void }) {
  // Mounted inside Suspense, so this runs once the textures have resolved.
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return null;
}

export default function BookStage({ book, pose, active, reducedMotion, drift, onSelect, onReady, distance = 7.2, interactive = true }: BookStageProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.35, distance], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.35;
      }}
      aria-hidden
    >
      <ambientLight intensity={0.9} color="#c9c3e6" />
      <hemisphereLight args={["#bfb8ee", "#1a1426", 0.8]} />
      {/* Warm key light, like a reading lamp above and to the right */}
      <spotLight
        position={[4.5, 6, 6]}
        angle={0.42}
        penumbra={0.85}
        intensity={260}
        color="#ffe1b0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      {/* Lavender rim from behind-left to separate the book from the night */}
      <directionalLight position={[-5, 3, -4]} intensity={1.6} color="#a99fd8" />
      <pointLight position={[-3, -2, 3]} intensity={6} color="#c9a96a" distance={12} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={6} color="#ffe7c2" position={[3, 4, 5]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={3.5} color="#a99fd8" position={[-5, 1, -2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={2.2} color="#c9a96a" position={[0, -4, 2]} scale={3} />
        <Lightformer form="rect" intensity={4} color="#fff3dc" position={[-4, 5, 3]} scale={[5, 2, 1]} />
      </Environment>

      <Suspense fallback={null}>
        <Controls interactive={interactive}>
          <Float enabled={!reducedMotion} speed={1.4} rotationIntensity={0.18} floatIntensity={0.35} floatingRange={[-0.06, 0.06]}>
            <BookModel book={book} pose={pose} drift={drift} onSelect={onSelect} reducedMotion={reducedMotion} />
          </Float>
        </Controls>
        <Ready onReady={onReady} />
      </Suspense>

      <ContactShadows position={[0, -1.95, 0]} opacity={0.55} scale={9} blur={2.6} far={3.5} color="#05070d" frames={reducedMotion ? 1 : Infinity} />
    </Canvas>
  );
}
