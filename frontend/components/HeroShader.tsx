import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragmentShader = `
precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

varying vec2 vUv;

#define PI 3.14159265359
#define TAU 6.28318530718

float hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p.x * 13.0 + p.y * 47.0) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  vec2 shift = vec2(100.0);
  mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.0 + shift;
    a *= 0.5;
  }
  return v;
}

vec3 sriLankaFlag(vec2 uv, float t, float aspect) {
  vec2 p = uv;
  p.x *= aspect;
  float r = length(p);
  float a = atan(p.y, p.x);
  float rotAngle = t * 0.08;
  float a2 = a + rotAngle;

  vec3 amber = vec3(1.0, 0.65, 0.2);
  vec3 deepRed = vec3(0.85, 0.15, 0.15);
  vec3 saffron = vec3(1.0, 0.8, 0.3);
  vec3 darkOrange = vec3(0.8, 0.35, 0.1);
  vec3 warmGold = vec3(0.9, 0.65, 0.15);

  float wave1 = sin(p.x * 4.0 + t * 0.15) * 0.08;
  float wave2 = sin(p.x * 7.0 - t * 0.25) * 0.04;
  float bandY = p.y + wave1 + wave2;
  float bandMix = smoothstep(-0.25, 0.25, bandY);
  vec3 bandColor = mix(deepRed, amber, bandMix);

  float streak = smoothstep(0.35, 0.38, abs(bandY - sin(p.x * 3.0 + t * 0.1) * 0.05));
  bandColor = mix(bandColor, bandColor * 0.7, streak);

  float emblemRadius = 0.28 + 0.015 * sin(t * 0.4);
  float emblemDist = r - emblemRadius;

  float disc = 1.0 - smoothstep(0.0, 0.012, emblemDist + 0.01);
  float discGlow = (1.0 - smoothstep(0.0, 0.08, emblemDist)) * 0.4;

  vec3 emblemColor = saffron;

  float emblemLine1 = 1.0 - smoothstep(0.0, 0.006, abs(emblemDist));
  float emblemLine2 = 1.0 - smoothstep(0.0, 0.01, abs(emblemDist - 0.015));
  float emblemLine = max(emblemLine1 * 0.9, emblemLine2 * 0.5);
  emblemColor = mix(emblemColor, darkOrange, emblemLine);

  float maneAngle = a2;
  float maneRays = 16.0;
  float manePattern = abs(sin(maneAngle * maneRays * 0.5));
  float maneShape = smoothstep(emblemRadius - 0.04, emblemRadius - 0.01, r) * smoothstep(emblemRadius + 0.01, emblemRadius - 0.01, r);
  float bladeAngle = maneAngle * maneRays * 0.5;
  float blade = abs(sin(bladeAngle));
  float bladeTip = smoothstep(0.7, 1.0, blade) * maneShape;
  emblemColor = mix(emblemColor, warmGold, bladeTip * 0.7);
  emblemColor = mix(emblemColor, darkOrange, manePattern * maneShape * 0.25);

  float innerRays = 8.0;
  float innerRay = pow(abs(sin(a2 * innerRays)), 4.0);
  innerRay *= smoothstep(emblemRadius - 0.12, emblemRadius - 0.06, r) * smoothstep(emblemRadius - 0.04, emblemRadius - 0.08, r);
  emblemColor = mix(emblemColor, warmGold * 0.8, innerRay * 0.3);

  float discAlpha = max(disc, discGlow);
  vec3 flag = mix(bandColor, emblemColor, discAlpha);

  float edgeGlow = smoothstep(emblemRadius - 0.02, emblemRadius + 0.01, r);
  edgeGlow *= smoothstep(emblemRadius + 0.06, emblemRadius + 0.01, r);
  flag += saffron * 0.3 * edgeGlow;

  float innerRing = 1.0 - smoothstep(0.0, 0.005, abs(r - (emblemRadius - 0.03)));
  flag = mix(flag, darkOrange * 0.8, innerRing * disc * 0.3);

  return flag;
}

vec4 digicardRipple(vec2 uv, float t) {
  vec3 orange = vec3(1.0, 0.42, 0.21);
  vec2 p = uv * 2.5;
  float n1 = fbm(p * 0.8 + vec2(t * 0.05, t * 0.03));
  float n2 = fbm(p * 1.2 - vec2(t * 0.04, t * 0.06));
  float organicDistortion = sin(n1 * TAU + t * 0.15) * cos(n2 * TAU + t * 0.1);
  float baseR = length(uv);
  float ripple = sin(baseR * 18.0 - t * 1.8 + organicDistortion * 2.5);
  ripple *= exp(-baseR * baseR * 3.5);

  vec3 innerColor = mix(vec3(1.0, 0.85, 0.4), vec3(1.0, 0.55, 0.2), smoothstep(0.0, 0.3, baseR));
  vec3 midColor = mix(vec3(1.0, 0.55, 0.2), orange, smoothstep(0.1, 0.5, baseR));
  vec3 outerColor = mix(orange, vec3(0.8, 0.15, 0.1), smoothstep(0.2, 0.7, baseR));

  vec3 rippleColor = mix(innerColor, midColor, smoothstep(0.0, 0.25, baseR));
  rippleColor = mix(rippleColor, outerColor, smoothstep(0.15, 0.5, baseR));

  float rippleIntensity = 0.5 + 0.5 * ripple;
  vec3 finalColor = rippleColor * rippleIntensity;
  finalColor += vec3(1.0, 0.9, 0.5) * pow(max(ripple, 0.0), 3.0) * 0.7;
  finalColor += vec3(0.6, 0.1, 0.05) * pow(abs(ripple), 2.0) * 0.3;

  float fade = exp(-baseR * baseR * 4.0);
  return vec4(finalColor, fade);
}

void main() {
  vec2 fragCoord = gl_FragCoord.xy;
  vec2 uv = vUv;
  float t = u_time;

  vec2 p = (fragCoord - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
  float aspect = u_resolution.x / u_resolution.y;

  vec3 flagColor = sriLankaFlag(uv, t, aspect);

  float paperGrain = noise(fragCoord * 0.5) * 0.04;

  float waveBand1 = smoothstep(0.35, 0.5, sin(p.y * 7.0 + p.x * 3.0 + t * 0.4) * 0.5 + 0.5);
  float waveBand2 = smoothstep(0.35, 0.5, sin(p.y * 11.0 - p.x * 5.0 + t * 0.6 + 1.5) * 0.5 + 0.5);
  float waveBand3 = smoothstep(0.35, 0.5, sin(p.y * 5.0 + p.x * 9.0 + t * 0.3 + 3.0) * 0.5 + 0.5);

  flagColor += vec3(0.05, 0.02, 0.0) * waveBand1;
  flagColor += vec3(0.03, 0.01, 0.0) * waveBand2;
  flagColor += vec3(0.04, 0.015, 0.0) * waveBand3;

  vec2 mouseOffset = (u_mouse - 0.5) * 0.15;
  float mouseInfluence = smoothstep(0.8, 0.15, length(p - (u_mouse - 0.5) * vec2(aspect, 1.0)));

  vec4 ripple = digicardRipple(p - mouseOffset, t);
  flagColor = mix(flagColor, ripple.rgb, ripple.a * mouseInfluence);

  flagColor -= paperGrain;
  flagColor *= (0.65 + 0.35 * (1.0 - smoothstep(0.5, 1.5, length(p))));

  gl_FragColor = vec4(flagColor, 1.0);
}
`;

function ShaderPlane() {
  const meshRef = useRef<THREE.Mesh>(null);
  const mouseRef = useRef(new THREE.Vector2(0.5, 0.5));
  const { size } = useThree();

  const uniforms = useMemo(
    () => ({
      u_time: { value: 0 },
      u_resolution: { value: new THREE.Vector2(size.width, size.height) },
      u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
    }),
    []
  );

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.u_time.value = state.clock.elapsedTime;
      material.uniforms.u_resolution.value.set(size.width, size.height);

      // Smooth mouse lerp
      const targetX = mouseRef.current.x;
      const targetY = mouseRef.current.y;
      material.uniforms.u_mouse.value.x += (targetX - material.uniforms.u_mouse.value.x) * 0.05;
      material.uniforms.u_mouse.value.y += (targetY - material.uniforms.u_mouse.value.y) * 0.05;
    }
  });

  // Handle mouse movement
  const handlePointerMove = (e: THREE.Event) => {
    const native = (e as any).nativeEvent;
    if (native) {
      mouseRef.current.x = native.clientX / size.width;
      mouseRef.current.y = 1.0 - native.clientY / size.height;
    }
  };

  return (
    <mesh ref={meshRef} onPointerMove={handlePointerMove}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}

export default function HeroShader() {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas
        camera={{ position: [0, 0, 1] }}
        style={{ width: '100%', height: '100%' }}
        gl={{ antialias: true, alpha: false }}
      >
        <ShaderPlane />
      </Canvas>
    </div>
  );
}
