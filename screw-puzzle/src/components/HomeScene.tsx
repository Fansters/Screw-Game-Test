import { useLayoutEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import FloatingTitle from "./FloatingTitle";
import { TITLE_CAMERA } from "../scene/camera";
import { useGraphicsQuality } from "./graphicsQuality";
function HomeCamera() {
  const { camera, invalidate } = useThree();
  useLayoutEffect(() => { camera.lookAt(0, 5.3, 0); camera.updateMatrixWorld(); invalidate(); }, [camera, invalidate]);
  return null;
}
export default function HomeScene() {
  const quality = useGraphicsQuality();
  return <section className="scene home-scene" aria-label="Screw it! title">
    <div className="home-gallery" aria-hidden="true">
      {["campsite", "carnival", "desert"].map((name, index) => <picture key={name}>
        <source media="(max-aspect-ratio: 1/1)" srcSet={`/images/home/${name}-portrait.webp`} />
        <img src={`/images/home/${name}.webp`} alt="" fetchPriority={index === 0 ? "high" : "low"} decoding="async" />
      </picture>)}
    </div>
    <div className="home-hardware" aria-hidden="true">{Array.from({ length: 6 }, (_, index) => <span key={index} className={`home-screw prop-${index}`}>
      <svg viewBox="0 0 48 76"><path d="M18 35h12v31l-6 7-6-7z" fill="currentColor" opacity=".6" /><path d="m18 43 12-4m-12 13 12-4m-12 13 12-4" stroke="#fff9e5" strokeWidth="2" opacity=".6" /><circle cx="24" cy="24" r="20" fill="currentColor" stroke="#fff4cc" strokeWidth="2" /><path d="M14 24h20M24 14v20" stroke="#fff8e6" strokeWidth="5" strokeLinecap="round" /></svg>
    </span>)}</div>
    <Canvas frameloop="demand" dpr={quality === "low" ? .85 : [1,1.25]} camera={{ position: TITLE_CAMERA, fov: 42 }}>
      <ambientLight intensity={1.25} /><directionalLight position={[5,10,7]} intensity={2.2} />
      <HomeCamera /><FloatingTitle menu fit />
    </Canvas>
  </section>;
}
