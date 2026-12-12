(() => {
  "use strict";

  const VERTEX_SHADER = `#version 300 es
    precision highp float;
    layout(location = 0) in vec2 aPosition;
    out vec2 vUv;

    void main() {
      vUv = aPosition * 0.5 + 0.5;
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;

  const PASS_SHADER = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 outColor;
    uniform sampler2D uTexture;
    uniform float uValue;

    void main() {
      outColor = texture(uTexture, vUv) * uValue;
    }
  `;

  const SPLAT_SHADER = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 outColor;
    uniform sampler2D uTarget;
    uniform float uAspect;
    uniform vec2 uPoint;
    uniform vec3 uColor;
    uniform float uRadius;
    uniform vec2 uDirection;
    uniform float uStretch;
    uniform float uSeed;

    void main() {
      vec2 offset = vUv - uPoint;
      offset.x *= uAspect;
      vec2 direction = normalize(vec2(uDirection.x * uAspect, uDirection.y) + vec2(0.00001));
      vec2 normal = vec2(-direction.y, direction.x);
      vec2 shapedOffset = vec2(
        dot(offset, direction) / max(uStretch, 1.0),
        dot(offset, normal)
      );
      float angle = atan(shapedOffset.y, shapedOffset.x);
      float edgeVariation =
        1.0 +
        sin(angle * 5.0 + uSeed) * 0.12 +
        sin(angle * 9.0 - uSeed * 1.7) * 0.06;
      vec3 base = texture(uTarget, vUv).xyz;
      vec3 splat = exp(-dot(shapedOffset, shapedOffset) / (uRadius * edgeVariation)) * uColor;
      outColor = vec4(base + splat, 1.0);
    }
  `;

  const ADVECTION_SHADER = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 outColor;
    uniform sampler2D uVelocity;
    uniform sampler2D uSource;
    uniform float uDt;
    uniform float uDissipation;

    void main() {
      vec2 velocity = texture(uVelocity, vUv).xy;
      vec2 coordinate = clamp(vUv - uDt * velocity, 0.0, 1.0);
      outColor = texture(uSource, coordinate) * uDissipation;
    }
  `;

  const CURL_SHADER = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 outColor;
    uniform sampler2D uVelocity;
    uniform vec2 uTexelSize;

    void main() {
      float left = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
      float right = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
      float top = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
      float bottom = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
      outColor = vec4(0.5 * (right - left - top + bottom), 0.0, 0.0, 1.0);
    }
  `;

  const VORTICITY_SHADER = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 outColor;
    uniform sampler2D uVelocity;
    uniform sampler2D uCurl;
    uniform vec2 uTexelSize;
    uniform float uDt;
    uniform float uCurlStrength;

    void main() {
      float left = abs(texture(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x);
      float right = abs(texture(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x);
      float top = abs(texture(uCurl, vUv + vec2(0.0, uTexelSize.y)).x);
      float bottom = abs(texture(uCurl, vUv - vec2(0.0, uTexelSize.y)).x);
      float center = texture(uCurl, vUv).x;

      vec2 force = 0.5 * vec2(top - bottom, right - left);
      force /= length(force) + 0.0001;
      force *= uCurlStrength * center;
      force.y *= -1.0;

      vec2 velocity = texture(uVelocity, vUv).xy + force * uDt;
      outColor = vec4(clamp(velocity, -3.0, 3.0), 0.0, 1.0);
    }
  `;

  const DIVERGENCE_SHADER = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 outColor;
    uniform sampler2D uVelocity;
    uniform vec2 uTexelSize;

    void main() {
      float left = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
      float right = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
      float top = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
      float bottom = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
      float divergence = 0.5 * (right - left + top - bottom);
      outColor = vec4(divergence, 0.0, 0.0, 1.0);
    }
  `;

  const PRESSURE_SHADER = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 outColor;
    uniform sampler2D uPressure;
    uniform sampler2D uDivergence;
    uniform vec2 uTexelSize;

    void main() {
      float left = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
      float right = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
      float top = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
      float bottom = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
      float divergence = texture(uDivergence, vUv).x;
      outColor = vec4((left + right + top + bottom - divergence) * 0.25, 0.0, 0.0, 1.0);
    }
  `;

  const GRADIENT_SHADER = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 outColor;
    uniform sampler2D uPressure;
    uniform sampler2D uVelocity;
    uniform vec2 uTexelSize;

    void main() {
      float left = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
      float right = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
      float top = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
      float bottom = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
      vec2 velocity = texture(uVelocity, vUv).xy;
      velocity -= 0.5 * vec2(right - left, top - bottom);
      outColor = vec4(velocity, 0.0, 1.0);
    }
  `;

  const DISPLAY_SHADER = `#version 300 es
    precision highp float;
    in vec2 vUv;
    out vec4 outColor;
    uniform sampler2D uDye;
    uniform sampler2D uBack;
    uniform float uTime;
    uniform float uAspect;

    float random(vec2 point) {
      return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 point) {
      vec2 cell = floor(point);
      vec2 local = fract(point);
      local = local * local * (3.0 - 2.0 * local);
      return mix(
        mix(random(cell), random(cell + vec2(1.0, 0.0)), local.x),
        mix(random(cell + vec2(0.0, 1.0)), random(cell + vec2(1.0, 1.0)), local.x),
        local.y
      );
    }

    float organicNoise(vec2 point) {
      float value = noise(point * 10.0 + uTime * 0.025) * 0.62;
      value += noise(point * 23.0 - uTime * 0.018) * 0.27;
      value += noise(point * 47.0 + uTime * 0.012) * 0.11;
      return value;
    }

    void main() {
      vec2 domain = vec2(vUv.x * uAspect, vUv.y);
      vec2 warp = vec2(
        organicNoise(domain + vec2(2.7, 8.1)) - 0.5,
        organicNoise(domain + vec2(-4.2, 3.6)) - 0.5
      ) * 0.009;
      float dye = texture(uDye, clamp(vUv + warp, 0.0, 1.0)).r;
      float edge = organicNoise(domain) - 0.5;
      float threshold = 0.055 + edge * 0.095;
      float alpha = smoothstep(threshold, threshold + 0.018, dye);
      vec3 back = texture(uBack, vUv).rgb;
      outColor = vec4(back * alpha, alpha);
    }
  `;

  const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));

  const createBackCanvas = (banner, outputCanvas) => {
    const backCanvas = document.createElement("canvas");
    const backContext = backCanvas.getContext("2d");
    const title = banner.querySelector("[data-back-banner-name]");
    const sourceLines = Array.from(title?.querySelectorAll("[data-back-banner-line]") || []);
    const socialLinks = Array.from(banner.querySelectorAll("[data-banner-socials] a"));
    const ready = document.fonts?.ready || Promise.resolve();

    const roundedRect = (context, x, y, width, height, radius) => {
      const safeRadius = Math.min(radius, width / 2, height / 2);
      context.beginPath();
      context.moveTo(x + safeRadius, y);
      context.lineTo(x + width - safeRadius, y);
      context.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
      context.lineTo(x + width, y + height - safeRadius);
      context.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
      context.lineTo(x + safeRadius, y + height);
      context.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
      context.lineTo(x, y + safeRadius);
      context.quadraticCurveTo(x, y, x + safeRadius, y);
      context.closePath();
    };

    const drawBackSocialLinks = (bannerRect) => {
      socialLinks.forEach((link) => {
        const linkRect = link.getBoundingClientRect();
        const x = linkRect.left - bannerRect.left;
        const y = linkRect.top - bannerRect.top;

        roundedRect(backContext, x, y, linkRect.width, linkRect.height, 8);
        backContext.fillStyle = "#ffffff";
        backContext.fill();

        const svg = link.querySelector("svg");
        if (!svg || typeof Path2D === "undefined") return;
        const svgRect = svg.getBoundingClientRect();
        const viewBox = svg.viewBox.baseVal;
        const viewWidth = viewBox?.width || 24;
        const viewHeight = viewBox?.height || 24;

        backContext.save();
        backContext.translate(svgRect.left - bannerRect.left, svgRect.top - bannerRect.top);
        backContext.scale(svgRect.width / viewWidth, svgRect.height / viewHeight);
        backContext.fillStyle = "#000000";
        svg.querySelectorAll("circle").forEach((circle) => {
          backContext.beginPath();
          backContext.arc(
            Number(circle.getAttribute("cx")) || 0,
            Number(circle.getAttribute("cy")) || 0,
            Number(circle.getAttribute("r")) || 0,
            0,
            Math.PI * 2
          );
          backContext.fill();
        });
        svg.querySelectorAll("path").forEach((path) => {
          const definition = path.getAttribute("d");
          if (definition) backContext.fill(new Path2D(definition));
        });
        backContext.restore();
      });
    };

    const draw = () => {
      const bannerRect = banner.getBoundingClientRect();
      if (!bannerRect.width || !bannerRect.height || !outputCanvas.width || !outputCanvas.height) return backCanvas;

      backCanvas.width = outputCanvas.width;
      backCanvas.height = outputCanvas.height;
      const scaleX = backCanvas.width / bannerRect.width;
      const scaleY = backCanvas.height / bannerRect.height;

      backContext.setTransform(1, 0, 0, 1, 0, 0);
      backContext.clearRect(0, 0, backCanvas.width, backCanvas.height);
      backContext.fillStyle = "#000000";
      backContext.fillRect(0, 0, backCanvas.width, backCanvas.height);

      backContext.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      sourceLines.forEach((line) => {
        const text = line.textContent?.trim();
        if (!text) return;

        const lineRect = line.getBoundingClientRect();
        const style = window.getComputedStyle(line);
        backContext.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        backContext.fillStyle = "#ffffff";
        backContext.textAlign = "center";
        backContext.textBaseline = "alphabetic";

        const metrics = backContext.measureText(text);
        const fontSize = Number.parseFloat(style.fontSize) || lineRect.height;
        const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.72;
        const descent = metrics.actualBoundingBoxDescent || fontSize * 0.08;
        const glyphHeight = ascent + descent;
        const x = lineRect.left - bannerRect.left + lineRect.width / 2;
        const y = lineRect.top - bannerRect.top + (lineRect.height - glyphHeight) / 2 + ascent;
        backContext.fillText(text, x, y);
      });
      drawBackSocialLinks(bannerRect);
      backContext.setTransform(1, 0, 0, 1, 0, 0);

      return backCanvas;
    };

    return { canvas: backCanvas, draw, sourceLines, ready };
  };

  const createFallback = ({ banner, canvas, backSource }) => {
    const context = canvas.getContext("2d");
    const mask = document.createElement("canvas");
    const maskContext = mask.getContext("2d");
    let particles = [];
    let lastPoint = null;
    let frame = 0;

    const resize = () => {
      const rect = banner.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(rect.width * scale));
      canvas.height = Math.max(1, Math.round(rect.height * scale));
      mask.width = canvas.width;
      mask.height = canvas.height;
      backSource.draw();
    };

    const render = (now) => {
      particles = particles.filter((particle) => now - particle.born < 3200);
      context.clearRect(0, 0, canvas.width, canvas.height);
      maskContext.clearRect(0, 0, mask.width, mask.height);

      particles.forEach((particle) => {
        const age = now - particle.born;
        const fade = age < 2200 ? 1 : 1 - (age - 2200) / 1000;
        const spread = 1 + Math.min(age / 3200, 1) * 0.16;
        maskContext.globalAlpha = clamp(fade, 0, 1);
        maskContext.save();
        maskContext.translate(particle.x, particle.y);
        maskContext.rotate(particle.angle);
        maskContext.beginPath();
        maskContext.ellipse(
          0,
          0,
          particle.radius * particle.stretch * spread,
          particle.radius * spread,
          0,
          0,
          Math.PI * 2
        );
        maskContext.fillStyle = "#000000";
        maskContext.fill();
        particle.lobes.forEach((lobe) => {
          maskContext.beginPath();
          maskContext.ellipse(
            lobe.x,
            lobe.y,
            particle.radius * lobe.scale * 1.15 * spread,
            particle.radius * lobe.scale * spread,
            lobe.rotation,
            0,
            Math.PI * 2
          );
          maskContext.fill();
        });
        maskContext.restore();
      });

      maskContext.globalAlpha = 1;
      context.drawImage(backSource.canvas, 0, 0);
      context.globalCompositeOperation = "destination-in";
      context.filter = "blur(5px) contrast(18)";
      context.drawImage(mask, 0, 0);
      context.filter = "none";
      context.globalCompositeOperation = "source-over";

      frame = particles.length ? window.requestAnimationFrame(render) : 0;
    };

    const addTrail = (event) => {
      if (event.pointerType === "touch") return;
      const rect = banner.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const point = {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
      };
      if (!lastPoint) {
        lastPoint = point;
        return;
      }

      const dx = point.x - lastPoint.x;
      const dy = point.y - lastPoint.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 2) return;
      const steps = Math.max(1, Math.ceil(distance / 13));
      const radius = clamp(40 + distance * 0.1, 40, 70) * scaleX;
      const angle = Math.atan2(dy, dx);
      const stretch = clamp(1.45 + distance * 0.015, 1.45, 2.25);

      for (let index = 1; index <= steps; index += 1) {
        const ratio = index / steps;
        const side = index % 2 ? 1 : -1;
        particles.push({
          x: lastPoint.x + dx * ratio,
          y: lastPoint.y + dy * ratio,
          radius: radius * (0.88 + Math.random() * 0.2),
          angle,
          stretch: stretch * (0.92 + Math.random() * 0.16),
          lobes: [
            {
              x: radius * (0.1 + Math.random() * 0.25),
              y: radius * side * (0.55 + Math.random() * 0.22),
              scale: 0.26 + Math.random() * 0.2,
              rotation: Math.random() * Math.PI,
            },
          ],
          born: performance.now(),
        });
      }
      particles = particles.slice(-500);
      lastPoint = point;
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const resetPointer = () => {
      lastPoint = null;
    };

    const firstTouch = (event) => event.touches?.[0] || event.changedTouches?.[0];

    const startTouchTrail = (event) => {
      const touch = firstTouch(event);
      if (!touch) return;
      const rect = banner.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      lastPoint = {
        x: (touch.clientX - rect.left - 8) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
      addTrail(touch);
    };

    const moveTouchTrail = (event) => {
      const touch = firstTouch(event);
      if (touch) addTrail(touch);
    };

    resize();
    const refreshBackSource = () => {
      window.requestAnimationFrame(() => window.requestAnimationFrame(backSource.draw));
    };
    backSource.ready.then(refreshBackSource);
    document.fonts?.ready.then(refreshBackSource);
    banner.addEventListener("pointermove", addTrail);
    banner.addEventListener("pointerleave", resetPointer);
    banner.addEventListener("touchstart", startTouchTrail, { passive: true });
    banner.addEventListener("touchmove", moveTouchTrail, { passive: true });
    banner.addEventListener("touchend", resetPointer, { passive: true });
    banner.addEventListener("touchcancel", resetPointer, { passive: true });
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(frame);
      banner.removeEventListener("pointermove", addTrail);
      banner.removeEventListener("pointerleave", resetPointer);
      banner.removeEventListener("touchstart", startTouchTrail);
      banner.removeEventListener("touchmove", moveTouchTrail);
      banner.removeEventListener("touchend", resetPointer);
      banner.removeEventListener("touchcancel", resetPointer);
      window.removeEventListener("resize", resize);
      canvas.remove();
    };
  };

  const createFluidBannerReveal = ({ banner, frontBanner }) => {
    if (!banner || !frontBanner) return () => {};

    frontBanner.style.maskImage = "";
    frontBanner.style.webkitMaskImage = "";
    frontBanner.style.maskComposite = "";
    frontBanner.style.webkitMaskComposite = "";

    const canvas = document.createElement("canvas");
    canvas.className = "fluid-reveal-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.dataset.fluidEngine = "webgl";
    canvas.dataset.fluidActive = "false";
    canvas.dataset.fluidBackReady = "false";
    banner.appendChild(canvas);

    const backSource = createBackCanvas(banner, canvas);
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    });

    if (!gl || !gl.getExtension("EXT_color_buffer_float")) {
      canvas.remove();
      const fallbackCanvas = document.createElement("canvas");
      fallbackCanvas.className = "fluid-reveal-canvas";
      fallbackCanvas.setAttribute("aria-hidden", "true");
      fallbackCanvas.dataset.fluidEngine = "canvas";
      banner.appendChild(fallbackCanvas);
      return createFallback({
        banner,
        canvas: fallbackCanvas,
        backSource: createBackCanvas(banner, fallbackCanvas),
      });
    }

    let disposed = false;
    let frame = 0;
    let lastFrameTime = performance.now();
    let activeUntil = 0;
    let lastPoint = null;
    let resizeFrame = 0;
    let splats = [];
    let velocity;
    let dye;
    let pressure;
    let divergence;
    let curl;
    let backTexture;
    let simulationWidth = 1;
    let simulationHeight = 1;

    const compileShader = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const message = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(message || "Unable to compile fluid shader.");
      }
      return shader;
    };

    const vertexShader = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);

    const makeProgram = (fragmentSource, uniformNames) => {
      const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
      const handle = gl.createProgram();
      gl.attachShader(handle, vertexShader);
      gl.attachShader(handle, fragmentShader);
      gl.linkProgram(handle);
      gl.deleteShader(fragmentShader);
      if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
        const message = gl.getProgramInfoLog(handle);
        gl.deleteProgram(handle);
        throw new Error(message || "Unable to link fluid shader.");
      }
      return {
        handle,
        uniforms: Object.fromEntries(uniformNames.map((name) => [name, gl.getUniformLocation(handle, name)])),
      };
    };

    const programs = {
      pass: makeProgram(PASS_SHADER, ["uTexture", "uValue"]),
      splat: makeProgram(SPLAT_SHADER, [
        "uTarget",
        "uAspect",
        "uPoint",
        "uColor",
        "uRadius",
        "uDirection",
        "uStretch",
        "uSeed",
      ]),
      advection: makeProgram(ADVECTION_SHADER, ["uVelocity", "uSource", "uDt", "uDissipation"]),
      curl: makeProgram(CURL_SHADER, ["uVelocity", "uTexelSize"]),
      vorticity: makeProgram(VORTICITY_SHADER, [
        "uVelocity",
        "uCurl",
        "uTexelSize",
        "uDt",
        "uCurlStrength",
      ]),
      divergence: makeProgram(DIVERGENCE_SHADER, ["uVelocity", "uTexelSize"]),
      pressure: makeProgram(PRESSURE_SHADER, ["uPressure", "uDivergence", "uTexelSize"]),
      gradient: makeProgram(GRADIENT_SHADER, ["uPressure", "uVelocity", "uTexelSize"]),
      display: makeProgram(DISPLAY_SHADER, ["uDye", "uBack", "uTime", "uAspect"]),
    };

    const vertexArray = gl.createVertexArray();
    const vertexBuffer = gl.createBuffer();
    gl.bindVertexArray(vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);

    const filtering = gl.getExtension("OES_texture_float_linear") ? gl.LINEAR : gl.NEAREST;

    const createFbo = (width, height) => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtering);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtering);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);

      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        throw new Error("Fluid framebuffer is incomplete.");
      }
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { texture, fbo, width, height };
    };

    const createDoubleFbo = (width, height) => {
      let read = createFbo(width, height);
      let write = createFbo(width, height);
      return {
        get read() {
          return read;
        },
        get write() {
          return write;
        },
        swap() {
          const temporary = read;
          read = write;
          write = temporary;
        },
        destroy() {
          [read, write].forEach((target) => {
            gl.deleteTexture(target.texture);
            gl.deleteFramebuffer(target.fbo);
          });
        },
      };
    };

    const destroyFbo = (target) => {
      if (!target) return;
      gl.deleteTexture(target.texture);
      gl.deleteFramebuffer(target.fbo);
    };

    const bindTexture = (uniform, texture, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uniform, unit);
    };

    const draw = (target = null) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target?.fbo || null);
      gl.viewport(0, 0, target?.width || canvas.width, target?.height || canvas.height);
      gl.bindVertexArray(vertexArray);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.bindVertexArray(null);
    };

    const uploadBackTexture = () => {
      const source = backSource.draw();
      if (!source.width || !source.height) return;
      if (!backTexture) backTexture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, backTexture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    };

    const rebuild = () => {
      const rect = banner.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(rect.width * pixelRatio));
      canvas.height = Math.max(1, Math.round(rect.height * pixelRatio));

      const aspect = Math.max(rect.width / Math.max(rect.height, 1), 0.01);
      const shortSide = window.matchMedia("(max-width: 720px)").matches ? 170 : 210;
      simulationWidth = aspect >= 1 ? Math.round(shortSide * aspect) : shortSide;
      simulationHeight = aspect >= 1 ? shortSide : Math.round(shortSide / aspect);
      simulationWidth = clamp(simulationWidth, 128, 560);
      simulationHeight = clamp(simulationHeight, 128, 560);

      velocity?.destroy();
      dye?.destroy();
      pressure?.destroy();
      destroyFbo(divergence);
      destroyFbo(curl);
      velocity = createDoubleFbo(simulationWidth, simulationHeight);
      dye = createDoubleFbo(simulationWidth, simulationHeight);
      pressure = createDoubleFbo(simulationWidth, simulationHeight);
      divergence = createFbo(simulationWidth, simulationHeight);
      curl = createFbo(simulationWidth, simulationHeight);
      uploadBackTexture();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };

    const scheduleRebuild = () => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(() => {
        rebuild();
        window.requestAnimationFrame(uploadBackTexture);
      });
    };

    const splatTarget = (
      target,
      point,
      color,
      radius,
      direction = { x: 1, y: 0 },
      stretch = 1,
      seed = 0
    ) => {
      const program = programs.splat;
      gl.useProgram(program.handle);
      bindTexture(program.uniforms.uTarget, target.read.texture, 0);
      gl.uniform1f(program.uniforms.uAspect, simulationWidth / simulationHeight);
      gl.uniform2f(program.uniforms.uPoint, point.x, point.y);
      gl.uniform3f(program.uniforms.uColor, color[0], color[1], color[2]);
      gl.uniform1f(program.uniforms.uRadius, radius);
      gl.uniform2f(program.uniforms.uDirection, direction.x, direction.y);
      gl.uniform1f(program.uniforms.uStretch, stretch);
      gl.uniform1f(program.uniforms.uSeed, seed);
      draw(target.write);
      target.swap();
    };

    const applySplats = () => {
      if (!splats.length) return;
      const rect = banner.getBoundingClientRect();
      const aspect = simulationWidth / simulationHeight;
      splats.splice(0).forEach((splat) => {
        const point = {
          x: clamp(splat.x / rect.width, 0, 1),
          y: clamp(1 - splat.y / rect.height, 0, 1),
        };
        const direction = {
          x: splat.directionX,
          y: -splat.directionY,
        };
        const radius = Math.pow(splat.radius / rect.height, 2);
        splatTarget(
          velocity,
          point,
          [splat.vx, splat.vy, 0],
          radius * 0.68,
          direction,
          1.16,
          splat.seed
        );
        splatTarget(
          dye,
          point,
          [splat.dye, splat.dye, splat.dye],
          radius,
          direction,
          splat.stretch,
          splat.seed
        );

        if (splat.satellite) {
          const satellitePoint = {
            x: clamp(point.x + splat.satellite.x / aspect, 0, 1),
            y: clamp(point.y + splat.satellite.y, 0, 1),
          };
          splatTarget(
            dye,
            satellitePoint,
            [splat.dye * 0.72, splat.dye * 0.72, splat.dye * 0.72],
            radius * splat.satellite.scale,
            direction,
            1.08,
            splat.seed + 2.4
          );
        }
      });
    };

    const stepFluid = (dt) => {
      const texelX = 1 / simulationWidth;
      const texelY = 1 / simulationHeight;

      applySplats();

      gl.useProgram(programs.curl.handle);
      bindTexture(programs.curl.uniforms.uVelocity, velocity.read.texture, 0);
      gl.uniform2f(programs.curl.uniforms.uTexelSize, texelX, texelY);
      draw(curl);

      gl.useProgram(programs.vorticity.handle);
      bindTexture(programs.vorticity.uniforms.uVelocity, velocity.read.texture, 0);
      bindTexture(programs.vorticity.uniforms.uCurl, curl.texture, 1);
      gl.uniform2f(programs.vorticity.uniforms.uTexelSize, texelX, texelY);
      gl.uniform1f(programs.vorticity.uniforms.uDt, dt);
      gl.uniform1f(programs.vorticity.uniforms.uCurlStrength, 10);
      draw(velocity.write);
      velocity.swap();

      gl.useProgram(programs.divergence.handle);
      bindTexture(programs.divergence.uniforms.uVelocity, velocity.read.texture, 0);
      gl.uniform2f(programs.divergence.uniforms.uTexelSize, texelX, texelY);
      draw(divergence);

      gl.useProgram(programs.pass.handle);
      bindTexture(programs.pass.uniforms.uTexture, pressure.read.texture, 0);
      gl.uniform1f(programs.pass.uniforms.uValue, 0.82);
      draw(pressure.write);
      pressure.swap();

      gl.useProgram(programs.pressure.handle);
      gl.uniform2f(programs.pressure.uniforms.uTexelSize, texelX, texelY);
      bindTexture(programs.pressure.uniforms.uDivergence, divergence.texture, 1);
      for (let iteration = 0; iteration < 14; iteration += 1) {
        bindTexture(programs.pressure.uniforms.uPressure, pressure.read.texture, 0);
        draw(pressure.write);
        pressure.swap();
      }

      gl.useProgram(programs.gradient.handle);
      bindTexture(programs.gradient.uniforms.uPressure, pressure.read.texture, 0);
      bindTexture(programs.gradient.uniforms.uVelocity, velocity.read.texture, 1);
      gl.uniform2f(programs.gradient.uniforms.uTexelSize, texelX, texelY);
      draw(velocity.write);
      velocity.swap();

      gl.useProgram(programs.advection.handle);
      bindTexture(programs.advection.uniforms.uVelocity, velocity.read.texture, 0);
      bindTexture(programs.advection.uniforms.uSource, velocity.read.texture, 1);
      gl.uniform1f(programs.advection.uniforms.uDt, dt);
      gl.uniform1f(programs.advection.uniforms.uDissipation, Math.pow(0.91, dt * 60));
      draw(velocity.write);
      velocity.swap();

      bindTexture(programs.advection.uniforms.uVelocity, velocity.read.texture, 0);
      bindTexture(programs.advection.uniforms.uSource, dye.read.texture, 1);
      gl.uniform1f(programs.advection.uniforms.uDt, dt);
      gl.uniform1f(programs.advection.uniforms.uDissipation, Math.pow(0.983, dt * 60));
      draw(dye.write);
      dye.swap();
    };

    const display = (now) => {
      gl.useProgram(programs.display.handle);
      bindTexture(programs.display.uniforms.uDye, dye.read.texture, 0);
      bindTexture(programs.display.uniforms.uBack, backTexture, 1);
      gl.uniform1f(programs.display.uniforms.uTime, now / 1000);
      gl.uniform1f(programs.display.uniforms.uAspect, canvas.width / canvas.height);
      draw();
    };

    const render = (now) => {
      if (disposed) return;
      const dt = clamp((now - lastFrameTime) / 1000, 0.001, 0.033);
      lastFrameTime = now;
      stepFluid(dt);
      display(now);

      if (splats.length || now < activeUntil) {
        frame = window.requestAnimationFrame(render);
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        canvas.dataset.fluidActive = "false";
        frame = 0;
      }
    };

    const startRendering = () => {
      activeUntil = performance.now() + 3400;
      canvas.dataset.fluidActive = "true";
      if (!frame) {
        lastFrameTime = performance.now();
        frame = window.requestAnimationFrame(render);
      }
    };

    const localPoint = (event) => {
      const rect = banner.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        time: performance.now(),
      };
    };

    const handleEnter = (event) => {
      if (event.pointerType === "touch") return;
      lastPoint = localPoint(event);
    };

    const handleMove = (event) => {
      if (event.pointerType === "touch") return;
      const point = localPoint(event);
      if (!lastPoint) {
        lastPoint = point;
        return;
      }

      const dx = point.x - lastPoint.x;
      const dy = point.y - lastPoint.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 2) return;

      const elapsed = Math.max(8, point.time - lastPoint.time);
      const speed = distance / elapsed;
      const directionX = dx / distance;
      const directionY = dy / distance;
      const spacing = window.matchMedia("(max-width: 720px)").matches ? 9 : 12;
      const steps = Math.max(1, Math.ceil(distance / spacing));
      const baseRadius = clamp(34 + speed * 18, 34, 58);
      const velocityStrength = clamp(0.075 + speed * 0.15, 0.075, 0.31);
      const stretch = clamp(1.45 + speed * 0.42, 1.45, 2.15);

      for (let index = 1; index <= steps; index += 1) {
        const ratio = index / steps;
        const wobble =
          (Math.sin((point.time + index * 37) * 0.015) +
            Math.sin((point.time + index * 73) * 0.006) * 0.55) *
          baseRadius *
          0.085;
        const perpendicularX = -directionY;
        const perpendicularY = directionX;
        splats.push({
          x: lastPoint.x + dx * ratio + perpendicularX * wobble,
          y: lastPoint.y + dy * ratio + perpendicularY * wobble,
          vx: directionX * velocityStrength,
          vy: -directionY * velocityStrength,
          directionX,
          directionY,
          dye: 0.88 + Math.random() * 0.2,
          radius: baseRadius * (0.84 + Math.random() * 0.28),
          stretch: stretch * (0.9 + Math.random() * 0.2),
          seed: point.time * 0.001 + index * 1.73,
          satellite:
            index % 3 === 0
              ? (() => {
                  const side = index % 6 === 0 ? -1 : 1;
                  const offset = 0.009 + Math.random() * 0.011;
                  return {
                    x: perpendicularX * side * offset,
                    y: -perpendicularY * side * offset,
                    scale: 0.24 + Math.random() * 0.2,
                  };
                })()
              : null,
        });
      }

      splats = splats.slice(-180);
      lastPoint = point;
      startRendering();
    };

    const handleLeave = () => {
      lastPoint = null;
    };

    const firstTouch = (event) => event.touches?.[0] || event.changedTouches?.[0];

    const handleTouchStart = (event) => {
      const touch = firstTouch(event);
      if (!touch) return;
      const point = localPoint(touch);
      lastPoint = point;
      splats.push({
        x: point.x,
        y: point.y,
        vx: 0.035,
        vy: 0,
        directionX: 1,
        directionY: 0,
        dye: 1,
        radius: window.matchMedia("(max-width: 720px)").matches ? 48 : 42,
        stretch: 1.2,
        seed: point.time * 0.001,
        satellite: null,
      });
      startRendering();
    };

    const handleTouchMove = (event) => {
      const touch = firstTouch(event);
      if (touch) handleMove(touch);
    };

    const refreshBackTexture = () => {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          uploadBackTexture();
          canvas.dataset.fluidBackReady = backSource.sourceLines.length ? "true" : "false";
        });
      });
    };

    try {
      rebuild();
    } catch (error) {
      console.warn("Fluid reveal could not start; using the canvas fallback.", error);
      canvas.remove();
      const fallbackCanvas = document.createElement("canvas");
      fallbackCanvas.className = "fluid-reveal-canvas";
      fallbackCanvas.setAttribute("aria-hidden", "true");
      fallbackCanvas.dataset.fluidEngine = "canvas";
      banner.appendChild(fallbackCanvas);
      return createFallback({
        banner,
        canvas: fallbackCanvas,
        backSource: createBackCanvas(banner, fallbackCanvas),
      });
    }

    banner.addEventListener("pointerenter", handleEnter);
    banner.addEventListener("pointermove", handleMove);
    banner.addEventListener("pointerleave", handleLeave);
    banner.addEventListener("touchstart", handleTouchStart, { passive: true });
    banner.addEventListener("touchmove", handleTouchMove, { passive: true });
    banner.addEventListener("touchend", handleLeave, { passive: true });
    banner.addEventListener("touchcancel", handleLeave, { passive: true });
    window.addEventListener("resize", scheduleRebuild);
    backSource.ready.then(refreshBackTexture);
    document.fonts?.ready.then(refreshBackTexture);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(resizeFrame);
      banner.removeEventListener("pointerenter", handleEnter);
      banner.removeEventListener("pointermove", handleMove);
      banner.removeEventListener("pointerleave", handleLeave);
      banner.removeEventListener("touchstart", handleTouchStart);
      banner.removeEventListener("touchmove", handleTouchMove);
      banner.removeEventListener("touchend", handleLeave);
      banner.removeEventListener("touchcancel", handleLeave);
      window.removeEventListener("resize", scheduleRebuild);
      velocity?.destroy();
      dye?.destroy();
      pressure?.destroy();
      destroyFbo(divergence);
      destroyFbo(curl);
      gl.deleteTexture(backTexture);
      Object.values(programs).forEach((program) => gl.deleteProgram(program.handle));
      gl.deleteBuffer(vertexBuffer);
      gl.deleteVertexArray(vertexArray);
      gl.deleteShader(vertexShader);
      canvas.remove();
    };
  };

  window.createFluidBannerReveal = createFluidBannerReveal;
})();
