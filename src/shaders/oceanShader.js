// Ocean shader — realistic multi-layer Gerstner waves
export const oceanVert = `
  uniform float uTime;
  uniform float uWaveAmp;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vFresnel;

  // Gerstner wave function
  vec3 gerstner(vec2 pos, vec2 dir, float amp, float freq, float phase, float steep) {
    float k = freq;
    float x = dot(dir, pos) * k + uTime * phase;
    float sinx = sin(x);
    float cosx = cos(x);
    float qa = steep / k;
    return vec3(
      dir.x * qa * cosx,
      amp * sinx,
      dir.y * qa * cosx
    );
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Layer multiple Gerstner waves for realism
    vec3 w1 = gerstner(pos.xz, normalize(vec2(1.0, 0.2)), uWaveAmp * 1.0, 0.12, 2.1, 0.5);
    vec3 w2 = gerstner(pos.xz, normalize(vec2(0.3, 1.0)), uWaveAmp * 0.6, 0.22, 1.7, 0.4);
    vec3 w3 = gerstner(pos.xz, normalize(vec2(-0.6, 0.8)), uWaveAmp * 0.4, 0.35, 3.1, 0.3);
    vec3 w4 = gerstner(pos.xz, normalize(vec2(0.8, -0.3)), uWaveAmp * 0.3, 0.55, 2.5, 0.2);
    vec3 w5 = gerstner(pos.xz, normalize(vec2(-0.2, -0.9)), uWaveAmp * 0.15, 0.9, 4.0, 0.15);

    pos += w1 + w2 + w3 + w4 + w5;

    // Normal estimation from displacement gradient
    vec3 tang = vec3(1.0, w1.x * 0.5 + w2.x * 0.3, 0.0);
    vec3 bitan = vec3(0.0, w1.z * 0.5 + w2.z * 0.3, 1.0);
    vNormal = normalize(cross(tang, bitan));

    vec4 worldPos4 = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos4.xyz;

    // View direction for fresnel
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vFresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 3.5);

    gl_Position = projectionMatrix * viewMatrix * worldPos4;
  }
`;

export const oceanFrag = `
  uniform float uTime;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vFresnel;

  float rand(vec2 co) {
    return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 N = normalize(vNormal);

    // Specular highlight (Blinn-Phong)
    vec3 H = normalize(uSunDir + viewDir);
    float spec = pow(max(dot(H, N), 0.0), 120.0);
    float spec2 = pow(max(dot(H, N), 0.0), 30.0) * 0.15;

    // Depth-based color
    float depth = smoothstep(-6.0, 0.0, vWorldPos.y);
    vec3 waterColor = mix(uDeepColor, uShallowColor, depth * 0.6 + vFresnel * 0.4);

    // Foam on crests (simple)
    float foam = smoothstep(0.3, 0.6, vWorldPos.y + 0.5);
    waterColor = mix(waterColor, vec3(0.85, 0.92, 0.96), foam * 0.3);

    // Sun specular
    waterColor += uSunColor * (spec * 2.0 + spec2);

    // Subtle sparkle/glitter
    float sparkle = rand(vUv * 80.0 + uTime * 0.2) * rand(vUv * 40.0 - uTime * 0.1);
    sparkle = smoothstep(0.97, 1.0, sparkle) * 0.6;
    waterColor += vec3(0.8, 0.9, 1.0) * sparkle;

    gl_FragColor = vec4(waterColor, 0.92);
  }
`;

// Atmospheric sky gradient
export const skyVert = `
  varying vec3 vWorldPos;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const skyFrag = `
  varying vec3 vWorldPos;
  uniform vec3 uHorizonColor;
  uniform vec3 uZenithColor;
  uniform vec3 uSunDir;

  void main() {
    vec3 dir = normalize(vWorldPos);
    float t = max(dir.y, 0.0);
    t = pow(t, 0.5);

    vec3 sky = mix(uHorizonColor, uZenithColor, t);

    // Sun disc
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sun = smoothstep(0.9975, 0.9985, sunDot);
    float halo = pow(sunDot, 16.0) * 0.3;

    sky += vec3(1.0, 0.95, 0.8) * (sun + halo);

    gl_FragColor = vec4(sky, 1.0);
  }
`;
