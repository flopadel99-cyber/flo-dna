import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  OrbitControls,
} from "@react-three/drei";

type FloRacketStageProps = {
  surface?: string | null;
  finish?: string | null;
  texture?: string | null;
};

function DemoRacket({
  surface,
  finish,
}: FloRacketStageProps) {
  const surfaceName = surface?.toLowerCase() ?? "";
  const finishName = finish?.toLowerCase() ?? "";

  const faceColor = surfaceName.includes("fibreglass")
    ? "#d8d8d2"
    : surfaceName.includes("forged")
      ? "#232323"
      : surfaceName.includes("carbon")
        ? "#151515"
        : "#202020";

  const roughness =
    finishName === "glossy"
      ? 0.14
      : finishName === "sanded"
        ? 0.88
        : 0.48;

  return (
    <group
      rotation={[0.08, -0.18, -0.03]}
      position={[0, 0.15, 0]}
      scale={1.18}
    >
      {/* FACE */}
      <mesh>
        <cylinderGeometry
          args={[1.12, 1.12, 0.09, 64]}
        />
        <meshStandardMaterial
          color={faceColor}
          roughness={roughness}
          metalness={
            surfaceName.includes("carbon")
              ? 0.25
              : 0.05
          }
        />
      </mesh>

      {/* SLIGHTLY OVAL PADEL PROPORTION */}
      <group scale={[0.86, 1.08, 1]}>
        <mesh>
          <torusGeometry
            args={[1.12, 0.075, 24, 96]}
          />
          <meshStandardMaterial
            color="#080808"
            roughness={0.34}
            metalness={0.25}
          />
        </mesh>
      </group>

      {/* THROAT */}
      <mesh position={[0, -1.12, 0]}>
        <boxGeometry args={[0.54, 0.42, 0.12]} />
        <meshStandardMaterial
          color="#080808"
          roughness={0.35}
        />
      </mesh>

      {/* HANDLE */}
      <mesh position={[0, -1.82, 0]}>
        <boxGeometry args={[0.34, 1.18, 0.28]} />
        <meshStandardMaterial
          color="#111111"
          roughness={0.78}
        />
      </mesh>

      {/* GRIP */}
      <mesh position={[0, -1.94, 0]}>
        <boxGeometry args={[0.39, 0.88, 0.31]} />
        <meshStandardMaterial
          color="#f2f2ee"
          roughness={0.9}
        />
      </mesh>

      {/* FLO ACCENT */}
      <mesh position={[0, -1.28, 0.071]}>
        <boxGeometry args={[0.22, 0.06, 0.012]} />
        <meshStandardMaterial
          color="#ff8c00"
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

export default function FloRacketStage({
  surface,
  finish,
  texture,
}: FloRacketStageProps) {
  return (
    <div
      className="flo-racket-stage"
      aria-label="Interactive 3D FLO racket"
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

        <DemoRacket
          surface={surface}
          finish={finish}
          texture={texture}
        />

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
          enableZoom={false}
          enableDamping
          dampingFactor={0.07}
          minDistance={4.4}
          maxDistance={8}
          minPolarAngle={0.55}
          maxPolarAngle={2.55}
          rotateSpeed={0.65}
          zoomSpeed={0.7}
        />
      </Canvas>
    </div>
  );
}
