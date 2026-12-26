import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Flame,
  RotateCw,
  Sun,
} from 'lucide-react';
import { CustomizerDoc, PRODUCT_SPECS } from './types';
import { renderDesignToCanvas } from './canvasEngine';

type LightPreset = 'studio' | 'warm' | 'cool' | 'dramatic';
type CameraPreset = 'front' | 'back' | 'side' | 'hero';

interface ThreeProductStageProps {
  doc: CustomizerDoc;
  renderVersion: number;
  heatLevel: number;
  onHeatChange: (value: number) => void;
  onPourHotWater: () => void;
  isDark: boolean;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Basic Render|WARP/i.test(rendererStr);
  } catch {
    return false;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
    g.addColorStop(0, 'rgba(0,0,0,0.48)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createFabricBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const checker = ((x + y) / 2) % 2 === 0;
        const n = checker ? 148 : 108;
        ctx.fillStyle = `rgb(${n},${n},${n})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function disposeGroup(group: THREE.Object3D): void {
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material?.dispose();
      }
    }
  });
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw, hh);
  shape.moveTo(-hw + rad, -hh);
  shape.lineTo(hw - rad, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  shape.lineTo(hw, hh - rad);
  shape.quadraticCurveTo(hw, hh, hw - rad, hh);
  shape.lineTo(-hw + rad, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  shape.lineTo(-hw, -hh + rad);
  shape.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return shape;
}

function buildProductModel(
  doc: CustomizerDoc,
  designTexture: THREE.CanvasTexture,
  fabricBump: THREE.CanvasTexture,
  isMagicHeat: boolean,
  heatUniformRef: React.MutableRefObject<{ value: number }>,
  timeUniformRef: React.MutableRefObject<{ value: number }>,
  onNeedShaderUpdate: () => void
): { group: THREE.Group; baseMeshes: THREE.Mesh[]; steamPoints: THREE.Points | null; cameraDist: number; lookY: number } {
  const group = new THREE.Group();
  const baseMeshes: THREE.Mesh[] = [];
  let steamPoints: THREE.Points | null = null;
  let cameraDist = 4.2;
  let lookY = 0.85;

  const baseColor = new THREE.Color(doc.baseColor || '#FFFFFF');
  const isVarak = doc.effectId === 'varak';
  const isKabartma = doc.effectId === 'kabartma';

  const makePrintMaterial = (roughness = 0.2, clearcoat = 0.85): THREE.MeshPhysicalMaterial => {
    const mat = new THREE.MeshPhysicalMaterial({
      map: designTexture,
      roughness: isVarak ? 0.28 : isKabartma ? 0.16 : roughness,
      metalness: isVarak ? 0.35 : 0.04,
      clearcoat: isKabartma ? 1.0 : clearcoat,
      clearcoatRoughness: isKabartma ? 0.06 : 0.12,
    });

    if (isMagicHeat) {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uHeat = heatUniformRef.current;
        shader.uniforms.uTime = timeUniformRef.current;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec2 vThermoUv;')
          .replace('#include <uv_vertex>', '#include <uv_vertex>\nvThermoUv = uv;');
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uHeat;
            uniform float uTime;
            varying vec2 vThermoUv;
            float thermoHash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
            }
            float thermoNoise(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              vec2 u = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(thermoHash(i + vec2(0.0, 0.0)), thermoHash(i + vec2(1.0, 0.0)), u.x),
                mix(thermoHash(i + vec2(0.0, 1.0)), thermoHash(i + vec2(1.0, 1.0)), u.x),
                u.y
              );
            }`
          )
          .replace(
            '#include <map_fragment>',
            `#include <map_fragment>
            float n = thermoNoise(vThermoUv * 6.5 + vec2(0.0, -uTime * 0.12));
            float radial = 1.0 - abs(vThermoUv.x - 0.5) * 1.4;
            float frontMask = clamp(vThermoUv.y * 0.72 + radial * 0.28 + (n - 0.5) * 0.35, 0.0, 1.0);
            float threshold = mix(-0.15, 1.25, uHeat);
            float reveal = smoothstep(frontMask - 0.18, frontMask + 0.12, threshold);
            vec3 coldCoating = vec3(0.045, 0.045, 0.055);
            vec3 warmRim = vec3(0.95, 0.42, 0.08) * (1.0 - abs(reveal - 0.5) * 2.0) * 0.18;
            diffuseColor.rgb = mix(coldCoating, diffuseColor.rgb, reveal) + warmRim;`
          );
        onNeedShaderUpdate();
      };
      mat.customProgramCacheKey = () => 'magic-mug-thermo-v1';
    }

    return mat;
  };

  if (doc.productId === 'mug' || doc.productId === 'magic-mug') {
    const outerR = 0.74;
    const innerR = 0.65;
    const h = 1.62;

    // 1. Hollow ceramic shell via LatheGeometry
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(outerR - 0.06, 0.0),
      new THREE.Vector2(outerR, 0.06),
      new THREE.Vector2(outerR, h - 0.05),
      new THREE.Vector2(outerR - 0.015, h),
      new THREE.Vector2(innerR + 0.02, h + 0.01),
      new THREE.Vector2(innerR, h - 0.05),
      new THREE.Vector2(innerR, 0.12),
      new THREE.Vector2(0.001, 0.1),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, 64);
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: isMagicHeat ? 0x16161a : baseColor,
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);
    baseMeshes.push(bodyMesh);

    // 2. Wrap print sleeve (open cylinder slightly outside mug body)
    const wrapGeo = new THREE.CylinderGeometry(
      outerR + 0.004,
      outerR + 0.004,
      h * 0.84,
      64,
      1,
      true,
      Math.PI * 0.68,
      Math.PI * 1.64
    );
    const wrapMat = makePrintMaterial(0.18, 0.88);
    const wrapMesh = new THREE.Mesh(wrapGeo, wrapMat);
    wrapMesh.position.y = h * 0.5;
    wrapMesh.rotation.y = Math.PI * 0.5;
    wrapMesh.castShadow = false;
    wrapMesh.receiveShadow = true;
    group.add(wrapMesh);

    // 3. Top lip rim accent
    const rimGeo = new THREE.TorusGeometry((outerR + innerR) / 2, 0.045, 20, 64);
    const rimMesh = new THREE.Mesh(rimGeo, bodyMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = h - 0.015;
    group.add(rimMesh);

    // 4. Bottom unglazed foot ring
    const footGeo = new THREE.TorusGeometry(outerR - 0.08, 0.026, 12, 48);
    const footMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.88 });
    const footMesh = new THREE.Mesh(footGeo, footMat);
    footMesh.rotation.x = Math.PI / 2;
    footMesh.position.y = 0.018;
    group.add(footMesh);

    // 5. Ergonomic handle via TubeGeometry
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(outerR - 0.04, h * 0.78, 0),
      new THREE.Vector3(outerR + 0.34, h * 0.77, 0),
      new THREE.Vector3(outerR + 0.48, h * 0.52, 0),
      new THREE.Vector3(outerR + 0.34, h * 0.27, 0),
      new THREE.Vector3(outerR - 0.04, h * 0.24, 0),
    ]);
    const handleGeo = new THREE.TubeGeometry(handleCurve, 32, 0.085, 16, false);
    const handleMesh = new THREE.Mesh(handleGeo, bodyMat);
    handleMesh.castShadow = true;
    handleMesh.receiveShadow = true;
    group.add(handleMesh);

    // 6. Hot coffee liquid surface inside
    const liquidGeo = new THREE.CircleGeometry(innerR - 0.01, 48);
    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: isMagicHeat ? 0x3b1f0e : 0x451a03,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
    });
    const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    liquidMesh.rotation.x = -Math.PI / 2;
    liquidMesh.position.y = h - 0.24;
    group.add(liquidMesh);

    // 7. Rising steam particles for Magic Mug
    if (isMagicHeat) {
      const count = 42;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 0.7;
        positions[i * 3 + 1] = h + Math.random() * 1.1;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.14,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      });
      steamPoints = new THREE.Points(pGeo, pMat);
      group.add(steamPoints);
    }

    cameraDist = 4.35;
    lookY = 0.85;
  } else if (doc.productId === 'thermos') {
    const profile = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.46, 0),
      new THREE.Vector2(0.5, 0.06),
      new THREE.Vector2(0.5, 1.85),
      new THREE.Vector2(0.44, 2.02),
      new THREE.Vector2(0.44, 2.15),
      new THREE.Vector2(0.001, 2.15),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, 56);
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: baseColor,
      roughness: 0.28,
      metalness: 0.72,
      clearcoat: 0.4,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    baseMeshes.push(body);

    const wrapGeo = new THREE.CylinderGeometry(0.504, 0.504, 1.38, 56, 1, true);
    const wrapMat = makePrintMaterial(0.32, 0.35);
    const wrap = new THREE.Mesh(wrapGeo, wrapMat);
    wrap.position.y = 0.96;
    group.add(wrap);

    const capGeo = new THREE.CylinderGeometry(0.42, 0.45, 0.36, 48);
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.22,
      metalness: 0.92,
    });
    const cap = new THREE.Mesh(capGeo, steelMat);
    cap.position.y = 2.28;
    cap.castShadow = true;
    group.add(cap);

    const ringGeo = new THREE.TorusGeometry(0.44, 0.025, 12, 48);
    const ring = new THREE.Mesh(ringGeo, steelMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 2.08;
    group.add(ring);

    const padGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.05, 48);
    const pad = new THREE.Mesh(padGeo, new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 }));
    pad.position.y = 0.025;
    group.add(pad);

    cameraDist = 4.6;
    lookY = 1.15;
  } else if (doc.productId === 'phonecase') {
    const shellShape = createRoundedRectShape(1.12, 2.28, 0.19);
    const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 4,
    });
    shellGeo.center();
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: baseColor,
      roughness: 0.32,
      metalness: 0.08,
      clearcoat: 0.65,
    });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    shell.position.y = 1.24;
    shell.castShadow = true;
    shell.receiveShadow = true;
    group.add(shell);
    baseMeshes.push(shell);

    const printGeo = new THREE.PlaneGeometry(1.02, 2.12);
    const printMat = makePrintMaterial(0.24, 0.72);
    const printMesh = new THREE.Mesh(printGeo, printMat);
    printMesh.position.set(0, 1.24, 0.108);
    group.add(printMesh);

    // Camera island bezel + 3 lenses
    const islandShape = createRoundedRectShape(0.48, 0.5, 0.08);
    const islandGeo = new THREE.ExtrudeGeometry(islandShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 3,
    });
    islandGeo.center();
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.2, metalness: 0.8 });
    const island = new THREE.Mesh(islandGeo, darkMat);
    island.position.set(-0.24, 1.94, 0.13);
    group.add(island);

    const lensGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.04, 24);
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x111827, roughness: 0.05, metalness: 0.2, clearcoat: 1 });
    const lensCoords = [
      [-0.34, 2.04],
      [-0.34, 1.83],
      [-0.14, 1.94],
    ];
    for (const [lx, ly] of lensCoords) {
      const lens = new THREE.Mesh(lensGeo, glassMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(lx, ly, 0.165);
      group.add(lens);
    }

    // Side button
    const btnGeo = new THREE.BoxGeometry(0.04, 0.26, 0.06);
    const btn = new THREE.Mesh(btnGeo, shellMat);
    btn.position.set(0.59, 1.48, 0);
    group.add(btn);

    cameraDist = 4.2;
    lookY = 1.24;
  } else if (doc.productId === 'tote') {
    const cottonMat = new THREE.MeshPhysicalMaterial({
      color: baseColor,
      roughness: 0.92,
      metalness: 0,
      bumpMap: fabricBump,
      bumpScale: 0.015,
      sheen: 0.35,
      sheenRoughness: 0.85,
    });
    const bagShape = createRoundedRectShape(1.88, 2.1, 0.08);
    const bagGeo = new THREE.ExtrudeGeometry(bagShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    bagGeo.center();
    const bag = new THREE.Mesh(bagGeo, cottonMat);
    bag.position.y = 1.1;
    bag.castShadow = true;
    bag.receiveShadow = true;
    group.add(bag);
    baseMeshes.push(bag);

    const printGeo = new THREE.PlaneGeometry(1.46, 1.66);
    const printMat = makePrintMaterial(0.85, 0.08);
    printMat.bumpMap = fabricBump;
    printMat.bumpScale = 0.008;
    const frontPrint = new THREE.Mesh(printGeo, printMat);
    frontPrint.position.set(0, 1.02, 0.165);
    group.add(frontPrint);
    const backPrint = new THREE.Mesh(printGeo, printMat);
    backPrint.rotation.y = Math.PI;
    backPrint.position.set(0, 1.02, -0.165);
    group.add(backPrint);

    // Twin arched woven straps
    const strapOffsets = [0.09, -0.09];
    for (const z of strapOffsets) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.48, 2.1, z),
        new THREE.Vector3(-0.42, 2.86, z),
        new THREE.Vector3(0, 3.05, z),
        new THREE.Vector3(0.42, 2.86, z),
        new THREE.Vector3(0.48, 2.1, z),
      ]);
      const strapGeo = new THREE.TubeGeometry(curve, 28, 0.055, 10, false);
      const strap = new THREE.Mesh(strapGeo, cottonMat);
      strap.castShadow = true;
      group.add(strap);
    }

    cameraDist = 5.1;
    lookY = 1.45;
  } else if (doc.productId === 'plaque') {
    const baseStand = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.18, 0.68),
      new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.25, metalness: 0.45 })
    );
    baseStand.position.y = 0.09;
    baseStand.castShadow = true;
    baseStand.receiveShadow = true;
    group.add(baseStand);

    const crystalShape = createRoundedRectShape(1.56, 2.08, 0.09);
    const crystalGeo = new THREE.ExtrudeGeometry(crystalShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    crystalGeo.center();
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: baseColor,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const slab = new THREE.Mesh(crystalGeo, crystalMat);
    slab.position.y = 1.24;
    slab.castShadow = true;
    group.add(slab);
    baseMeshes.push(slab);

    const printGeo = new THREE.PlaneGeometry(1.36, 1.84);
    const printMat = makePrintMaterial(0.1, 1.0);
    const print = new THREE.Mesh(printGeo, printMat);
    print.position.set(0, 1.24, 0.128);
    group.add(print);

    cameraDist = 4.6;
    lookY = 1.2;
  } else if (doc.productId === 'keychain') {
    const medShape = createRoundedRectShape(1.4, 1.4, 0.34);
    const medGeo = new THREE.ExtrudeGeometry(medShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    medGeo.center();
    const medMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      roughness: 0.55,
      metalness: 0.18,
    });
    const med = new THREE.Mesh(medGeo, medMat);
    med.position.y = 0.85;
    med.castShadow = true;
    group.add(med);
    baseMeshes.push(med);

    const printGeo = new THREE.PlaneGeometry(1.16, 1.16);
    const print = new THREE.Mesh(printGeo, makePrintMaterial(0.45, 0.35));
    print.position.set(0, 0.85, 0.082);
    group.add(print);

    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.95 });
    const eyelet = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 12, 24), metalMat);
    eyelet.position.set(0, 1.66, 0);
    group.add(eyelet);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 14, 36), metalMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(0, 2.04, 0);
    group.add(ring);

    cameraDist = 3.85;
    lookY = 1.15;
  } else if (doc.productId === 'puzzle') {
    const boardGeo = new THREE.BoxGeometry(2.6, 0.09, 1.8);
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.72 });
    const board = new THREE.Mesh(boardGeo, boardMat);
    board.position.y = 0.08;
    board.rotation.x = 0.42;
    board.castShadow = true;
    board.receiveShadow = true;
    group.add(board);

    const printGeo = new THREE.PlaneGeometry(2.48, 1.68);
    const printMat = makePrintMaterial(0.35, 0.55);
    const print = new THREE.Mesh(printGeo, printMat);
    print.rotation.x = -Math.PI / 2 + 0.42;
    print.position.set(0, 0.135, 0.02);
    group.add(print);

    cameraDist = 4.2;
    lookY = 0.45;
  } else {
    // T-Shirt (composite sculpted torso + collar rib + left/right sleeves + cuffs)
    const cottonMat = new THREE.MeshPhysicalMaterial({
      color: baseColor,
      roughness: 0.9,
      metalness: 0.0,
      bumpMap: fabricBump,
      bumpScale: 0.018,
      sheen: 0.45,
      sheenRoughness: 0.85,
    });

    const torsoShape = createRoundedRectShape(1.94, 2.48, 0.16);
    const torsoGeo = new THREE.ExtrudeGeometry(torsoShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 4,
    });
    torsoGeo.center();
    const torso = new THREE.Mesh(torsoGeo, cottonMat);
    torso.position.y = 1.32;
    torso.castShadow = true;
    torso.receiveShadow = true;
    group.add(torso);
    baseMeshes.push(torso);

    // Sleeves
    const sleeveGeo = new THREE.CylinderGeometry(0.34, 0.44, 0.92, 24);
    const leftSleeve = new THREE.Mesh(sleeveGeo, cottonMat);
    leftSleeve.position.set(-1.26, 2.02, 0);
    leftSleeve.rotation.z = Math.PI * 0.28;
    leftSleeve.castShadow = true;
    group.add(leftSleeve);

    const rightSleeve = new THREE.Mesh(sleeveGeo, cottonMat);
    rightSleeve.position.set(1.26, 2.02, 0);
    rightSleeve.rotation.z = -Math.PI * 0.28;
    rightSleeve.castShadow = true;
    group.add(rightSleeve);

    // Collar rib ring
    const collarGeo = new THREE.TorusGeometry(0.38, 0.055, 16, 40);
    const collar = new THREE.Mesh(collarGeo, cottonMat);
    collar.rotation.x = Math.PI / 2 - 0.18;
    collar.position.set(0, 2.58, 0.02);
    group.add(collar);

    // Subtle neck shadow inside collar
    const neckVoid = new THREE.Mesh(
      new THREE.CircleGeometry(0.34, 32),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 1 })
    );
    neckVoid.rotation.x = -Math.PI / 2 + 0.18;
    neckVoid.position.set(0, 2.56, 0.01);
    group.add(neckVoid);

    // Live print surface (on front or back based on active print area)
    const isBack = doc.activeAreaId === 'back';
    const isChest = doc.activeAreaId === 'left-chest';
    const printW = isChest ? 0.56 : 1.38;
    const printH = isChest ? 0.56 : 1.72;
    const printGeo = new THREE.PlaneGeometry(printW, printH);
    const printMat = makePrintMaterial(0.84, 0.08);
    printMat.bumpMap = fabricBump;
    printMat.bumpScale = 0.008;
    const printMesh = new THREE.Mesh(printGeo, printMat);
    if (isBack) {
      printMesh.rotation.y = Math.PI;
      printMesh.position.set(0, 1.48, -0.236);
    } else if (isChest) {
      printMesh.position.set(0.42, 1.9, 0.236);
    } else {
      printMesh.position.set(0, 1.48, 0.236);
    }
    group.add(printMesh);

    cameraDist = 5.2;
    lookY = 1.42;
  }

  return { group, baseMeshes, steamPoints, cameraDist, lookY };
}

export const ThreeProductStage: React.FC<ThreeProductStageProps> = ({
  doc,
  renderVersion,
  heatLevel,
  onHeatChange,
  onPourHotWater,
  isDark,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [lightPreset, setLightPreset] = useState<LightPreset>('studio');
  const [autoSpin, setAutoSpin] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [camPreset, setCamPreset] = useState<CameraPreset>('hero');
  const [webglError, setWebglError] = useState<string | null>(null);

  // Refs shared with the imperative Three.js scene loop
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const fabricBumpRef = useRef<THREE.CanvasTexture | null>(null);
  const heatUniformRef = useRef<{ value: number }>({ value: heatLevel });
  const timeUniformRef = useRef<{ value: number }>({ value: 0 });
  const autoSpinRef = useRef(autoSpin);
  const camTargetRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const rebuildModelRef = useRef<(d: CustomizerDoc) => void>(() => {});
  const applyLightsRef = useRef<(p: LightPreset, dark: boolean) => void>(() => {});

  const spec = PRODUCT_SPECS[doc.productId];
  const isMagicHeat = Boolean(spec.supportsMagicHeat || doc.effectId === 'magic-heat');

  useEffect(() => {
    autoSpinRef.current = autoSpin;
    requestRenderRef.current();
  }, [autoSpin]);

  useEffect(() => {
    heatUniformRef.current.value = heatLevel;
    requestRenderRef.current();
  }, [heatLevel]);

  // Initialize Three.js scene ONCE
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let isSoftwareGl = false;

    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setWebglError('Tarayıcınız WebGL 3D önizlemeyi desteklemiyor.');
        return;
      }
      isSoftwareGl = detectSoftwareGl(gl);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglError('3D sahne başlatılırken WebGL hatası oluştu.');
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const width = Math.max(240, mount.clientWidth);
    const height = Math.max(240, mount.clientHeight);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(1.6, 1.9, 4.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(0, 1.0, 0);

    // Studio plinth & contact shadow
    const plinthGeo = new THREE.CylinderGeometry(1.75, 1.88, 0.14, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x1c1c21 : 0xe4e4e7,
      roughness: 0.65,
      metalness: 0.08,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.07;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.005;
    scene.add(shadowPlane);

    // 3-point studio lighting rig
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x27272a, 0.75);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(4.5, 6.2, 5.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      const d = 3.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcbd5e1, 0.85);
    fillLight.position.set(-4.5, 3.0, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf97316, 0.9);
    rimLight.position.set(-1.5, 4.0, -5.0);
    scene.add(rimLight);

    const offscreen = document.createElement('canvas');
    offscreenCanvasRef.current = offscreen;
    const designTex = new THREE.CanvasTexture(offscreen);
    designTex.colorSpace = THREE.SRGBColorSpace;
    designTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textureRef.current = designTex;

    const fabricBump = createFabricBumpTexture();
    fabricBumpRef.current = fabricBump;

    let currentModelGroup: THREE.Group | null = null;
    let currentSteam: THREE.Points | null = null;
    let currentDist = 4.35;
    let currentLookY = 0.9;
    let shaderNeedsCompile = false;

    const modelRoot = new THREE.Group();
    scene.add(modelRoot);

    const applyLights = (preset: LightPreset, dark: boolean) => {
      scene.background = new THREE.Color(dark ? 0x0e0e11 : 0xededf0);
      plinthMat.color.setHex(dark ? 0x1b1b20 : 0xe2e2e7);
      if (preset === 'studio') {
        keyLight.color.setHex(0xffffff);
        keyLight.intensity = 2.1;
        fillLight.color.setHex(0xdbeafe);
        fillLight.intensity = 0.85;
        rimLight.color.setHex(0xf97316);
        rimLight.intensity = 0.85;
        hemi.intensity = 0.72;
      } else if (preset === 'warm') {
        keyLight.color.setHex(0xffedd5);
        keyLight.intensity = 2.35;
        fillLight.color.setHex(0xfed7aa);
        fillLight.intensity = 0.9;
        rimLight.color.setHex(0xf97316);
        rimLight.intensity = 1.25;
        hemi.intensity = 0.65;
      } else if (preset === 'cool') {
        keyLight.color.setHex(0xe0f2fe);
        keyLight.intensity = 2.1;
        fillLight.color.setHex(0xbae6fd);
        fillLight.intensity = 1.05;
        rimLight.color.setHex(0x38bdf8);
        rimLight.intensity = 1.05;
        hemi.intensity = 0.78;
      } else {
        keyLight.color.setHex(0xffffff);
        keyLight.intensity = 2.8;
        fillLight.color.setHex(0x1e293b);
        fillLight.intensity = 0.35;
        rimLight.color.setHex(0xf97316);
        rimLight.intensity = 1.9;
        hemi.intensity = 0.25;
      }
      requestRender();
    };
    applyLightsRef.current = applyLights;

    const rebuildModel = (nextDoc: CustomizerDoc) => {
      if (currentModelGroup) {
        modelRoot.remove(currentModelGroup);
        disposeGroup(currentModelGroup);
      }
      renderDesignToCanvas(
        offscreen,
        nextDoc,
        {
          showGuides: false,
          showSafeZone: false,
          showBleed: false,
          simulateFabric: false,
          cmykPreview: false,
        },
        () => {
          designTex.needsUpdate = true;
          requestRender();
        }
      );
      designTex.needsUpdate = true;

      const magic = Boolean(
        PRODUCT_SPECS[nextDoc.productId].supportsMagicHeat || nextDoc.effectId === 'magic-heat'
      );
      const built = buildProductModel(
        nextDoc,
        designTex,
        fabricBump,
        magic,
        heatUniformRef,
        timeUniformRef,
        () => {
          shaderNeedsCompile = true;
        }
      );
      currentModelGroup = built.group;
      currentSteam = built.steamPoints;
      currentDist = built.cameraDist;
      currentLookY = built.lookY;
      modelRoot.add(currentModelGroup);

      controls.target.set(0, currentLookY, 0);
      if (!camTargetRef.current) {
        camera.position.set(currentDist * 0.34, currentLookY + 0.72, currentDist * 0.94);
        controls.update();
      }
      requestRender();
    };
    rebuildModelRef.current = rebuildModel;

    let rafId = 0;
    let lastTime = performance.now();
    let disposed = false;

    const renderFrame = (now: number) => {
      if (disposed || !renderer) return;
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      timeUniformRef.current.value += dt;

      let keepAnimating = false;

      if (autoSpinRef.current && !isSoftwareGl) {
        modelRoot.rotation.y += dt * 0.55;
        keepAnimating = true;
      }

      if (currentSteam) {
        const mat = currentSteam.material as THREE.PointsMaterial;
        const steamOpacity = Math.max(0, (heatUniformRef.current.value - 0.25) * 0.38);
        mat.opacity = steamOpacity;
        currentSteam.visible = steamOpacity > 0.02;
        if (currentSteam.visible) {
          const posAttr = currentSteam.geometry.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < posAttr.count; i++) {
            let py = posAttr.getY(i) + dt * 0.45;
            if (py > 2.85) py = 1.65;
            posAttr.setY(i, py);
          }
          posAttr.needsUpdate = true;
          if (!isSoftwareGl) keepAnimating = true;
        }
      }

      if (camTargetRef.current) {
        const goal = camTargetRef.current;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, goal.pos.x, 7, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, goal.pos.y, 7, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, goal.pos.z, 7, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, goal.target.x, 7, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, goal.target.y, 7, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, goal.target.z, 7, dt);
        if (camera.position.distanceTo(goal.pos) < 0.03) {
          camTargetRef.current = null;
        } else {
          keepAnimating = true;
        }
      }

      if (controls.enableDamping) {
        controls.update();
      }
      if (shaderNeedsCompile) {
        shaderNeedsCompile = false;
      }

      renderer.render(scene, camera);

      if (keepAnimating) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const requestRender = () => {
      if (disposed || rafId !== 0) return;
      rafId = requestAnimationFrame(renderFrame);
    };
    requestRenderRef.current = requestRender;

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      camTargetRef.current = null;
    });

    // Camera preset helper exposed through ref
    const moveCamera = (preset: CameraPreset) => {
      modelRoot.rotation.y = 0;
      if (preset === 'front') {
        camTargetRef.current = {
          pos: new THREE.Vector3(0, currentLookY + 0.12, currentDist),
          target: new THREE.Vector3(0, currentLookY, 0),
        };
      } else if (preset === 'back') {
        camTargetRef.current = {
          pos: new THREE.Vector3(0, currentLookY + 0.12, -currentDist),
          target: new THREE.Vector3(0, currentLookY, 0),
        };
      } else if (preset === 'side') {
        camTargetRef.current = {
          pos: new THREE.Vector3(currentDist, currentLookY + 0.25, 0.2),
          target: new THREE.Vector3(0, currentLookY, 0),
        };
      } else {
        camTargetRef.current = {
          pos: new THREE.Vector3(currentDist * 0.34, currentLookY + 0.72, currentDist * 0.94),
          target: new THREE.Vector3(0, currentLookY, 0),
        };
      }
      requestRender();
    };
    (mount as unknown as { __moveCam?: (p: CameraPreset) => void }).__moveCam = moveCamera;

    applyLights(lightPreset, isDark);
    rebuildModel(doc);

    let resizeRafId = 0;
    let lastW = width;
    let lastH = height;
    const ro = new ResizeObserver((entries) => {
      if (disposed || !mount || !renderer) return;
      const rect = entries[0]?.contentRect;
      const w = Math.max(200, Math.round(rect ? rect.width : mount.clientWidth));
      const h = Math.max(200, Math.round(rect ? rect.height : mount.clientHeight));
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        if (disposed || !renderer) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      });
    });
    ro.observe(mount);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      ro.disconnect();
      controls.dispose();
      if (currentModelGroup) disposeGroup(currentModelGroup);
      designTex.dispose();
      fabricBump.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      renderer?.dispose();
    };
  }, []);

  // Re-apply lighting when preset or theme changes
  useEffect(() => {
    applyLightsRef.current(lightPreset, isDark);
  }, [lightPreset, isDark]);

  // Rebuild model when product, base color, print area, or effect changes
  useEffect(() => {
    rebuildModelRef.current(doc);
  }, [doc.productId, doc.baseColor, doc.activeAreaId, doc.effectId]);

  // Sync live 2D design canvas into CanvasTexture on every layer edit
  useEffect(() => {
    const offscreen = offscreenCanvasRef.current;
    const tex = textureRef.current;
    if (!offscreen || !tex) return;
    renderDesignToCanvas(
      offscreen,
      doc,
      {
        showGuides: false,
        showSafeZone: false,
        showBleed: false,
        simulateFabric: false,
        cmykPreview: false,
      },
      () => {
        tex.needsUpdate = true;
        requestRenderRef.current();
      }
    );
    tex.needsUpdate = true;
    requestRenderRef.current();
  }, [doc, renderVersion]);

  const handleCamPreset = (preset: CameraPreset) => {
    setCamPreset(preset);
    const fn = (mountRef.current as unknown as { __moveCam?: (p: CameraPreset) => void } | null)?.__moveCam;
    if (fn) fn(preset);
  };

  if (webglError) {
    return (
      <div className="h-full min-h-[380px] rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center p-6 text-center">
        <div>
          <p className="text-sm font-bold text-light-on-surface dark:text-dark-on-surface mb-1">
            3D Önizleme Kullanılamıyor
          </p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {webglError}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-[380px] lg:min-h-[500px] rounded-xl overflow-hidden bg-[#f1f2f4] dark:bg-[#111114] border border-zinc-200/80 dark:border-zinc-800/90">
      {/* Isolated WebGL mount (no backdrop-blur anywhere over this canvas) */}
      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Top minimal caption */}
      <div className="pointer-events-none absolute top-3 left-3">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/95 dark:bg-[#18181b] border border-zinc-200 dark:border-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
          <span>3D görünüm</span>
          <span aria-hidden="true" className="text-zinc-400">·</span>
          <span>{spec.shortLabel}</span>
        </span>
      </div>

      {/* Collapsible Bottom Control Dock (solid surface, zero backdrop-blur) */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-col items-center gap-1 pointer-events-none">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-zinc-700 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:border-primary hover:text-primary transition-colors shadow-sm cursor-pointer"
        >
          <span>Kontroller</span>
          {dockOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
        </button>

        {dockOpen && (
          <div className="pointer-events-auto w-full max-w-[640px] rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-zinc-800 p-2.5 flex flex-col gap-2 shadow-lg">
            {/* Magic Mug Heat Control */}
            {isMagicHeat && (
              <div className="flex flex-wrap items-center gap-2.5 pb-2 border-b border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onPourHotWater}
                  className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-orange-600 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Flame className="w-3.5 h-3.5" />
                  {heatLevel > 0.7 ? 'Soğut' : 'Sıcak su dök'}
                </button>
                <div className="flex-1 min-w-[140px] flex items-center gap-2">
                  <span className="text-[11px] font-mono tabular-nums text-zinc-500">20°C</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={heatLevel}
                    onChange={(e) => onHeatChange(parseFloat(e.target.value))}
                    aria-label="Sihirli kupa sıcaklık seviyesi"
                    className="flex-1 accent-[#F97316]"
                  />
                  <span className="text-[11px] font-mono font-semibold tabular-nums text-primary w-9 text-right">
                    {Math.round(20 + heatLevel * 72)}°C
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Camera views */}
              <div className="flex items-center gap-1">
                <Camera className="w-3.5 h-3.5 text-zinc-400 mr-1 shrink-0" />
                <div className="inline-flex p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 gap-0.5">
                  {(
                    [
                      ['hero', '360°'],
                      ['front', 'Ön'],
                      ['side', 'Yan'],
                      ['back', 'Arka'],
                    ] as Array<[CameraPreset, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleCamPreset(id)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        camPreset === id
                          ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setAutoSpin((v) => !v)}
                  title="Otomatik döndür"
                  className={`ml-1 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    autoSpin
                      ? 'bg-primary text-white'
                      : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <RotateCw className="w-3 h-3" />
                  Tur
                </button>
              </div>

              {/* Studio Lighting Presets */}
              <div className="flex items-center gap-1">
                <Sun className="w-3.5 h-3.5 text-zinc-400 mr-1 shrink-0" />
                <div className="inline-flex p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 gap-0.5">
                  {(
                    [
                      ['studio', 'Stüdyo'],
                      ['warm', 'Sıcak'],
                      ['cool', 'Soğuk'],
                      ['dramatic', 'Dramatik'],
                    ] as Array<[LightPreset, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setLightPreset(id)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        lightPreset === id
                          ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
