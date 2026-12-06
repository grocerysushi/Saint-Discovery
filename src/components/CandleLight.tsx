"use client";

import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

/**
 * Dust motes drifting through candlelight, drawn over the hero artwork.
 *
 * Every particle's motion is computed in the vertex shader from a single time
 * uniform, so the CPU does nothing per frame but advance one number. That is
 * what keeps a decorative layer cheap enough to sit on a page whose first
 * paint is a photograph and a headline.
 */
const VERTEX = [
  "uniform float uTime;",
  "uniform float uPixelRatio;",
  "uniform float uHeight;",
  "",
  "attribute float aSeed;",
  "attribute float aSize;",
  "",
  "varying float vAlpha;",
  "varying float vWarm;",
  "",
  "void main() {",
  "  vec3 p = position;",
  "",
  "  // A slow rise, wrapped so a mote leaving the top re-enters at the bottom.",
  "  float speed = 0.010 + 0.020 * fract(aSeed * 7.13);",
  "  p.y = mod(p.y + uTime * speed + uHeight * 0.5, uHeight) - uHeight * 0.5;",
  "",
  "  // Drift sideways, as air in a still room does.",
  "  p.x += sin(uTime * (0.13 + 0.22 * fract(aSeed * 3.7)) + aSeed * 40.0) * 0.07;",
  "  p.z += cos(uTime * (0.10 + 0.18 * fract(aSeed * 5.3)) + aSeed * 23.0) * 0.05;",
  "",
  "  vec4 mv = modelViewMatrix * vec4(p, 1.0);",
  "  gl_Position = projectionMatrix * mv;",
  "",
  "  // Fade at both ends of the wrap, so no mote ever pops in or out.",
  "  float edge = smoothstep(0.0, 0.22, 1.0 - abs(p.y) / (uHeight * 0.5));",
  "",
  "  // Thin out toward the foot of the frame, where the headline and the button",
  "  // sit, so the type is never read through a speckle.",
  "  float screenY = gl_Position.y / max(gl_Position.w, 0.0001);",
  "  float copyGuard = smoothstep(-0.82, -0.20, screenY);",
  "",
  "  // Motes catch the light unevenly.",
  "  float twinkle = 0.62 + 0.38 * sin(uTime * (0.5 + fract(aSeed * 13.1)) + aSeed * 60.0);",
  "",
  "  vAlpha = edge * copyGuard * twinkle * (0.45 + 0.55 * fract(aSeed * 11.7));",
  "  vWarm = fract(aSeed * 17.3);",
  "",
  "  gl_PointSize = aSize * uPixelRatio * (8.5 / max(-mv.z, 0.1));",
  "}",
].join("\n");

const FRAGMENT = [
  "uniform float uOpacity;",
  "",
  "varying float vAlpha;",
  "varying float vWarm;",
  "",
  "void main() {",
  "  vec2 c = gl_PointCoord - vec2(0.5);",
  "  float d = length(c);",
  "  if (d > 0.5) discard;",
  "",
  "  float falloff = 1.0 - d * 2.0;",
  "  falloff *= falloff;",
  "",
  "  // The same gold and rubric the palette is built from.",
  "  vec3 gold = vec3(0.851, 0.682, 0.333);",
  "  vec3 rubric = vec3(0.816, 0.392, 0.298);",
  "  vec3 colour = mix(gold, rubric, vWarm * 0.4);",
  "",
  "  gl_FragColor = vec4(colour, falloff * vAlpha * uOpacity);",
  "}",
].join("\n");

const VOLUME_HEIGHT = 7;

export function CandleLight({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Motion is the whole point of this layer, so a visitor who has asked for
    // less of it gets none of it.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Probe on a throwaway canvas first. three.js logs its own console error when
    // a context cannot be created, and a visitor without WebGL should be handed
    // the hero exactly as it was, with nothing new in the console.
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) return;
    probe.getExtension("WEBGL_lose_context")?.loseContext();

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch {
      // No WebGL: the hero is already complete without this layer.
      return;
    }
    renderer.setClearColor(0x000000, 0);

    const host = canvas.parentElement ?? canvas;
    const measure = () => ({
      width: Math.max(1, host.clientWidth),
      height: Math.max(1, host.clientHeight),
    });

    let { width, height } = measure();
    const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(width, height, false);

    const scene = new Scene();
    const camera = new PerspectiveCamera(50, width / height, 0.1, 30);
    camera.position.set(0, 0, 6);

    // Fewer motes on a narrow screen, where each one covers more of it.
    const count = width < 700 ? 240 : 460;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * VOLUME_HEIGHT;
      positions[i * 3 + 2] = -4 + Math.random() * 6;
      seeds[i] = Math.random();
      // Most motes are specks; a few are large and soft, the way out-of-focus dust is.
      sizes[i] = 1.0 + Math.pow(Math.random(), 2.4) * 4.2;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new BufferAttribute(seeds, 1));
    geometry.setAttribute("aSize", new BufferAttribute(sizes, 1));

    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uHeight: { value: VOLUME_HEIGHT },
        uOpacity: { value: 0.9 },
      },
    });

    const points = new Points(geometry, material);
    // The shader moves every point, so the bounds computed here no longer hold.
    points.frustumCulled = false;
    scene.add(points);

    const start = performance.now();
    let frame = 0;
    let running = false;

    const draw = (now: number) => {
      material.uniforms.uTime.value = (now - start) / 1000;
      renderer.render(scene, camera);
    };

    const loop = (now: number) => {
      draw(now);
      frame = window.requestAnimationFrame(loop);
    };

    const play = () => {
      if (running) return;
      running = true;
      frame = window.requestAnimationFrame(loop);
    };

    const pause = () => {
      if (!running) return;
      running = false;
      window.cancelAnimationFrame(frame);
    };

    draw(performance.now());
    canvas.style.opacity = "1";
    play();

    // Nothing to animate while the hero is scrolled away or the tab is hidden.
    const inView = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) play();
        else pause();
      },
      { threshold: 0.01 },
    );
    inView.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) pause();
      else play();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const resized = new ResizeObserver(() => {
      const next = measure();
      if (next.width === width && next.height === height) return;
      width = next.width;
      height = next.height;
      renderer.setPixelRatio(pixelRatio());
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
      if (!running) draw(performance.now());
    });
    resized.observe(host);

    return () => {
      pause();
      inView.disconnect();
      resized.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      role="presentation"
      className={"h-full w-full opacity-0 transition-opacity duration-1000 " + className}
    />
  );
}
