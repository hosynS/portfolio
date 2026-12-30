import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls, Preload, useGLTF } from "@react-three/drei";

import CanvasLoader from "../layout/Loader";
import ErrorBoundary from "../atoms/ErrorBoundary";
import { useIsTouchDevice } from "../../hooks/useIsTouchDevice";

const Computers: React.FC<{ isMobile: boolean; isTablet: boolean; autoRotate: boolean }> = ({ isMobile, isTablet, autoRotate }) => {
  const computer = useGLTF("./desktop_pc/scene.gltf");
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const targetColor = new THREE.Color("#bfbfbf");

    computer.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach((mat) => {
          if (!(mat instanceof THREE.MeshStandardMaterial) || mat.userData.blackRecolored) {
            return;
          }

          const hasEmissive =
            Boolean(mat.emissiveMap) ||
            mat.emissive.r > 0 ||
            mat.emissive.g > 0 ||
            mat.emissive.b > 0;
          if (hasEmissive) {
            return;
          }

          mat.userData.blackRecolored = true;

          if (!mat.map) {
            if (mat.color.r < 0.05 && mat.color.g < 0.05 && mat.color.b < 0.05) {
              mat.color.copy(targetColor);
            }
            return;
          }

          mat.customProgramCacheKey = () => "recolor-black-bfbfbf";
          mat.onBeforeCompile = (shader) => {
            shader.uniforms.uBlackReplacement = { value: targetColor };
            shader.fragmentShader =
              "uniform vec3 uBlackReplacement;\n" +
              shader.fragmentShader.replace(
                "#include <map_fragment>",
                `#include <map_fragment>
                float maxChannel = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
                float minChannel = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
                if (maxChannel < 0.095 && (maxChannel - minChannel) < 0.025) {
                  diffuseColor.rgb = uBlackReplacement;
                }`
              );
          };
          mat.needsUpdate = true;
        });
      }
    });
  }, [computer]);

  // Determine scale and position dynamically based on viewport breakpoints
  const scale = isMobile ? 0.6 : isTablet ? 0.62 : 0.75;
  const position: [number, number, number] = isMobile
    ? [0, -1.2, -2.2]
    : isTablet
      ? [0, -2.4, -1.8]
      : [0, -2.25, -1.5];

  // Gentle auto-rotation on touch devices where OrbitControls is disabled
  useFrame((_state, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3;
    }
  });

  return (
    <>
      {/* Lights are kept outside the rotating group so the shadow-casting
          spotlight does not swing around the model while it spins, which made
          the shading and shadows shimmer (visible as shake/jitter). */}
      <group>
        <hemisphereLight intensity={0.15} groundColor="black" />
        <spotLight
          position={[-20, 50, 10]}
          angle={0.12}
          penumbra={1}
          intensity={1}
          castShadow
          shadow-mapSize={1024}
        />
        <pointLight intensity={1} />
      </group>
      {/* Rotate around the model's own centre instead of the world origin.
          Previously the off-centre model orbited the origin, adding a lateral
          wobble on top of the spin. */}
      <group ref={groupRef} position={position}>
        <primitive
          object={computer.scene}
          scale={scale}
          rotation={[-0.01, -0.2, -0.1]}
        />
      </group>
    </>
  );
};

const ComputersCanvas = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const isTouchDevice = useIsTouchDevice();

  useEffect(() => {
    // Add media query listeners to detect screen profile changes
    const mobileQuery = window.matchMedia("(max-width: 500px)");
    const tabletQuery = window.matchMedia("(min-width: 501px) and (max-width: 1024px)");

    // Initialize screen states
    setIsMobile(mobileQuery.matches);
    setIsTablet(tabletQuery.matches);

    // Callbacks to update screen states
    const handleMobileChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };
    const handleTabletChange = (event: MediaQueryListEvent) => {
      setIsTablet(event.matches);
    };

    // Attach listeners
    mobileQuery.addEventListener("change", handleMobileChange);
    tabletQuery.addEventListener("change", handleTabletChange);

    // Clean up listeners on unmount
    return () => {
      mobileQuery.removeEventListener("change", handleMobileChange);
      tabletQuery.removeEventListener("change", handleTabletChange);
    };
  }, []);

  return (
    <div className="absolute inset-x-0 top-[260px] sm:top-0 w-full h-[550px] sm:h-full max-h-[calc(100vh-270px)] sm:max-h-none">
      <ErrorBoundary fallback={null}>
        <Canvas
          frameloop="always"
          shadows
          dpr={[1, 2]}
          camera={{ position: [20, 3, 5], fov: 25 }}
          gl={{ preserveDrawingBuffer: true }}
        >
          <Suspense fallback={<CanvasLoader />}>
            {/* OrbitControls captures all touch events and blocks scrolling.
                Only render it on non-touch (mouse) devices. */}
            {!isTouchDevice && (
              <OrbitControls
                enablePan={false}
                enableZoom={false}
                maxPolarAngle={Math.PI / 2}
                minPolarAngle={Math.PI / 2}
              />
            )}
            <Computers isMobile={isMobile} isTablet={isTablet} autoRotate />
          </Suspense>
          <Preload all />
        </Canvas>
      </ErrorBoundary>
    </div>
  );
};

export default ComputersCanvas;
