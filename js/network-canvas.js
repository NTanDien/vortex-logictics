/**
 * VORTEX / LOGISTICS — Visual & Interactive Canvas Modules
 * 1. FreightNetworkCanvas: Obsidian wave terrain + centered 3D Tactical Globe + projected port labels
 * 2. LiquidWordmarkCanvas: Liquid-chrome VORTEX sculptural banner (Scene 2)
 */
(function (global) {
  'use strict';

  function latLonToVec3(latDeg, lonDeg, radius) {
    const phi = (90 - latDeg) * (Math.PI / 180);
    const theta = (lonDeg + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
  }

  /* ========================================================================
     1. SCENE 1: OBSIDIAN TERRAIN + 3D TACTICAL GLOBE
     ======================================================================== */
  class FreightNetworkCanvas {
    constructor(canvasEl) {
      this.canvas = canvasEl;
      if (!this.canvas) return;

      this.stage = document.getElementById('heroWebglStage') || this.canvas.parentElement;
      this.labelsContainer = document.getElementById('heroHubLabels');
      this.coordsReadout = document.getElementById('heroLiveCoords');

      this.width = 0;
      this.height = 0;
      this.isMobile = window.innerWidth <= 768;
      this.isVisible = true;
      this.rafId = null;
      this.time = 0;

      this.hubDefs = [
        { id: 'SGN', label: 'CÁT LÁI', code: 'VNSGN', lat: 10.77, lon: 106.79, accent: true },
        { id: 'SIN', label: 'SINGAPORE', code: 'SGSIN', lat: 1.26, lon: 103.82, accent: true },
        { id: 'RTM', label: 'ROTTERDAM', code: 'NLRTM', lat: 51.92, lon: 4.47, accent: false },
        { id: 'LAX', label: 'LOS ANGELES', code: 'USLAX', lat: 33.74, lon: -118.27, accent: false },
      ];

      this.routePairs = [
        { from: 0, to: 1, alt: 0.16, accent: true, speed: 0.34 },
        { from: 1, to: 2, alt: 0.42, accent: false, speed: 0.16 },
        { from: 0, to: 3, alt: 0.52, accent: true, speed: 0.18 },
        { from: 1, to: 3, alt: 0.46, accent: false, speed: 0.14 },
        { from: 2, to: 3, alt: 0.38, accent: false, speed: 0.15 },
      ];

      this.drag = { active: false, lastX: 0, lastY: 0, velX: 0, velY: 0 };
      this.pointerNorm = { x: 0, y: 0, targetX: 0, targetY: 0 };
      this.useWebGL = false;

      this.init();
    }

    init() {
      this.measureSize();
      if (typeof THREE !== 'undefined' && this.tryInitWebGL()) {
        this.useWebGL = true;
      } else {
        this.initFallback2D();
      }
      this.bindEvents();
      this.observeVisibility();
      this.start();
    }

    measureSize() {
      const rect = this.stage ? this.stage.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
      this.width = Math.max(320, Math.floor(rect.width));
      this.height = Math.max(480, Math.floor(rect.height));
      this.isMobile = window.innerWidth <= 768;
    }

    tryInitWebGL() {
      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(this.width, this.height, false);

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(40, this.width / this.height, 0.1, 100);
        this.camera.position.set(0, 0.35, 6.3);

        // Tactical undulating monochrome sea-floor terrain plane
        const segX = this.isMobile ? 28 : 54;
        const segY = this.isMobile ? 16 : 28;
        this.terrainGeo = new THREE.PlaneGeometry(15, 7.5, segX, segY);
        this.terrainGeo.rotateX(-Math.PI / 2.28);
        const terrainMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          wireframe: true,
          transparent: true,
          opacity: 0.05,
        });
        this.terrainMesh = new THREE.Mesh(this.terrainGeo, terrainMat);
        this.terrainMesh.position.set(0, -1.55, -0.5);
        this.scene.add(this.terrainMesh);

        // Sculptural Monochrome 3D Globe
        this.globeGroup = new THREE.Group();
        this.globeGroup.rotation.y = 2.68;
        this.globeGroup.rotation.x = 0.22;
        this.positionGlobe();
        this.scene.add(this.globeGroup);

        const R = 1.72;

        // Occluding matte obsidian core
        this.globeGroup.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(R * 0.992, 48, 36),
            new THREE.MeshBasicMaterial({ color: 0x09090b, transparent: true, opacity: 0.96 })
          )
        );

        // Subtle graticule wireframe
        this.globeGroup.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(R, 28, 18),
            new THREE.MeshBasicMaterial({ color: 0xf5f5f3, wireframe: true, transparent: true, opacity: 0.06 })
          )
        );

        // Fibonacci dot matrix
        const dotCount = this.isMobile ? 460 : 1400;
        const dotPositions = new Float32Array(dotCount * 3);
        const goldenAngle = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < dotCount; i++) {
          const y = 1 - (i / (dotCount - 1)) * 2;
          const rad = Math.sqrt(1 - y * y);
          const theta = goldenAngle * i;
          dotPositions[i * 3] = Math.cos(theta) * rad * R;
          dotPositions[i * 3 + 1] = y * R;
          dotPositions[i * 3 + 2] = Math.sin(theta) * rad * R;
        }
        const dotGeo = new THREE.BufferGeometry();
        dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3));
        this.globeGroup.add(
          new THREE.Points(
            dotGeo,
            new THREE.PointsMaterial({ color: 0xe4e4e7, size: 0.02, transparent: true, opacity: 0.52 })
          )
        );

        // Minimal orbital rings
        this.orbitRing1 = this.createOrbitRing(R * 1.24, 0xf5f5f3, 0.14);
        this.orbitRing1.rotation.x = Math.PI * 0.42;
        this.orbitRing1.rotation.y = 0.35;
        this.globeGroup.add(this.orbitRing1);

        this.orbitRing2 = this.createOrbitRing(R * 1.38, 0xff5a1f, 0.22);
        this.orbitRing2.rotation.x = -Math.PI * 0.36;
        this.orbitRing2.rotation.z = 0.5;
        this.globeGroup.add(this.orbitRing2);

        // Port beacons + projected HUD tags
        this.hubMeshes = [];
        this.hubLabels = [];
        if (this.labelsContainer) this.labelsContainer.innerHTML = '';

        this.hubDefs.forEach((hub) => {
          const pos = latLonToVec3(hub.lat, hub.lon, R * 1.005);
          const beacon = new THREE.Mesh(
            new THREE.SphereGeometry(hub.accent ? 0.042 : 0.032, 16, 16),
            new THREE.MeshBasicMaterial({ color: hub.accent ? 0xff5a1f : 0xf5f5f3 })
          );
          beacon.position.copy(pos);
          this.globeGroup.add(beacon);

          const halo = new THREE.Mesh(
            new THREE.RingGeometry(0.06, 0.078, 24),
            new THREE.MeshBasicMaterial({
              color: hub.accent ? 0xff5a1f : 0xf5f5f3,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.65,
            })
          );
          halo.position.copy(pos.clone().multiplyScalar(1.006));
          halo.lookAt(pos.clone().multiplyScalar(2));
          this.globeGroup.add(halo);

          this.hubMeshes.push({ beacon, halo, localPos: pos.clone(), hub });

          if (this.labelsContainer) {
            const tag = document.createElement('div');
            tag.className = `hub-hud-tag${hub.accent ? ' is-accent' : ''}`;
            tag.innerHTML = `<span class="hub-hud-tag__dot"></span><span>${hub.code} / ${hub.label}</span>`;
            this.labelsContainer.appendChild(tag);
            this.hubLabels.push(tag);
          }
        });

        // Trade arcs + light pulses
        this.arcPackets = [];
        this.routePairs.forEach((route) => {
          const p0 = this.hubMeshes[route.from].localPos;
          const p1 = this.hubMeshes[route.to].localPos;
          const mid = p0.clone().add(p1).multiplyScalar(0.5);
          mid.normalize().multiplyScalar(R + p0.distanceTo(p1) * route.alt);

          const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
          const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
          const lineMat = new THREE.LineBasicMaterial({
            color: route.accent ? 0xff5a1f : 0xf5f5f3,
            transparent: true,
            opacity: route.accent ? 0.85 : 0.3,
          });
          this.globeGroup.add(new THREE.Line(lineGeo, lineMat));

          const count = this.isMobile ? 1 : 2;
          for (let k = 0; k < count; k++) {
            const pktMesh = new THREE.Mesh(
              new THREE.SphereGeometry(route.accent ? 0.028 : 0.02, 10, 10),
              new THREE.MeshBasicMaterial({ color: route.accent ? 0xff7847 : 0xffffff })
            );
            this.globeGroup.add(pktMesh);
            this.arcPackets.push({
              mesh: pktMesh,
              curve,
              t: (k / count + Math.random() * 0.2) % 1,
              speed: route.speed,
            });
          }
        });

        return true;
      } catch (_err) {
        return false;
      }
    }

    createOrbitRing(radius, colorHex, opacity) {
      const pts = [];
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
      }
      return new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
      );
    }

    positionGlobe() {
      if (!this.globeGroup) return;
      if (this.isMobile) {
        this.globeGroup.position.set(0, 0.25, -0.6);
        this.globeGroup.scale.setScalar(0.84);
      } else {
        this.globeGroup.position.set(1.15, -0.1, 0);
        this.globeGroup.scale.setScalar(1.0);
      }
    }

    initFallback2D() {
      this.ctx = this.canvas.getContext('2d');
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.resizeFallback2D();
    }

    resizeFallback2D() {
      if (!this.ctx) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    handleResize() {
      this.measureSize();
      if (this.useWebGL && this.renderer && this.camera) {
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(this.width, this.height, false);
        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.positionGlobe();
      } else {
        this.resizeFallback2D();
      }
    }

    bindEvents() {
      window.addEventListener('resize', () => this.handleResize(), { passive: true });
      if (!this.stage) return;

      this.stage.addEventListener('pointerdown', (e) => {
        this.drag.active = true;
        this.drag.lastX = e.clientX;
        this.drag.lastY = e.clientY;
      });
      window.addEventListener('pointerup', () => {
        this.drag.active = false;
      });
      this.stage.addEventListener(
        'pointermove',
        (e) => {
          const rect = this.stage.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
          this.pointerNorm.targetX = nx;
          this.pointerNorm.targetY = ny;

          if (this.drag.active) {
            const dx = e.clientX - this.drag.lastX;
            const dy = e.clientY - this.drag.lastY;
            this.drag.velX = dx * 0.006;
            this.drag.velY = dy * 0.005;
            this.drag.lastX = e.clientX;
            this.drag.lastY = e.clientY;
            if (this.globeGroup) {
              this.globeGroup.rotation.y += this.drag.velX;
              this.globeGroup.rotation.x = Math.max(-0.85, Math.min(0.85, this.globeGroup.rotation.x + this.drag.velY));
            }
          }

          if (this.coordsReadout && !this.isMobile) {
            const lat = (10.77 - ny * 22).toFixed(4);
            const lon = (106.79 + nx * 38).toFixed(4);
            this.coordsReadout.textContent = `${lat}° N / ${lon}° E`;
          }
        },
        { passive: true }
      );
    }

    observeVisibility() {
      if (!('IntersectionObserver' in window)) return;
      const obs = new IntersectionObserver(
        (entries) => {
          this.isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (this.isVisible && !this.rafId) this.start();
        },
        { threshold: 0.05 }
      );
      obs.observe(this.canvas);
    }

    start() {
      if (this.rafId) return;
      let prev = performance.now();
      const tick = (now) => {
        if (!this.isVisible) {
          this.rafId = null;
          return;
        }
        const dt = Math.min((now - prev) / 1000, 0.05);
        prev = now;
        this.time += dt;

        if (this.useWebGL) {
          this.updateWebGL(dt);
          this.renderer.render(this.scene, this.camera);
        } else {
          this.renderFallback2D();
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    updateWebGL(dt) {
      if (!this.globeGroup) return;

      // Subtle animated sea-floor wave relief
      if (this.terrainGeo) {
        const pos = this.terrainGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          const wave = Math.sin(x * 0.65 + this.time * 0.9) * 0.16 + Math.cos(z * 0.9 + this.time * 0.6) * 0.12;
          pos.setY(i, wave);
        }
        pos.needsUpdate = true;
      }

      this.pointerNorm.x += (this.pointerNorm.targetX - this.pointerNorm.x) * 0.05;
      this.pointerNorm.y += (this.pointerNorm.targetY - this.pointerNorm.y) * 0.05;

      if (!this.drag.active) {
        this.globeGroup.rotation.y += 0.08 * dt + this.drag.velX;
        this.globeGroup.rotation.x = Math.max(
          -0.85,
          Math.min(0.85, this.globeGroup.rotation.x + this.drag.velY + (0.22 + this.pointerNorm.y * 0.12 - this.globeGroup.rotation.x) * 0.015)
        );
        this.drag.velX *= 0.92;
        this.drag.velY *= 0.92;
      }

      if (this.orbitRing1) this.orbitRing1.rotation.z += 0.16 * dt;
      if (this.orbitRing2) this.orbitRing2.rotation.y -= 0.12 * dt;

      for (let i = 0; i < this.arcPackets.length; i++) {
        const p = this.arcPackets[i];
        p.t = (p.t + p.speed * dt) % 1;
        p.mesh.position.copy(p.curve.getPoint(p.t));
      }

      const camPos = this.camera.position;
      const globeCenter = new THREE.Vector3();
      this.globeGroup.getWorldPosition(globeCenter);

      this.hubMeshes.forEach((item, idx) => {
        const pulse = (Math.sin(this.time * 2.4 + idx * 1.3) + 1) * 0.5;
        item.halo.scale.setScalar(1 + pulse * 0.9);
        item.halo.material.opacity = 0.65 - pulse * 0.5;

        const labelEl = this.hubLabels[idx];
        if (!labelEl) return;

        const worldPos = item.localPos.clone().applyMatrix4(this.globeGroup.matrixWorld);
        const normal = worldPos.clone().sub(globeCenter).normalize();
        const toCam = camPos.clone().sub(worldPos).normalize();
        const facing = normal.dot(toCam);

        const projected = worldPos.clone().project(this.camera);
        const sx = (projected.x * 0.5 + 0.5) * this.width;
        const sy = (-projected.y * 0.5 + 0.5) * this.height;

        const clampedX = Math.max(16, Math.min(this.width - 140, sx + 10));
        const clampedY = Math.max(70, Math.min(this.height - 60, sy - 10));
        const alpha = facing > 0.1 ? Math.min(1, facing * 2.1) : 0.08;

        labelEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
        labelEl.style.opacity = this.isMobile && !item.hub.accent ? '0' : alpha.toFixed(2);
      });
    }

    renderFallback2D() {
      const ctx = this.ctx;
      if (!ctx) return;
      ctx.clearRect(0, 0, this.width, this.height);
      const cx = this.isMobile ? this.width * 0.5 : this.width * 0.68;
      const cy = this.height * 0.48;
      const r = this.isMobile ? 110 : 190;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(245, 245, 243, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  /* ========================================================================
     2. SCENE 2: LIQUID CHROME WORDMARK BANNER (VIDEO 00:07)
     ======================================================================== */
  class LiquidWordmarkCanvas {
    constructor(canvasEl) {
      this.canvas = canvasEl;
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.time = 0;
      this.mouseX = 0.5;
      this.isVisible = false;
      this.rafId = null;

      this.resize();
      window.addEventListener('resize', () => this.resize(), { passive: true });
      this.canvas.addEventListener(
        'pointermove',
        (e) => {
          const r = this.canvas.getBoundingClientRect();
          this.mouseX = (e.clientX - r.left) / Math.max(1, r.width);
        },
        { passive: true }
      );

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(
          (entries) => {
            this.isVisible = Boolean(entries[0] && entries[0].isIntersecting);
            if (this.isVisible && !this.rafId) this.start();
          },
          { threshold: 0.05 }
        ).observe(this.canvas);
      } else {
        this.isVisible = true;
        this.start();
      }
    }

    resize() {
      const r = this.canvas.parentElement.getBoundingClientRect();
      this.width = Math.max(320, Math.floor(r.width));
      this.height = Math.max(160, Math.floor(r.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    start() {
      if (this.rafId) return;
      let prev = performance.now();
      const loop = (now) => {
        if (!this.isVisible) {
          this.rafId = null;
          return;
        }
        const dt = Math.min((now - prev) / 1000, 0.05);
        prev = now;
        this.time += dt;
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      const fontSize = Math.min(this.width * 0.145, this.height * 0.64);
      ctx.font = `500 ${fontSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const cx = this.width * 0.5;
      const cy = this.height * 0.48;
      const shimmerShift = Math.sin(this.time * 1.1) * 0.18 + (this.mouseX - 0.5) * 0.45;

      // Liquid silver-mercury gradient
      const grad = ctx.createLinearGradient(0, cy - fontSize * 0.5, this.width, cy + fontSize * 0.5);
      grad.addColorStop(0, '#9CA3AF');
      grad.addColorStop(Math.max(0.05, Math.min(0.95, 0.32 + shimmerShift)), '#E5E7EB');
      grad.addColorStop(Math.max(0.08, Math.min(0.96, 0.5 + shimmerShift)), '#FFFFFF');
      grad.addColorStop(Math.max(0.12, Math.min(0.98, 0.68 + shimmerShift)), '#71717A');
      grad.addColorStop(1, '#D4D4D8');

      ctx.save();
      ctx.shadowColor = 'rgba(10, 10, 11, 0.14)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = grad;
      ctx.fillText('V  O  R  T  E  X', cx, cy);
      ctx.restore();

      // Subtle chrome rim stroke
      ctx.strokeStyle = 'rgba(10, 10, 11, 0.18)';
      ctx.lineWidth = 1;
      ctx.strokeText('V  O  R  T  E  X', cx, cy);
    }
  }


  global.VortexApp = global.VortexApp || {};
  global.VortexApp.FreightNetworkCanvas = FreightNetworkCanvas;
  global.VortexApp.LiquidWordmarkCanvas = LiquidWordmarkCanvas;
})(window);
