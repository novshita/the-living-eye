precision highp float;

uniform sampler2D uScene;   // one texel per character cell
uniform sampler2D uGlyphs;  // single-row glyph strip, sparse -> dense
uniform vec2 uGrid;         // columns, rows
uniform float uGlyphCount;
varying vec2 vUv;

void main() {
  vec2 cell = floor(vUv * uGrid);
  vec2 inCell = fract(vUv * uGrid);
  vec3 scene = texture2D(uScene, (cell + 0.5) / uGrid).rgb;

  // Perceptual luminance; the scene texture is linear so lift it before quantising.
  float lum = dot(scene, vec3(0.2126, 0.7152, 0.0722));
  lum = pow(clamp(lum, 0.0, 1.0), 1.0 / 2.2);

  float index = floor(lum * (uGlyphCount - 1.0) + 0.5);
  float mask = texture2D(uGlyphs, vec2((index + inCell.x) / uGlyphCount, inCell.y)).a;

  // Keep colour restrained: mostly grey, with the scene's own hue bleeding in a little.
  vec3 grey = vec3(lum);
  vec3 tint = mix(grey, scene / max(lum, 1e-3) * lum, 0.5);
  gl_FragColor = vec4(tint * mask, 1.0);
  #include <colorspace_fragment>
}
