import { Canvas } from "@react-three/fiber";
import {
  Center,
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import {
  useEffect,
  useMemo,
} from "react";
import {
  Mesh,
  MeshPhysicalMaterial,
  type Material,
} from "three";

type FloRacketStageProps = {
  surface?: string | null;
  finish?: string | null;
  texture?: string | null;
  modelUrl: string;
};

function V400Racket({
  modelUrl,
  surface,
  finish,
}: {
  modelUrl: string;
  surface?: string | null;
  finish?: string | null;
}) {
  const { scene } = useGLTF(modelUrl);

  const renderedModel = useMemo(() => {
    const root = scene.clone(true);

    const createdMaterials: Material[] = [];

    const surfaceName =
      surface?.toLowerCase() ?? "";

    const finishName =
      finish?.toLowerCase() ?? "";

    const color =
      surfaceName.includes("fibreglass")
        ? "#d5d5cf"
        : surfaceName.includes("forged")
          ? "#202020"
          : surfaceName.includes("carbon")
            ? "#111214"
            : "#161719";

    const roughness =
      finishName === "glossy"
        ? 0.16
        : finishName === "sanded"
          ? 0.82
          : 0.46;

    const clearcoat =
      finishName === "glossy"
        ? 1
        : finishName === "sanded"
          ? 0.08
          : 0.38;

    const clearcoatRoughness =
      finishName === "glossy"
        ? 0.06
        : finishName === "sanded"
          ? 0.76
          : 0.32;

    root.traverse((object) => {
      if (!(object instanceof Mesh)) {
        return;
      }

      object.castShadow = true;
      object.receiveShadow = true;

      const material =
        new MeshPhysicalMaterial({
          color,
          roughness,
          metalness:
            surfaceName.includes("carbon") ||
            surfaceName.includes("forged")
              ? 0.16
              : 0.03,
          clearcoat,
          clearcoatRoughness,
          envMapIntensity: 1.7,
        });

      createdMaterials.push(material);
      object.material = material;
    });

    return {
      root,
      createdMaterials,
    };
  }, [
    scene,
    surface,
    finish,
  ]);

  useEffect(() => {
    return () => {
      renderedModel.createdMaterials.forEach(
        (material) => material.dispose(),
      );
    };
  }, [renderedModel]);

  return (
    <Center>
      <primitive object={renderedModel.root} />
    </Center>
  );
}

export default function FloRacketStage({
  surface,
  finish,
  texture,
  modelUrl,
}: FloRacketStageProps) {
  void texture;

  return (
    <div
      className="flo-racket-stage"
      aria-label="Interactive 3D FLO V400 racket"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: [0, 0.05, 8.8],
          fov: 30,
          near: 0.1,
          far: 100,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference:
            "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.08;
        }}
      >
        {/* PREMIUM STUDIO ENVIRONMENT */}
        <Environment
          resolution={512}
          background={false}
        >
          {/* Large overhead softbox */}
          <Lightformer
            form="rect"
            intensity={4.5}
            position={[0, 5, 1]}
            rotation={[
              Math.PI / 2,
              0,
              0,
            ]}
            scale={[7, 7, 1]}
          />

          {/* Left vertical strip */}
          <Lightformer
            form="rect"
            intensity={5}
            position={[-5, 1, 2]}
            rotation={[
              0,
              Math.PI / 2,
              0,
            ]}
            scale={[3, 7, 1]}
          />

          {/* Right vertical strip */}
          <Lightformer
            form="rect"
            intensity={4}
            position={[5, 0.5, 2]}
            rotation={[
              0,
              -Math.PI / 2,
              0,
            ]}
            scale={[3, 7, 1]}
          />

          {/* Front reflection card */}
          <Lightformer
            form="rect"
            intensity={2.2}
            position={[0, 0, 6]}
            scale={[5, 7, 1]}
          />

          {/* Lower fill */}
          <Lightformer
            form="rect"
            intensity={1.4}
            position={[0, -4, 2]}
            rotation={[
              -Math.PI / 2,
              0,
              0,
            ]}
            scale={[5, 3, 1]}
          />
        </Environment>

        {/* Controlled studio illumination */}
        <ambientLight intensity={0.3} />

        <directionalLight
          position={[4, 6, 6]}
          intensity={2.3}
        />

        <directionalLight
          position={[-4, 1, 5]}
          intensity={0.9}
        />

        <directionalLight
          position={[0, -3, 5]}
          intensity={0.65}
        />

        <group
          rotation={[
            0.04,
            -0.12,
            -0.02,
          ]}
          scale={0.009}
        >
          <V400Racket
            modelUrl={modelUrl}
            surface={surface}
            finish={finish}
          />
        </group>

        <ContactShadows
          position={[0, -2.03, 0]}
          opacity={0.28}
          scale={6.5}
          blur={2.8}
          far={5}
          resolution={1024}
        />

        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom
          enableRotate
          enableDamping
          dampingFactor={0.055}
          minDistance={7.5}
          maxDistance={11.5}
          minPolarAngle={0.45}
          maxPolarAngle={2.7}
          rotateSpeed={0.55}
          zoomSpeed={0.55}
        />
      </Canvas>
    </div>
  );
}
