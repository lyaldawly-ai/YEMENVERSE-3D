import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw, ZoomIn, ZoomOut, MapPin, SlidersHorizontal } from 'lucide-react';
import { ModelHotspot } from '../types';

interface ThreeDViewerProps {
  modelUrl: string;
  landmarkName: string;
  hotspots: ModelHotspot[];
}

function buildBabAlYaman(group: THREE.Group, lowQuality: boolean) {
  const seg = lowQuality ? 10 : 24;
  const brickMat = new THREE.MeshStandardMaterial({ color: 0xa65f3c, roughness: 0.78 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c534a, roughness: 0.85 });
  const gypsumMat = new THREE.MeshStandardMaterial({ color: 0xf4ede2, roughness: 0.55 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.9 });

  // Ground base
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.35, seg), stoneMat);
  ground.position.y = -0.2;
  ground.receiveShadow = !lowQuality;
  group.add(ground);

  // Twin towers (left & right)
  [-2.35, 2.35].forEach((x) => {
    const stoneBase = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.25, 1.4, seg), stoneMat);
    stoneBase.position.set(x, 0.7, 0);
    group.add(stoneBase);

    const upperBrick = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 2.5, seg), brickMat);
    upperBrick.position.set(x, 2.65, 0);
    group.add(upperBrick);

    // White gypsum bands (Qadad)
    [1.45, 2.5, 3.6].forEach((y) => {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.19, 1.19, 0.16, seg), gypsumMat);
      band.position.set(x, y, 0);
      group.add(band);
    });

    // Decorative crown rim
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.15, 0.32, seg), gypsumMat);
    crown.position.set(x, 4.0, 0);
    group.add(crown);

    // Side wings
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.4, 1.2), brickMat);
    wing.position.set(x > 0 ? x + 1.65 : x - 1.65, 1.2, -0.35);
    group.add(wing);

    const wingTrim = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.2, 1.26), gypsumMat);
    wingTrim.position.set(x > 0 ? x + 1.65 : x - 1.65, 2.3, -0.35);
    group.add(wingTrim);
  });

  // Central gate arch structure
  const centerTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.55, 1.35), brickMat);
  centerTop.position.set(0, 2.65, 0);
  group.add(centerTop);

  const centerArchTrim = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.22, 1.44), gypsumMat);
  centerArchTrim.position.set(0, 3.45, 0);
  group.add(centerArchTrim);

  // Dark arched wooden doorway
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.85, 0.45), darkWoodMat);
  door.position.set(0, 0.92, 0.1);
  group.add(door);

  const archCurve = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.16, 8, seg, Math.PI), gypsumMat);
  archCurve.position.set(0, 1.25, 0.68);
  group.add(archCurve);
}

function buildTowerHouse(group: THREE.Group, lowQuality: boolean) {
  const seg = lowQuality ? 8 : 16;
  const basaltMat = new THREE.MeshStandardMaterial({ color: 0x3f3c38, roughness: 0.9 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x9c5534, roughness: 0.78 });
  const gypsumMat = new THREE.MeshStandardMaterial({ color: 0xf6efe4, roughness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x5ab1d8, emissive: 0x1a3a4a, roughness: 0.2 });

  const ground = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.2, 0.3, seg), basaltMat);
  ground.position.y = -0.15;
  group.add(ground);

  // Stone lower floor
  const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 2.4), basaltMat);
  baseFloor.position.y = 0.9;
  group.add(baseFloor);

  // Upper brick floors
  const upperFloors = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.7, 2.35), brickMat);
  upperFloors.position.y = 3.15;
  group.add(upperFloors);

  // Mafraj top room
  const mafraj = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.0, 1.75), gypsumMat);
  mafraj.position.set(0, 4.9, 0.2);
  group.add(mafraj);

  // Gypsum horizontal decorative belts
  [1.82, 2.8, 3.8, 4.45].forEach((y) => {
    const belt = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.14, 2.44), gypsumMat);
    belt.position.y = y;
    group.add(belt);
  });

  // Qamariyah arched windows on front face
  [-0.7, 0.7].forEach((x) => {
    [2.35, 3.35].forEach((y) => {
      const frame = new THREE.Mesh(new THREE.CircleGeometry(0.26, seg, 0, Math.PI), gypsumMat);
      frame.position.set(x, y + 0.18, 1.2);
      group.add(frame);

      const pane = new THREE.Mesh(new THREE.CircleGeometry(0.19, seg, 0, Math.PI), glassMat);
      pane.position.set(x, y + 0.18, 1.22);
      group.add(pane);

      const rect = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.04), glassMat);
      rect.position.set(x, y, 1.2);
      group.add(rect);
    });
  });
}

function buildShaharahBridge(group: THREE.Group, lowQuality: boolean) {
  const seg = lowQuality ? 10 : 24;
  const cliffMat = new THREE.MeshStandardMaterial({ color: 0x61594e, roughness: 0.92 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcabca5, roughness: 0.7 });

  // Left and right mountain cliffs
  const leftCliff = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.4, 3.4), cliffMat);
  leftCliff.position.set(-3.3, 0.2, 0);
  group.add(leftCliff);

  const rightCliff = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.4, 3.4), cliffMat);
  rightCliff.position.set(3.3, 0.2, 0);
  group.add(rightCliff);

  // Main arched stone bridge
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.36, 8, seg, Math.PI), stoneMat);
  arch.position.set(0, 0.45, 0);
  group.add(arch);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.38, 1.15), stoneMat);
  deck.position.set(0, 2.38, 0);
  group.add(deck);

  // Parapet walls
  [-0.5, 0.5].forEach((z) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 0.14), stoneMat);
    wall.position.set(0, 2.7, z);
    group.add(wall);
  });
}

export const ThreeDViewer: React.FC<ThreeDViewerProps> = ({ modelUrl, landmarkName, hotspots }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const [quality, setQuality] = useState<'standard' | 'low'>('standard');
  const [selectedHotspot, setSelectedHotspot] = useState<ModelHotspot | null>(hotspots[0] ?? null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setLoading(true);
    setError(null);

    try {
      const width = container.clientWidth || 640;
      const height = 430;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x14110d);

      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 3.2, 10.5);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({ antialias: quality === 'standard', powerPreference: 'high-performance' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(quality === 'low' ? 1 : Math.min(window.devicePixelRatio, 2));

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.minDistance = 4;
      controls.maxDistance = 20;
      controls.maxPolarAngle = Math.PI / 2 - 0.03;
      controls.target.set(0, 1.8, 0);
      controls.update();
      controlsRef.current = controls;

      // Lighting
      const ambient = new THREE.AmbientLight(0xffeedd, 0.85);
      scene.add(ambient);

      const dirLight = new THREE.DirectionalLight(0xfff1d6, 1.45);
      dirLight.position.set(8, 12, 9);
      scene.add(dirLight);

      const fillLight = new THREE.DirectionalLight(0x88b4d8, 0.55);
      fillLight.position.set(-7, 5, -6);
      scene.add(fillLight);

      // Build procedural architectural landmark model
      const group = new THREE.Group();
      const lowQ = quality === 'low';
      if (modelUrl.includes('tower-house')) {
        buildTowerHouse(group, lowQ);
      } else if (modelUrl.includes('shaharah')) {
        buildShaharahBridge(group, lowQ);
      } else {
        buildBabAlYaman(group, lowQ);
      }

      // Render glowing hotspot markers in 3D space
      const markerGeo = new THREE.SphereGeometry(0.18, 12, 12);
      hotspots.forEach((hs) => {
        const isSelected = selectedHotspot?.id === hs.id;
        const markerMat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0x3a9d78 : 0xe2954b,
          emissive: isSelected ? 0x1e6b4f : 0x8f4d14,
          emissiveIntensity: 0.9,
        });
        const marker = new THREE.Mesh(markerGeo, markerMat);
        marker.position.set(hs.posX, hs.posY, hs.posZ);
        group.add(marker);
      });

      scene.add(group);
      setLoading(false);

      let frameId = 0;
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      const handleResize = () => {
        if (!mountRef.current) return;
        const w = mountRef.current.clientWidth || 640;
        camera.aspect = w / height;
        camera.updateProjectionMatrix();
        renderer.setSize(w, height);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener('resize', handleResize);
        controls.dispose();
        renderer.dispose();
      };
    } catch (e) {
      setLoading(false);
      setError('تعذر تهيئة عارض ثلاثي الأبعاد (WebGL) على هذا المتصفح. لا يزال وصف المعلم وصوره ومصادره متاحة.');
    }
  }, [modelUrl, quality, hotspots, selectedHotspot?.id]);

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = cam.position.clone().sub(ctrl.target).multiplyScalar(factor);
    cam.position.copy(ctrl.target.clone().add(dir));
    ctrl.update();
  };

  const handleReset = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(0, 3.2, 10.5);
    ctrl.target.set(0, 1.8, 0);
    ctrl.update();
  };

  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-gold)' }}>عارض ثلاثي الأبعاد تفاعلي — {landmarkName}</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            اسحب للتدوير • استخدم عجلة الفأرة أو الأزرار للتكبير والتصغير • نموذج تعليمي (تصور معماري تقريبي)
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-outline btn-sm" onClick={() => handleZoom(0.82)} title="تكبير">
            <ZoomIn size={15} /> تكبير
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => handleZoom(1.22)} title="تصغير">
            <ZoomOut size={15} /> تصغير
          </button>
          <button className="btn btn-outline btn-sm" onClick={handleReset} title="إعادة ضبط العرض">
            <RotateCcw size={15} /> إعادة الضبط
          </button>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => setQuality((q) => (q === 'standard' ? 'low' : 'standard'))}
            title="تبديل مستوى الجودة للأجهزة المحدودة (FR-16)"
          >
            <SlidersHorizontal size={15} /> الجودة: {quality === 'standard' ? 'قياسية' : 'خفيفة'}
          </button>
        </div>
      </div>

      {error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
          {loading && (
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(15,13,10,0.8)', zIndex: 2 }}>
              جاري تحميل النموذج ثلاثي الأبعاد...
            </div>
          )}
          <div ref={mountRef} style={{ width: '100%', height: 430 }} />
        </div>
      )}

      {hotspots.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 8, color: 'var(--accent-gold)' }}>
            <MapPin size={15} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
            النقاط التفاعلية على المجسم (اضغط لاستكشاف المصدر):
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {hotspots.map((hs) => (
              <button
                key={hs.id}
                className={`btn btn-sm ${selectedHotspot?.id === hs.id ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setSelectedHotspot(hs)}
              >
                {hs.title}
              </button>
            ))}
          </div>

          {selectedHotspot && (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              <div style={{ fontWeight: 800, marginBottom: 4 }}>{selectedHotspot.title}</div>
              <p style={{ color: 'var(--text-primary)', marginBottom: 6 }}>{selectedHotspot.description}</p>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <strong>المصدر المرجعي:</strong> {selectedHotspot.sourceName}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
