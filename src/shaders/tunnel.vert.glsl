attribute float aZ0;    // start depth along the tunnel, 0..uLength
attribute float aTail;  // 0 = head of the streak, 1 = tail
uniform float uDist;    // distance travelled; drives motion and twist
uniform float uLength;
uniform float uStreak;  // streak length in world units
uniform float uTwist;
varying vec3 vColor;
varying float vFade;

void main() {
  float z = mod(aZ0 + uDist, uLength);           // 0 = far end, uLength = at the camera
  float ang = uTwist * uDist * 0.06;
  float c = cos(ang), s = sin(ang);
  vec2 xy = vec2(c * position.x - s * position.y, s * position.x + c * position.y);
  float depth = z - uLength - aTail * uStreak;   // camera looks down -z from just past 0
  vColor = color;
  vFade = smoothstep(0.0, 0.25, z / uLength) * (1.0 - 0.6 * aTail);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(xy, depth, 1.0);
}
