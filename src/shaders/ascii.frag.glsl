precision highp float;

uniform sampler2D uScene;   // one texel per character cell
uniform sampler2D uGlyphs;  // single-row glyph strip, sparse -> dense
uniform vec2 uGrid;         // columns, rows
uniform float uGlyphCount;
uniform float uExposure;   // 0 = darkness, 1 = full; drives the Scene 01 emergence
uniform float uWarp;       // 0..1 radial stretch for the zoom and tunnel
uniform float uAspect;     // width / height
varying vec2 vUv;

void main() {
  // Radial warp: pull samples toward the centre so characters stretch outward. Monotone while uWarp <= 1.
  vec2 d = vUv - 0.5;
  float rad = length(vec2(d.x * uAspect, d.y));
  vec2 uv = 0.5 + d * (1.0 - uWarp * 0.5 * rad);
  vec2 cell = floor(uv * uGrid);
  vec2 inCell = fract(uv * uGrid);
  vec3 scene = texture2D(uScene, (cell + 0.5) / uGrid).rgb;

  // Perceptual luminance; the scene texture is linear so lift it before quantising.
  float lum = dot(scene, vec3(0.2126, 0.7152, 0.0722)) * uExposure;
  lum = pow(clamp(lum, 0.0, 1.0), 1.0 / 2.2);

  float index = floor(lum * (uGlyphCount - 1.0) + 0.5);
  float mask = texture2D(uGlyphs, vec2((index + inCell.x) / uGlyphCount, inCell.y)).a;

  // Restrained colour: grey with the scene's own hue, and highlights drifting to icy blue.
  vec3 hue = scene / max(dot(scene, vec3(0.2126, 0.7152, 0.0722)), 1e-3);
  vec3 tint = mix(vec3(lum), hue * lum, 0.7);
  tint = mix(tint, vec3(0.72, 0.86, 1.0) * lum, 0.6 * smoothstep(0.55, 1.0, lum));
  gl_FragColor = vec4(tint * mask, 1.0);
  #include <colorspace_fragment>
}
