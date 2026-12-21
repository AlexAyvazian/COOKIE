// Adaptation of Goodhandover's MIT shader-mesh-gradient.
// Five distributed, rotating color points with bounded noise warp and sRGB output.
vec2 colorPoint(float index, float t) {
  float angle = index * 1.2566370614 + t * 0.13;
  float radius = 0.36 + 0.018 * sin(t * 0.39 + index * 1.7);
  return vec2(0.5) + radius * vec2(cos(angle), sin(angle));
}
float pointWeight(vec2 p, vec2 center) {
  vec2 delta = (p - center) * vec2(clamp(uAspect, 0.8, 1.4), 1.0);
  return 1.0 / pow(length(delta) + 0.055, 5.2);
}
vec3 encodeSRGB(vec3 linearRGB) {
  vec3 c = clamp(linearRGB, 0.0, 1.0);
  return mix(12.92*c, 1.055*pow(c,vec3(1.0/2.4))-0.055, step(vec3(0.0031308),c));
}
void main() {
  vec2 uv = vUv;
  float t = uTime;
  // Radial twist preserves the color fields as it winds their boundaries.
  // At the edge of the viewport the twist fades back to the original coordinates.
  vec2 q = uv - vec2(0.5);
  float radius = length(q);
  float envelope = 1.0 - smoothstep(0.06, 0.56, radius);
  float twist = uSwirl * (1.0 + 0.2 * sin(t*0.24)) * envelope;
  float co = cos(twist), si = sin(twist);
  vec2 p = vec2(co*q.x - si*q.y, si*q.x + co*q.y) + vec2(0.5);
  // Add fluid turbulence to soften the spiral and keep it from looking geometric.
  vec2 w = vec2(fbm(uv*2.3+t*0.1), fbm(uv*2.3-t*0.1+3.1)) - 0.5;
  vec2 edge = sin(uv * 3.14159265);
  p += w * uSwirl * 0.35 * edge;
  float wa=pointWeight(p,colorPoint(0.0,t));
  float wb=pointWeight(p,colorPoint(1.0,t));
  float wc=pointWeight(p,colorPoint(2.0,t));
  float wd=pointWeight(p,colorPoint(3.0,t));
  float we=pointWeight(p,colorPoint(4.0,t));
  vec3 col=(uC1*wa+uC2*wb+uC3*wc+uC4*wd+uC5*we)/(wa+wb+wc+wd+we);
  col+=(hash(uv*uRes+fract(t))-.5)*uGrain;
  // Three.Color stores the supplied hex colors in linear RGB. Encode exactly once
  // because the original custom ShaderMaterial writes directly to gl_FragColor.
  gl_FragColor=vec4(encodeSRGB(col),1.0);
}
