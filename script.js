const canvas = document.getElementById('webgl');
const gl = canvas.getContext('webgl');

if (gl) {
  const vertex = `
    attribute vec2 p;
    void main() {
      gl_Position = vec4(p, 0.0, 1.0);
    }
  `;

  const fragment = `
    precision highp float;
    uniform vec2 r;
    uniform float t;

    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      float a = hash(i), b = hash(i + vec2(1.,0.));
      float c = hash(i + vec2(0.,1.)), d = hash(i + vec2(1.,1.));
      vec2 u = f*f*(3.-2.*f);
      return mix(a,b,u.x) + (c-a)*u.y*(1.-u.x) + (d-b)*u.x*u.y;
    }

    void main(){
      vec2 uv = (gl_FragCoord.xy * 2.0 - r.xy) / min(r.x, r.y);
      float n = noise(uv * 2.4 + t * 0.08);
      float wave = sin(uv.x * 7.0 + t * 0.9) * 0.12 + sin(uv.y * 6.0 - t * 0.7) * 0.11;
      float glow = 0.15 / (length(uv + vec2(wave, n * .14)) + 0.25);

      vec3 c1 = vec3(0.02, 0.07, 0.16);
      vec3 c2 = vec3(0.11, 0.33, 0.62);
      vec3 c3 = vec3(0.35, 0.88, 1.0);

      vec3 col = mix(c1, c2, n + wave);
      col += c3 * glow * 0.6;
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const compile = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'r');
  const uTime = gl.getUniformLocation(program, 't');

  const resize = () => {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const render = (time) => {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, time * 0.001);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);
  };

  resize();
  addEventListener('resize', resize);
  requestAnimationFrame(render);
}
