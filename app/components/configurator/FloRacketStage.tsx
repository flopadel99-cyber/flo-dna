import { Canvas } from "@react-three/fiber";
import {
  Center,
  ContactShadows,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import { useMemo } from "react";
import type { Group } from "three";

type FloRacketStageProps = {
  surface?: string | null;
  finish?: string | null;
  texture?: string | null;
  modelUrl: string;
};

function V400Racket({
  modelUrl,
}: {
  modelUrl: string;
}) {
  const { scene } = useGLTF(modelUrl);

  const model = useMemo(
    () => scene.clone(true) as Group,
    [scene],
  );

  return (
    <Center>
      <primitive object={model} />
    </Center>
  );
}

export default function FloRacketStage({
  surface,
  finish,
  texture,
  modelUrl,
}: FloRacketStageProps) {
  void surface;
  void finish;
  void texture;

  return (
    <div
      className="flo-racket-stage"
      aria-label="Interactive 3D FLO V400 racket"
    >
      <Canvas
        camera={{
          position: [0, 0.05, 8.4],
          fov: 34,
        }}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          alpha: true,
        }}
      >
        <ambientLight intensity={1.35} />

        <directionalLight
          position={[4, 6, 5]}
          intensity={4.2}
        />

        <directionalLight
          position={[-4, 2, 3]}
          intensity={2.1}
        />

        <directionalLight
          position={[0, -4, 4]}
          intensity={1.2}
        />

        <group
          rotation={[0.08, -0.18, -0.03]}
          scale={0.009}
        >
          <V400Racket modelUrl={modelUrl} />
        </group>

        <ContactShadows
          position={[0, -2.62, 0]}
          opacity={0.22}
          scale={6}
          blur={2.4}
          far={4}
        />

        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom
          enableRotate
          enableDamping
          dampingFactor={0.07}
          minDistance={7.5}
          maxDistance={12}
          minPolarAngle={0.55}
          maxPolarAngle={2.55}
          rotateSpeed={0.65}
        />
      </Canvas>
    </div>
  );
}
