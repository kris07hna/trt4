// Custom GLSL Shaders for Hologram & Energy Shield Effects (threejs-shaders skill)

export const hologramShader = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: [0.0, 0.95, 1.0] }, // Cyan blue
  },
  vertexShader: `
    uniform float uTime;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      
      // Subdued organic vertex distortion
      vec3 pos = position;
      float wave = sin(pos.y * 3.0 + uTime * 2.0) * 0.06;
      pos += normal * wave;
      
      vPosition = pos;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      // Fresnel edge glow calculation
      vec3 viewDir = normalize(-vPosition);
      float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 2.5);
      
      // Animated scanlines
      float scanline = sin(vPosition.y * 40.0 - uTime * 4.0) * 0.5 + 0.5;
      scanline = pow(scanline, 1.5);
      
      // Combine glow and scanlines
      vec3 finalColor = mix(uColor, vec3(1.0), fresnel * 0.6);
      float alpha = clamp(fresnel * 0.8 + scanline * 0.35, 0.1, 0.95);
      
      gl_FragColor = vec4(finalColor, alpha);
    }
  `
};

export const energyGridShader = {
  uniforms: {
    uTime: { value: 0 },
  },
  vertexShader: `
    uniform float uTime;
    varying vec2 vUv;
    varying float vElevation;

    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Ripple elevation across grid
      float distance = length(pos.xz);
      float elevation = sin(distance * 3.0 - uTime * 3.0) * 0.15;
      pos.y += elevation;
      vElevation = elevation;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    varying vec2 vUv;
    varying float vElevation;

    void main() {
      // Glowing grid pattern
      vec2 grid = abs(fract(vUv * 25.0 - 0.5) - 0.5) / fwidth(vUv * 25.0);
      float line = min(grid.x, grid.y);
      float gridAlpha = 1.0 - min(line, 1.0);

      // Color tint based on wave elevation
      vec3 baseColor = vec3(0.0, 0.4, 1.0);
      vec3 crestColor = vec3(0.0, 1.0, 0.8);
      vec3 color = mix(baseColor, crestColor, vElevation * 3.0 + 0.5);

      gl_FragColor = vec4(color, gridAlpha * 0.7);
    }
  `
};
