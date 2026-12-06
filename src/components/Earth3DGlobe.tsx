import React, { useMemo, useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Country / Region labels (lat, lon, label, accentColor)
const COUNTRY_LABELS: [number, number, string, string][] = [
  [20.59, 78.96, "INDIA", "#fb7185"],
  [39.82, -98.57, "AMERICA", "#38bdf8"],
  [6.5, 21.0, "AFRICA", "#fbbf24"],
  [-25.27, 133.77, "AUSTRALIA", "#c084fc"],
  [53.5, -1.8, "ENGLAND", "#34d399"],
  [36.2, 138.25, "JAPAN", "#f472b6"],
  [1.35, 103.81, "SINGAPORE", "#22d3ee"],
];

// 8 key global tech hubs (lat, lon)
const TECH_HUBS: [number, number][] = [
  [11.45, 77.68],   // India (Inzovate HQ)
  [25.20, 55.27],   // Dubai
  [51.50, -0.12],   // England / London
  [40.71, -74.00],  // America / NY
  [37.77, -122.41], // America / SF
  [1.35, 103.81],   // Singapore
  [35.67, 139.65],  // Japan / Tokyo
  [-25.27, 133.77], // Australia
];

const GLOBE_RADIUS = 1.56;

// 7 key network arcs [fromIndex, toIndex, arcColor, pulseColor]
const NETWORK_LINKS: [number, number, string, string][] = [
  [0, 1, "#fb7185", "#fff1f2"], // India -> Dubai (Rose)
  [0, 5, "#38bdf8", "#e0f2fe"], // India -> Singapore (Cyan)
  [0, 2, "#c084fc", "#faf5ff"], // India -> England (Violet)
  [2, 3, "#34d399", "#ffffff"], // England -> America (Emerald)
  [3, 4, "#a855f7", "#f3e8ff"], // NY -> SF (Purple)
  [5, 6, "#fbbf24", "#fef3c7"], // Singapore -> Japan (Gold)
  [5, 7, "#22d3ee", "#ecfeff"], // Singapore -> Australia (Cyan)
];

const HUB_COLORS = ["#fb7185", "#38bdf8", "#c084fc", "#fbbf24"];

function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Detailed continent polygons with natural coastal points
const CONTINENT_POLYGONS: [number, number][][] = [
  // North America
  [
    [-168, 65], [-164, 70], [-152, 71], [-135, 69], [-122, 72], [-105, 74],
    [-88, 72], [-75, 68], [-64, 63], [-56, 53], [-60, 46], [-67, 44],
    [-71, 41], [-76, 35], [-80, 26], [-82, 29], [-88, 30], [-95, 29],
    [-97, 22], [-90, 21], [-87, 18], [-83, 10], [-78, 8], [-85, 11],
    [-92, 14], [-102, 18], [-106, 23], [-112, 28], [-117, 32], [-122, 38],
    [-124, 46], [-130, 54], [-142, 60], [-156, 58], [-164, 61], [-168, 65],
  ],
  // Greenland
  [
    [-52, 60], [-44, 60], [-36, 65], [-22, 70], [-19, 77], [-26, 82],
    [-46, 83], [-60, 81], [-68, 76], [-56, 69], [-52, 60],
  ],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-52, 4], [-48, 0], [-38, -5],
    [-35, -8], [-38, -15], [-41, -22], [-48, -27], [-53, -34], [-58, -38],
    [-64, -42], [-67, -50], [-68, -55], [-74, -52], [-75, -44], [-72, -35],
    [-70, -22], [-77, -12], [-81, -5], [-79, 2], [-78, 9],
  ],
  // Europe
  [
    [-9, 37], [-6, 43], [-2, 43], [-4, 48], [2, 51], [6, 53], [8, 56],
    [11, 58], [6, 61], [10, 65], [18, 70], [28, 71], [38, 68], [44, 66],
    [42, 56], [40, 48], [32, 45], [28, 41], [23, 38], [18, 40], [15, 38],
    [12, 43], [8, 44], [3, 43], [-2, 37], [-9, 37],
  ],
  // UK / England & Ireland
  [
    [-6, 50], [-5, 54], [-6, 58], [-2, 58], [0, 55], [2, 52], [-2, 50], [-6, 50],
  ],
  // Africa
  [
    [-17, 15], [-16, 22], [-12, 29], [-6, 36], [4, 37], [11, 37], [15, 32],
    [25, 32], [32, 31], [36, 26], [40, 18], [44, 12], [51, 11], [47, 4],
    [41, -2], [40, -11], [36, -19], [33, -26], [28, -33], [20, -35],
    [16, -29], [14, -20], [12, -10], [10, -2], [8, 4], [2, 6], [-7, 5],
    [-14, 9], [-17, 15],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -15], [49, -12], [46, -16], [44, -22], [44, -25],
  ],
  // Asia & India
  [
    [28, 41], [36, 42], [42, 41], [46, 34], [49, 29], [56, 26], [60, 25],
    [66, 25], [69, 22], [72, 19], [75, 12], [77, 8], [80, 13], [84, 18],
    [89, 22], [93, 19], [97, 15], [100, 8], [103, 1], [105, 9], [109, 14],
    [108, 20], [115, 22], [121, 25], [122, 31], [120, 36], [126, 39],
    [129, 36], [132, 42], [139, 46], [141, 54], [152, 59], [162, 60],
    [175, 65], [178, 68], [155, 71], [128, 73], [100, 76], [78, 72],
    [62, 69], [44, 66], [40, 48], [32, 45], [28, 41],
  ],
  // Japan
  [
    [130, 32], [134, 34], [138, 35], [141, 40], [145, 44], [141, 43],
    [139, 38], [135, 35], [130, 32],
  ],
  // SE Asia / Indonesia
  [
    [96, 5], [101, 0], [106, -6], [114, -8], [118, -3], [116, 4], [109, 2], [96, 5],
  ],
  // Australia
  [
    [114, -22], [119, -20], [126, -14], [132, -12], [137, -14], [142, -11],
    [146, -18], [152, -25], [150, -34], [146, -38], [139, -36], [132, -33],
    [124, -34], [116, -34], [114, -27], [114, -22],
  ],
];

// Subdivide & add organic coastal detail so continents look natural, not geometric
function organicPolygon(poly: [number, number][]): [number, number][] {
  const result: [number, number][] = [];
  for (let i = 0; i < poly.length - 1; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[i + 1];
    result.push([x1, y1]);
    const mx = (x1 + x2) / 2 + Math.sin(x1 * 0.37 + y2 * 0.23) * 1.4;
    const my = (y1 + y2) / 2 + Math.cos(y1 * 0.41 + x2 * 0.19) * 1.2;
    result.push([mx, my]);
  }
  result.push(poly[poly.length - 1]);
  return result;
}

function createVividRealEarthTexture(): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  // Rich luminous ocean gradient (Deep Sapphire -> Royal Blue -> Teal Cyan -> Indigo)
  const oceanGrad = ctx.createLinearGradient(0, 0, width, height);
  oceanGrad.addColorStop(0, "#0c1e4a");
  oceanGrad.addColorStop(0.22, "#1d4ed8");
  oceanGrad.addColorStop(0.48, "#0284c7");
  oceanGrad.addColorStop(0.72, "#2e1065");
  oceanGrad.addColorStop(0.9, "#0369a1");
  oceanGrad.addColorStop(1, "#0c1e4a");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Specular ocean highlights
  const h1 = ctx.createRadialGradient(width * 0.32, height * 0.42, 15, width * 0.32, height * 0.42, 260);
  h1.addColorStop(0, "rgba(56, 189, 248, 0.38)");
  h1.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = h1;
  ctx.fillRect(0, 0, width, height);

  const h2 = ctx.createRadialGradient(width * 0.72, height * 0.56, 15, width * 0.72, height * 0.56, 240);
  h2.addColorStop(0, "rgba(244, 63, 94, 0.28)");
  h2.addColorStop(1, "rgba(244, 63, 94, 0)");
  ctx.fillStyle = h2;
  ctx.fillRect(0, 0, width, height);

  // Subtle lat/lon lines
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 0.75;
  for (let i = 0; i <= 12; i++) {
    const y = (i / 12) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let i = 0; i <= 24; i++) {
    const x = (i / 24) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  const project = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * width,
    ((90 - lat) / 180) * height,
  ];

  // Rich multi-color vibrant continent gradient:
  // Emerald -> Cyan -> Rose -> Magenta -> Violet -> Amber Gold
  const continentGrad = ctx.createLinearGradient(0, 0, width, height);
  continentGrad.addColorStop(0, "#10b981");
  continentGrad.addColorStop(0.18, "#06b6d4");
  continentGrad.addColorStop(0.36, "#f43f5e");
  continentGrad.addColorStop(0.54, "#ec4899");
  continentGrad.addColorStop(0.72, "#a855f7");
  continentGrad.addColorStop(0.88, "#f59e0b");
  continentGrad.addColorStop(1, "#34d399");

  const borderGrad = ctx.createLinearGradient(0, 0, width, 0);
  borderGrad.addColorStop(0, "#6ee7b7");
  borderGrad.addColorStop(0.3, "#fda4af");
  borderGrad.addColorStop(0.6, "#f0abfc");
  borderGrad.addColorStop(1, "#fde047");

  // Terrain elevation dot texture
  const patCanvas = document.createElement("canvas");
  patCanvas.width = 8;
  patCanvas.height = 8;
  const pCtx = patCanvas.getContext("2d")!;
  pCtx.fillStyle = "rgba(255, 255, 255, 0.25)";
  pCtx.beginPath();
  pCtx.arc(4, 4, 1.0, 0, Math.PI * 2);
  pCtx.fill();
  const dotPattern = ctx.createPattern(patCanvas, "repeat");

  CONTINENT_POLYGONS.forEach((rawPoly) => {
    const poly = organicPolygon(rawPoly);
    ctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const [x, y] = project(lon, lat);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    // Shallow turquoise coastal shelf glow
    ctx.strokeStyle = "rgba(103, 232, 249, 0.55)";
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = continentGrad;
    ctx.fill();

    if (dotPattern) {
      ctx.fillStyle = dotPattern;
      ctx.fill();
    }

    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Separate rotating cloud layer texture for authentic "Real Earth from Space" feel
function createCloudLayerTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, width, height);

  const wisps: [number, number, number, number, number][] = [
    [40, 60, 150, 48, 12],
    [190, 82, 310, 102, 14],
    [340, 52, 460, 74, 10],
    [70, 138, 210, 122, 16],
    [250, 155, 390, 135, 13],
    [410, 168, 500, 148, 11],
    [95, 198, 230, 212, 14],
    [290, 205, 440, 190, 12],
  ];

  ctx.lineCap = "round";
  wisps.forEach(([x1, y1, x2, y2, lw]) => {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, "rgba(255, 255, 255, 0)");
    g.addColorStop(0.5, "rgba(255, 255, 255, 0.36)");
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.strokeStyle = g;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 16, x2, y2);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createCountryLabelTexture(name: string, accentColor: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 68;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const padX = 12;
  const padY = 10;
  const w = canvas.width - padX * 2;
  const h = canvas.height - padY * 2;
  const r = h / 2;

  ctx.beginPath();
  ctx.moveTo(padX + r, padY);
  ctx.lineTo(padX + w - r, padY);
  ctx.quadraticCurveTo(padX + w, padY, padX + w, padY + r);
  ctx.quadraticCurveTo(padX + w, padY + h, padX + w - r, padY + h);
  ctx.lineTo(padX + r, padY + h);
  ctx.quadraticCurveTo(padX, padY + h, padX, padY + r);
  ctx.quadraticCurveTo(padX, padY, padX + r, padY);
  ctx.closePath();

  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(padX + 24, padY + h / 2, 6, 0, Math.PI * 2);
  ctx.fillStyle = accentColor;
  ctx.fill();

  ctx.font = "800 22px Inter, system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(name, padX + 40, padY + h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Fresnel Atmosphere Rim Shader for realistic 3D glowing planet edge
const ATMOSPHERE_VERTEX = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMOSPHERE_FRAGMENT = `
  varying vec3 vNormal;
  void main() {
    float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.4);
    vec3 cyan = vec3(0.22, 0.74, 0.97);
    vec3 rose = vec3(0.96, 0.25, 0.37);
    vec3 col = mix(cyan, rose, clamp(vNormal.x * 0.5 + 0.5, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0) * intensity * 0.9;
  }
`;

function EarthScene({
  isMobile,
  reducedMotion,
  mousePos,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
  mousePos: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const containerRef = useRef<THREE.Group>(null);
  const earthRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const hubRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const labelSpriteRefs = useRef<(THREE.Sprite | null)[]>([]);
  const tmpWorldPos = useMemo(() => new THREE.Vector3(), []);

  const earthTexture = useMemo(() => createVividRealEarthTexture(), []);
  const cloudTexture = useMemo(() => createCloudLayerTexture(), []);

  const countryMarkers = useMemo(() => {
    return COUNTRY_LABELS.map(([lat, lon, name, color]) => ({
      name,
      color,
      surfacePos: latLonToVector3(lat, lon, GLOBE_RADIUS + 0.01),
      labelPos: latLonToVector3(lat, lon, GLOBE_RADIUS + 0.24),
      texture: createCountryLabelTexture(name, color),
    }));
  }, []);

  const hubPositions = useMemo(
    () => TECH_HUBS.map(([lat, lon]) => latLonToVector3(lat, lon, GLOBE_RADIUS + 0.01)),
    []
  );

  const arcs = useMemo(() => {
    return NETWORK_LINKS.map(([fromIdx, toIdx, arcColor, pulseColor], idx) => {
      const start = hubPositions[fromIdx];
      const end = hubPositions[toIdx];
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const dist = start.distanceTo(end);
      mid.normalize().multiplyScalar(GLOBE_RADIUS + dist * 0.28);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32));
      const mat = new THREE.LineBasicMaterial({
        color: arcColor,
        transparent: true,
        opacity: 0.72,
      });
      return {
        curve,
        lineObj: new THREE.Line(geo, mat),
        pulseColor,
        speed: 0.36 + (idx % 3) * 0.08,
        offset: idx * 0.19,
      };
    });
  }, [hubPositions]);

  const ringConfigs = useMemo(() => {
    const makeNodes = (radius: number, count: number) =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      });
    return {
      r1: makeNodes(2.02, 3),
      r2: makeNodes(2.22, 4),
      r3: makeNodes(2.42, 4),
    };
  }, []);

  const particleCount = isMobile ? 28 : 55;
  const { pPositions, pColors } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const col = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color("#fb7185"),
      new THREE.Color("#38bdf8"),
      new THREE.Color("#c084fc"),
      new THREE.Color("#fbbf24"),
      new THREE.Color("#34d399"),
    ];
    for (let i = 0; i < particleCount; i++) {
      const r = 1.85 + Math.random() * 0.85;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { pPositions: pos, pColors: col };
  }, [particleCount]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (earthRef.current) {
      earthRef.current.rotation.y += dt * (reducedMotion ? (Math.PI * 2) / 45 : (Math.PI * 2) / 22);
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += dt * 0.08;
    }

    if (ring1Ref.current) ring1Ref.current.rotation.z -= dt * 0.52;
    if (ring2Ref.current) ring2Ref.current.rotation.z += dt * 0.4;
    if (ring3Ref.current) ring3Ref.current.rotation.z += dt * 0.26;
    if (particlesRef.current) particlesRef.current.rotation.y += dt * 0.06;

    // Fade country labels smoothly when they rotate behind the globe
    labelSpriteRefs.current.forEach((sprite) => {
      if (!sprite) return;
      sprite.getWorldPosition(tmpWorldPos);
      const mat = sprite.material as THREE.SpriteMaterial;
      const opacity = THREE.MathUtils.clamp((tmpWorldPos.z + 0.1) * 1.25, 0, 1);
      mat.opacity = opacity;
      sprite.visible = opacity > 0.05;
    });

    if (!reducedMotion) {
      if (containerRef.current) {
        containerRef.current.position.y = Math.sin(t * 0.9) * 0.06;
        containerRef.current.rotation.x = THREE.MathUtils.lerp(
          containerRef.current.rotation.x,
          mousePos.current.y * 0.12,
          0.06
        );
        containerRef.current.rotation.z = THREE.MathUtils.lerp(
          containerRef.current.rotation.z,
          -mousePos.current.x * 0.09,
          0.06
        );
      }

      hubRingRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const pulse = (Math.sin(t * 2.5 + idx * 0.7) + 1) * 0.5;
        const s = 1 + pulse * 1.3;
        mesh.scale.set(s, s, s);
      });

      arcs.forEach((arc, idx) => {
        const mesh = pulseRefs.current[idx];
        if (!mesh) return;
        const progress = (t * arc.speed + arc.offset) % 1;
        mesh.position.copy(arc.curve.getPointAt(progress));
      });
    }
  });

  return (
    <group ref={containerRef} scale={isMobile ? 0.85 : 1}>
      <group ref={earthRef} rotation={[0.18, -2.7, 0.08]}>
        {/* 3D Phong-shaded Real Earth Sphere with Specular Ocean Reflection */}
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS, 44, 44]} />
          <meshPhongMaterial
            map={earthTexture}
            emissiveMap={earthTexture}
            emissive="#ffffff"
            emissiveIntensity={0.42}
            specular="#7dd3fc"
            shininess={38}
          />
        </mesh>

        {/* Independent Rotating Cloud Layer */}
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[GLOBE_RADIUS + 0.032, 36, 36]} />
          <meshBasicMaterial map={cloudTexture} transparent opacity={0.9} depthWrite={false} />
        </mesh>

        {/* Country Pins & Rotating 3D Labels */}
        {countryMarkers.map((marker, idx) => (
          <group key={marker.name}>
            <mesh position={marker.surfacePos}>
              <sphereGeometry args={[0.04, 10, 10]} />
              <meshBasicMaterial color={marker.color} />
            </mesh>
            <sprite
              ref={(el) => {
                labelSpriteRefs.current[idx] = el;
              }}
              position={marker.labelPos}
              scale={[0.78, 0.21, 1]}
            >
              <spriteMaterial map={marker.texture} transparent depthTest={false} />
            </sprite>
          </group>
        ))}

        {/* Hub Nodes */}
        {hubPositions.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh>
              <sphereGeometry args={[0.028, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh
              ref={(el) => {
                hubRingRefs.current[idx] = el;
              }}
            >
              <sphereGeometry args={[0.044, 8, 8]} />
              <meshBasicMaterial color={HUB_COLORS[idx % HUB_COLORS.length]} transparent opacity={0.65} />
            </mesh>
          </group>
        ))}

        {/* Network Arcs & Data Pulses */}
        {arcs.map((arc, idx) => (
          <group key={idx}>
            <primitive object={arc.lineObj} />
            <mesh
              ref={(el) => {
                pulseRefs.current[idx] = el;
              }}
            >
              <sphereGeometry args={[0.026, 8, 8]} />
              <meshBasicMaterial color={arc.pulseColor} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Fresnel Atmospheric Rim Glow */}
      <mesh scale={[1.15, 1.15, 1.15]}>
        <sphereGeometry args={[GLOBE_RADIUS, 40, 40]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={ATMOSPHERE_FRAGMENT}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          transparent
        />
      </mesh>

      {/* Ring 1: Rose-Pink (Clockwise) */}
      <group rotation={[Math.PI / 2.25, 0.08, 0]}>
        <group ref={ring1Ref}>
          <mesh>
            <torusGeometry args={[2.02, 0.012, 8, 64]} />
            <meshBasicMaterial color="#f43f5e" transparent opacity={0.85} />
          </mesh>
          {ringConfigs.r1.map((pos, i) => (
            <mesh key={i} position={pos}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshBasicMaterial color="#fda4af" />
            </mesh>
          ))}
        </group>
      </group>

      {/* Ring 2: Electric Violet (Counterclockwise) */}
      <group rotation={[Math.PI / 3.1, -Math.PI / 4.2, 0.22]}>
        <group ref={ring2Ref}>
          <mesh>
            <torusGeometry args={[2.22, 0.01, 8, 64]} />
            <meshBasicMaterial color="#a855f7" transparent opacity={0.85} />
          </mesh>
          {ringConfigs.r2.map((pos, i) => (
            <mesh key={i} position={pos}>
              <sphereGeometry args={[0.038, 8, 8]} />
              <meshBasicMaterial color="#f0abfc" />
            </mesh>
          ))}
        </group>
      </group>

      {/* Ring 3: Cyan with Gold Nodes (Slow Inclined) */}
      <group rotation={[-Math.PI / 2.7, Math.PI / 4.8, -0.18]}>
        <group ref={ring3Ref}>
          <mesh>
            <torusGeometry args={[2.42, 0.009, 8, 64]} />
            <meshBasicMaterial color="#06b6d4" transparent opacity={0.85} />
          </mesh>
          {ringConfigs.r3.map((pos, i) => (
            <mesh key={i} position={pos}>
              <sphereGeometry args={[0.038, 8, 8]} />
              <meshBasicMaterial color="#fbbf24" />
            </mesh>
          ))}
        </group>
      </group>

      {/* Sparkling Multi-Color Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pPositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[pColors, 3]} />
        </bufferGeometry>
        <pointsMaterial vertexColors size={0.052} transparent opacity={0.9} sizeAttenuation />
      </points>
    </group>
  );
}

export default function Earth3DGlobe({ className = "" }: { className?: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [inView, setInView] = useState(true);
  const mousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionQuery.addEventListener("change", onMotionChange);

    const onVisibility = () => setIsVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    if (wrapperRef.current) io.observe(wrapperRef.current);

    const onMouseMove = (e: MouseEvent) => {
      mousePos.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    return () => {
      window.removeEventListener("resize", checkMobile);
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      io.disconnect();
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  return (
    <div ref={wrapperRef} className={`relative w-full h-full select-none ${className}`}>
      {/* Vivid Multi-Color Aurora Radial Glow */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 48% 48%, rgba(244, 63, 94, 0.22) 0%, rgba(168, 85, 247, 0.16) 32%, rgba(56, 189, 248, 0.18) 54%, transparent 72%)",
        }}
      />

      <Canvas
        camera={{ position: [0, 0, 7.2], fov: 44 }}
        dpr={[1, 1.5]}
        frameloop={isVisible && inView ? "always" : "never"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.NoToneMapping,
        }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={1.35} color="#ffffff" />
        <directionalLight position={[5, 4, 5]} intensity={1.6} color="#ffffff" />
        <pointLight position={[-5, -3, 3]} intensity={0.9} color="#38bdf8" />
        <EarthScene
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          mousePos={mousePos}
        />
      </Canvas>
    </div>
  );
}
