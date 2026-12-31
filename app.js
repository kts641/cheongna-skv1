/* ==========================================================================
   청라 SK V1 Interactive Experience
   1. Opo Finance Inspired 3D Sculptural Neon Ring & Nocturnal Terrain Canvas
   2. Location/Transit Tabs & Complete Floor Plan Viewer (B2F ~ 10F)
   3. Unified Click-to-Zoom / Click-Image-to-Close Lightbox (website-image-zoom.md)
   4. Mobile Drawer, Scroll Reveal, Consultation Form & Direct SMS/Copy Helper
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. 3D HERO ANIMATION — Opo Finance Floating Sculptural Neon Squircle Ring
     ------------------------------------------------------------------------ */
  function initHero3DScene() {
    const canvas = document.getElementById("heroCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Interactive pointer parallax
    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;

    // Preload real Cheongna SK V1 building exterior image for the 3D portal core
    const buildingImg = new Image();
    let buildingLoaded = false;
    buildingImg.onload = () => {
      buildingLoaded = true;
    };
    buildingImg.src = "./assets/images/exterior_hero.jpg";

    // Pre-generate subtle sky stars
    const stars = Array.from({ length: 75 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.56,
      r: Math.random() * 1.3 + 0.35,
      a: Math.random() * 0.55 + 0.15,
      phase: Math.random() * Math.PI * 2,
    }));

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    window.addEventListener(
      "pointermove",
      (e) => {
        if (window.innerWidth < 860) return;
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    // Superellipse (squircle-diamond) point generator matching Opo Finance's ring silhouette
    function squirclePoint(theta, rx, ry, exp) {
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const x = Math.sign(cosT) * Math.pow(Math.abs(cosT), exp) * rx;
      const y = Math.sign(sinT) * Math.pow(Math.abs(sinT), exp) * ry;
      return [x, y];
    }

    // 3D rotation helper (Euler Y -> X -> Z)
    function project3D(x, y, z, rotX, rotY, rotZ, cx, cy, focal) {
      // Rotate Y
      let x1 = x * Math.cos(rotY) + z * Math.sin(rotY);
      let z1 = -x * Math.sin(rotY) + z * Math.cos(rotY);
      let y1 = y;

      // Rotate X
      let y2 = y1 * Math.cos(rotX) - z1 * Math.sin(rotX);
      let z2 = y1 * Math.sin(rotX) + z1 * Math.cos(rotX);
      let x2 = x1;

      // Rotate Z
      let x3 = x2 * Math.cos(rotZ) - y2 * Math.sin(rotZ);
      let y3 = x2 * Math.sin(rotZ) + y2 * Math.cos(rotZ);
      let z3 = z2;

      const scale = focal / (focal + z3);
      return {
        x: cx + x3 * scale,
        y: cy + y3 * scale,
        z: z3,
        scale,
      };
    }

    function drawNocturnalBackdrop(t, ringCx, ringCy, ringR) {
      const isMobile = width < 860;
      const horizonY = isMobile ? height * 0.44 : height * 0.65;

      // Deep midnight sky -> royal indigo-violet atmospheric horizon
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, "#060614");
      skyGrad.addColorStop(0.28, "#0e0c2e");
      skyGrad.addColorStop(isMobile ? 0.42 : 0.62, "#2c207d");
      skyGrad.addColorStop(isMobile ? 0.56 : 0.72, "#191246");
      skyGrad.addColorStop(1, "#060510");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Radiant indigo-violet halo behind the floating ring
      const haloGrad = ctx.createRadialGradient(
        ringCx,
        ringCy,
        ringR * 0.15,
        ringCx,
        ringCy,
        ringR * 2.7
      );
      haloGrad.addColorStop(0, "rgba(128, 92, 255, 0.46)");
      haloGrad.addColorStop(0.4, "rgba(68, 48, 192, 0.28)");
      haloGrad.addColorStop(0.75, "rgba(28, 20, 90, 0.1)");
      haloGrad.addColorStop(1, "rgba(6, 6, 19, 0)");
      ctx.fillStyle = haloGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric horizon glow left-to-right
      const horizGlow = ctx.createRadialGradient(
        width * 0.38,
        horizonY,
        20,
        width * 0.38,
        horizonY,
        width * 0.65
      );
      horizGlow.addColorStop(0, "rgba(92, 74, 240, 0.34)");
      horizGlow.addColorStop(0.6, "rgba(44, 31, 120, 0.14)");
      horizGlow.addColorStop(1, "rgba(6, 6, 19, 0)");
      ctx.fillStyle = horizGlow;
      ctx.fillRect(0, 0, width, height);

      // Stars in upper sky
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.65 + 0.35 * Math.sin(t * 1.4 + s.phase);
        ctx.fillStyle = `rgba(225, 220, 255, ${(s.a * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant dark mountain / dune ridge silhouette (Opo Finance desert horizon feel)
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, horizonY + 18);
      ctx.bezierCurveTo(
        width * 0.18,
        horizonY - 22,
        width * 0.34,
        horizonY - 38,
        width * 0.52,
        horizonY - 8
      );
      ctx.bezierCurveTo(
        width * 0.68,
        horizonY + 16,
        width * 0.82,
        horizonY - 28,
        width,
        horizonY + 8
      );
      ctx.lineTo(width, height);
      ctx.closePath();

      const ridgeGrad = ctx.createLinearGradient(0, horizonY - 40, 0, height);
      ridgeGrad.addColorStop(0, "#120d31");
      ridgeGrad.addColorStop(0.24, "#0a081d");
      ridgeGrad.addColorStop(1, "#05040d");
      ctx.fillStyle = ridgeGrad;
      ctx.fill();

      // Secondary closer ridge silhouette
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, horizonY + 46);
      ctx.bezierCurveTo(
        width * 0.25,
        horizonY + 12,
        width * 0.45,
        horizonY + 52,
        width * 0.72,
        horizonY + 26
      );
      ctx.bezierCurveTo(
        width * 0.86,
        horizonY + 14,
        width * 0.94,
        horizonY + 34,
        width,
        horizonY + 28
      );
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = "rgba(7, 6, 18, 0.88)";
      ctx.fill();

      // Ground specular violet bounce light right under the floating 3D ring
      const groundY = ringCy + ringR * 1.18;
      const bounceRx = ringR * 1.45;
      const bounceRy = ringR * 0.28;
      const pulse = 0.86 + 0.14 * Math.sin(t * 1.6);

      ctx.save();
      ctx.translate(ringCx, groundY);
      ctx.scale(1, bounceRy / bounceRx);
      const groundGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, bounceRx);
      groundGlow.addColorStop(0, `rgba(196, 148, 255, ${(0.42 * pulse).toFixed(3)})`);
      groundGlow.addColorStop(0.35, `rgba(104, 78, 255, ${(0.34 * pulse).toFixed(3)})`);
      groundGlow.addColorStop(0.75, `rgba(48, 32, 138, ${(0.14 * pulse).toFixed(3)})`);
      groundGlow.addColorStop(1, "rgba(6, 5, 16, 0)");
      ctx.fillStyle = groundGlow;
      ctx.beginPath();
      ctx.arc(0, 0, bounceRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Soft cast shadow directly beneath the levitating sculpture
      ctx.save();
      ctx.translate(ringCx + 10, groundY + 4);
      ctx.scale(1, 0.18);
      const shadowGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, ringR * 0.72);
      shadowGrad.addColorStop(0, "rgba(3, 2, 10, 0.78)");
      shadowGrad.addColorStop(0.65, "rgba(3, 2, 10, 0.34)");
      shadowGrad.addColorStop(1, "rgba(3, 2, 10, 0)");
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function draw3DSculpturalRing(t, cx, cy, R) {
      const floatY = Math.sin(t * 1.15) * (R * 0.04);
      const centerY = cy + floatY;
      const focal = R * 5.6;

      // Subtle 3D architectural perspective tilt (keeps the building inside upright & crisp!)
      const rotX = 0.14 + Math.sin(t * 0.55) * 0.05 + mouseY * 0.09;
      const rotY = -0.24 + Math.cos(t * 0.45) * 0.09 + mouseX * 0.13;
      const rotZ = -0.05 + Math.sin(t * 0.35) * 0.025;

      const rxOuter = R * 1.18;
      const ryOuter = R * 0.96;
      const rxInner = R * 0.85;
      const ryInner = R * 0.69;
      const depth = R * 0.30;
      const exp = 0.82; // Architectural rounded portal squircle

      // 4 machined architectural segments with crisp micro-gaps like Opo Finance's ring
      const gap = 0.055;
      const segments = [
        [0 + gap, Math.PI * 0.5 - gap],
        [Math.PI * 0.5 + gap, Math.PI - gap],
        [Math.PI + gap, Math.PI * 1.5 - gap],
        [Math.PI * 1.5 + gap, Math.PI * 2 - gap],
      ];

      const backQuads = [];
      const frontQuads = [];
      const stepsPerSeg = 22;

      for (let s = 0; s < segments.length; s++) {
        const [startA, endA] = segments[s];
        for (let i = 0; i < stepsPerSeg; i++) {
          const a0 = startA + ((endA - startA) * i) / stepsPerSeg;
          const a1 = startA + ((endA - startA) * (i + 1)) / stepsPerSeg;

          const [ox0, oy0] = squirclePoint(a0, rxOuter, ryOuter, exp);
          const [ox1, oy1] = squirclePoint(a1, rxOuter, ryOuter, exp);
          const [ix0, iy0] = squirclePoint(a0, rxInner, ryInner, exp);
          const [ix1, iy1] = squirclePoint(a1, rxInner, ryInner, exp);

          const pOF0 = project3D(ox0, oy0, -depth * 0.5, rotX, rotY, rotZ, cx, centerY, focal);
          const pOF1 = project3D(ox1, oy1, -depth * 0.5, rotX, rotY, rotZ, cx, centerY, focal);
          const pOB0 = project3D(ox0, oy0, depth * 0.5, rotX, rotY, rotZ, cx, centerY, focal);
          const pOB1 = project3D(ox1, oy1, depth * 0.5, rotX, rotY, rotZ, cx, centerY, focal);

          const pIF0 = project3D(ix0, iy0, -depth * 0.34, rotX, rotY, rotZ, cx, centerY, focal);
          const pIF1 = project3D(ix1, iy1, -depth * 0.34, rotX, rotY, rotZ, cx, centerY, focal);
          const pIB0 = project3D(ix0, iy0, depth * 0.34, rotX, rotY, rotZ, cx, centerY, focal);
          const pIB1 = project3D(ix1, iy1, depth * 0.34, rotX, rotY, rotZ, cx, centerY, focal);

          const midA = (a0 + a1) * 0.5;
          const sheen = 0.5 + 0.5 * Math.sin(midA * 2 - t * 1.45);
          const rimLight = 0.5 + 0.5 * Math.cos(midA - 0.8 + t * 0.4);

          // Back face & outer rim shell (drawn behind building portal)
          backQuads.push({
            pts: [pOB0, pOB1, pIB1, pIB0],
            z: (pOB0.z + pOB1.z + pIB1.z + pIB0.z) * 0.25,
            fill: `rgb(${Math.round(20 + rimLight * 24)}, ${Math.round(18 + rimLight * 22)}, ${Math.round(68 + rimLight * 62)})`,
            type: "back",
          });

          backQuads.push({
            pts: [pOF0, pOF1, pOB1, pOB0],
            z: (pOF0.z + pOF1.z + pOB1.z + pOB0.z) * 0.25,
            fill: `rgb(${Math.round(28 + rimLight * 36)}, ${Math.round(24 + rimLight * 38)}, ${Math.round(92 + rimLight * 98)})`,
            type: "outer",
          });

          // Inner glowing beveled wall & front face (drawn over aperture edge)
          frontQuads.push({
            pts: [pIF0, pIF1, pIB1, pIB0],
            z: (pIF0.z + pIF1.z + pIB1.z + pIB0.z) * 0.25,
            fill: `rgb(${Math.round(168 + sheen * 87)}, ${Math.round(126 + sheen * 124)}, ${Math.round(245 + sheen * 10)})`,
            stroke: "rgba(255, 236, 255, 0.65)",
            type: "inner",
          });

          frontQuads.push({
            pts: [pOF0, pOF1, pIF1, pIF0],
            z: (pOF0.z + pOF1.z + pIF1.z + pIF0.z) * 0.25,
            fill: `rgb(${Math.round(34 + rimLight * 30)}, ${Math.round(28 + rimLight * 32)}, ${Math.round(108 + rimLight * 85)})`,
            type: "front",
          });
        }
      }

      // 1. Draw back & outer shell faces
      backQuads.sort((a, b) => b.z - a.z);
      for (let i = 0; i < backQuads.length; i++) {
        const q = backQuads[i];
        ctx.beginPath();
        ctx.moveTo(q.pts[0].x, q.pts[0].y);
        ctx.lineTo(q.pts[1].x, q.pts[1].y);
        ctx.lineTo(q.pts[2].x, q.pts[2].y);
        ctx.lineTo(q.pts[3].x, q.pts[3].y);
        ctx.closePath();
        ctx.fillStyle = q.fill;
        ctx.fill();
      }

      // 2. Draw real Cheongna SK V1 building cleanly clipped inside the 3D floating aperture!
      const apertureSteps = 64;
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      const aperturePts = [];
      for (let i = 0; i < apertureSteps; i++) {
        const a = (i / apertureSteps) * Math.PI * 2;
        const [ix, iy] = squirclePoint(a, rxInner * 1.03, ryInner * 1.03, exp);
        const p = project3D(ix, iy, -depth * 0.28, rotX, rotY, rotZ, cx, centerY, focal);
        aperturePts.push(p);
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }

      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < aperturePts.length; i++) {
        if (i === 0) ctx.moveTo(aperturePts[i].x, aperturePts[i].y);
        else ctx.lineTo(aperturePts[i].x, aperturePts[i].y);
      }
      ctx.closePath();
      ctx.clip();

      const boxW = maxX - minX;
      const boxH = maxY - minY;
      if (buildingLoaded && buildingImg.naturalWidth > 0) {
        // Focus nicely on the main SK V1 landmark glass tower (center-right crop of exterior_hero.jpg)
        const srcX = buildingImg.naturalWidth * 0.21;
        const srcY = buildingImg.naturalHeight * 0.08;
        const srcW = buildingImg.naturalWidth * 0.72;
        const srcH = buildingImg.naturalHeight * 0.88;

        const imgAspect = srcW / srcH;
        const boxAspect = boxW / boxH;
        let drawW = boxW * 1.06;
        let drawH = boxH * 1.06;
        if (imgAspect > boxAspect) {
          drawW = drawH * imgAspect;
        } else {
          drawH = drawW / imgAspect;
        }

        // Subtle interactive parallax drift inside the crystal portal
        const driftX = (minX + maxX) * 0.5 - drawW * 0.5 - mouseX * 9 + Math.sin(t * 0.6) * 4;
        const driftY = (minY + maxY) * 0.5 - drawH * 0.5 - mouseY * 6 + Math.cos(t * 0.5) * 3;
        ctx.drawImage(buildingImg, srcX, srcY, srcW, srcH, driftX, driftY, drawW, drawH);

        // Subtle violet rim-vignette around the aperture edge so building blends into the glowing 3D ring
        const rimVig = ctx.createRadialGradient(
          cx,
          centerY,
          Math.min(boxW, boxH) * 0.32,
          cx,
          centerY,
          Math.max(boxW, boxH) * 0.62
        );
        rimVig.addColorStop(0, "rgba(18, 14, 52, 0)");
        rimVig.addColorStop(0.76, "rgba(38, 28, 112, 0.18)");
        rimVig.addColorStop(1, "rgba(116, 86, 255, 0.52)");
        ctx.fillStyle = rimVig;
        ctx.fillRect(minX - 4, minY - 4, boxW + 8, boxH + 8);

        // Subtle diagonal glass highlight shimmer across the portal
        const sweepOffset = ((t * 0.32) % 2.4) - 0.7;
        const sheenGrad = ctx.createLinearGradient(
          minX + boxW * sweepOffset,
          minY,
          minX + boxW * (sweepOffset + 0.45),
          maxY
        );
        sheenGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
        sheenGrad.addColorStop(0.5, "rgba(235, 222, 255, 0.16)");
        sheenGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(minX, minY, boxW, boxH);
      } else {
        ctx.fillStyle = "#161242";
        ctx.fillRect(minX, minY, boxW, boxH);
      }
      ctx.restore();

      // 3. Draw front beveled ring faces cleanly framing the building
      frontQuads.sort((a, b) => b.z - a.z);
      for (let i = 0; i < frontQuads.length; i++) {
        const q = frontQuads[i];
        ctx.beginPath();
        ctx.moveTo(q.pts[0].x, q.pts[0].y);
        ctx.lineTo(q.pts[1].x, q.pts[1].y);
        ctx.lineTo(q.pts[2].x, q.pts[2].y);
        ctx.lineTo(q.pts[3].x, q.pts[3].y);
        ctx.closePath();
        ctx.fillStyle = q.fill;
        ctx.fill();
        if (q.type === "inner") {
          ctx.strokeStyle = q.stroke;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // 4. Electric Neon Rim Strips (signature Opo Finance glowing cobalt/violet lines)
      ctx.save();
      ctx.lineCap = "round";

      for (let s = 0; s < segments.length; s++) {
        const [startA, endA] = segments[s];

        // Outer electric cobalt-blue neon strip
        ctx.beginPath();
        for (let i = 0; i <= 26; i++) {
          const a = startA + ((endA - startA) * i) / 26;
          const [ox, oy] = squirclePoint(a, rxOuter * 0.94, ryOuter * 0.94, exp);
          const p = project3D(ox, oy, -depth * 0.51, rotX, rotY, rotZ, cx, centerY, focal);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.shadowColor = "#756bff";
        ctx.shadowBlur = 18;
        ctx.strokeStyle = "#b5b0ff";
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Side outer cobalt strip
        ctx.beginPath();
        for (let i = 0; i <= 26; i++) {
          const a = startA + ((endA - startA) * i) / 26;
          const [ox, oy] = squirclePoint(a, rxOuter * 1.005, ryOuter * 1.005, exp);
          const p = project3D(ox, oy, 0, rotX, rotY, rotZ, cx, centerY, focal);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.shadowColor = "#5a52ff";
        ctx.shadowBlur = 16;
        ctx.strokeStyle = "#8a85ff";
        ctx.lineWidth = 2.1;
        ctx.stroke();

        // Incandescent inner white-magenta core edge
        ctx.beginPath();
        for (let i = 0; i <= 26; i++) {
          const a = startA + ((endA - startA) * i) / 26;
          const [ix, iy] = squirclePoint(a, rxInner * 1.015, ryInner * 1.015, exp);
          const p = project3D(ix, iy, -depth * 0.35, rotX, rotY, rotZ, cx, centerY, focal);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.shadowColor = "#e6a8ff";
        ctx.shadowBlur = 22;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
      ctx.restore();

      // Luminous inner bezel specular flare
      const flareAngle = t * 0.85;
      const [fx, fy] = squirclePoint(flareAngle, rxInner, ryInner, exp);
      const fp = project3D(fx, fy, -depth * 0.35, rotX, rotY, rotZ, cx, centerY, focal);
      const flareGrad = ctx.createRadialGradient(fp.x, fp.y, 1, fp.x, fp.y, R * 0.36);
      flareGrad.addColorStop(0, "rgba(255, 255, 255, 0.92)");
      flareGrad.addColorStop(0.28, "rgba(232, 186, 255, 0.50)");
      flareGrad.addColorStop(0.65, "rgba(130, 96, 255, 0.14)");
      flareGrad.addColorStop(1, "rgba(130, 96, 255, 0)");
      ctx.fillStyle = flareGrad;
      ctx.beginPath();
      ctx.arc(fp.x, fp.y, R * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }

    let animId = 0;
    let startTime = performance.now();

    function render(now) {
      const t = prefersReducedMotion ? 1.2 : (now - startTime) * 0.001;
      mouseX += (targetMouseX - mouseX) * 0.06;
      mouseY += (targetMouseY - mouseY) * 0.06;

      const isMobile = width < 860;
      const ringR = isMobile
        ? Math.min(width * 0.32, 118)
        : Math.min(width * 0.175, height * 0.30, 195);
      const ringCx = isMobile ? width * 0.5 : width * 0.725;
      const ringCy = isMobile ? 174 : height * 0.435;

      drawNocturnalBackdrop(t, ringCx, ringCy, ringR);
      draw3DSculpturalRing(t, ringCx, ringCy, ringR);

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(render);
      }
    }

    animId = requestAnimationFrame(render);

    // Pause when tab hidden to save battery
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(animId);
      } else if (!prefersReducedMotion) {
        startTime = performance.now() - 1000;
        animId = requestAnimationFrame(render);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. HEADER SCROLL STATE & MOBILE DRAWER
     ------------------------------------------------------------------------ */
  function initHeaderAndDrawer() {
    const header = document.getElementById("siteHeader");
    const openBtn = document.getElementById("openMobileMenu");
    const closeBtn = document.getElementById("closeMobileMenu");
    const drawer = document.getElementById("mobileDrawer");

    function updateHeader() {
      if (!header) return;
      header.classList.toggle("scrolled", window.scrollY > 24);
    }
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    function setDrawer(open) {
      if (!drawer || !openBtn) return;
      drawer.classList.toggle("open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      openBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    }

    if (openBtn) openBtn.addEventListener("click", () => setDrawer(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setDrawer(false));
    if (drawer) {
      drawer.addEventListener("click", (e) => {
        if (e.target === drawer) setDrawer(false);
      });
      drawer.querySelectorAll(".mobile-nav-link").forEach((link) => {
        link.addEventListener("click", () => setDrawer(false));
      });
    }

    // Reliable smooth scroll for all in-page anchor links (including top-right '분양상담 신청' & '#contact')
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        setDrawer(false);

        if (href === "#top") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          history.replaceState(null, "", window.location.pathname + window.location.search);
          return;
        }

        const headerOffset = 68;
        const topPos = target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top: Math.max(0, topPos), behavior: "smooth" });

        if (href === "#contact") {
          const nameInput = document.getElementById("visitorName");
          if (nameInput) {
            setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. LOCATION & TRANSIT TABS
     ------------------------------------------------------------------------ */
  function initLocationTabs() {
    const tabs = document.querySelectorAll("[data-loc-tab]");
    const panels = document.querySelectorAll("[data-loc-panel]");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-loc-tab");
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        panels.forEach((panel) => {
          panel.classList.toggle("active", panel.getAttribute("data-loc-panel") === key);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. COMPLETE FLOOR PLAN VIEWER (B2F ~ 10F)
     ------------------------------------------------------------------------ */
  const FLOOR_DATA = [
    {
      id: "b2f",
      label: "B2F",
      title: "지하 2층 — 분양창고 (부대창고) · 주차장",
      pills: ["바닥면적 13,750.30㎡", "부대창고 B201~B225", "기계실·전기실"],
      src: "./assets/images/floor_b2f.jpg",
      desc: "대형 물류 보관에 최적화된 지하 2층 분양창고(전용 75.84㎡ ~ 190.08㎡) 및 지하주차장 평면도입니다.",
    },
    {
      id: "b1f",
      label: "B1F",
      title: "지하 1층 — 공장(지식산업센터) · 지원시설(구내식당)",
      pills: ["층고 5.8m", "바닥면적 13,536.92㎡", "구내식당·회의실"],
      src: "./assets/images/floor_b1f.jpg",
      desc: "지하 1층 공장(B101~B140), 대형 지원시설(구내식당 B129), 입주자 회의실 및 주차장 구성입니다.",
    },
    {
      id: "1f",
      label: "1F",
      title: "지상 1층 — 근린생활시설 · 지식산업센터 · 하역장",
      pills: ["층고 6.0m", "바닥면적 10,128.12㎡", "근생 101~145호"],
      src: "./assets/images/floor_1f.jpg",
      desc: "대로변 상가(근린생활시설)와 6.0m 최고층고 제조 공장(146~159호), 대형 화물 하역장이 위치합니다.",
    },
    {
      id: "2f",
      label: "2F",
      title: "지상 2층 — 제조형 공장 · 분양창고 · DRIVE-IN",
      pills: ["층고 5.6m", "바닥면적 10,688.26㎡", "도어투도어 진입"],
      src: "./assets/images/floor_2f.jpg",
      desc: "직선형 드라이브인 주차장과 도어투도어 제조형 공장(201~234호), 2층 부대창고(235호) 구성입니다.",
    },
    {
      id: "3f",
      label: "3F",
      title: "지상 3층 — 제조형 공장 · DRIVE-IN",
      pills: ["층고 5.6m", "바닥면적 10,624.92㎡", "대형 모듈 호실"],
      src: "./assets/images/floor_3f.jpg",
      desc: "전용 103㎡~255㎡ 넉넉한 제조형 호실(301~334호)과 직선형 드라이브인 주차장 구성입니다.",
    },
    {
      id: "4f",
      label: "4F",
      title: "지상 4층 — 제조형 공장 · DRIVE-IN",
      pills: ["층고 5.6m", "바닥면적 10,648.46㎡", "중·소형 분할 가능"],
      src: "./assets/images/floor_4f.jpg",
      desc: "소형(전용 59㎡~)부터 대형 코너 호실(전용 257㎡)까지 업종별 맞춤 선택이 가능한 4층 평면도입니다.",
    },
    {
      id: "5f",
      label: "5F",
      title: "지상 5층 — 제조형 공장 · DRIVE-IN",
      pills: ["층고 5.6m", "바닥면적 10,648.46㎡", "도어투도어 물류"],
      src: "./assets/images/floor_5f.jpg",
      desc: "차량이 호실 앞까지 직접 진입하는 지상 5층 제조형 드라이브인 공장(501~534호) 평면도입니다.",
    },
    {
      id: "6f",
      label: "6F",
      title: "지상 6층 — 제조형 공장 · DRIVE-IN",
      pills: ["층고 5.6m", "바닥면적 10,648.46㎡", "연접 대형평수 가능"],
      src: "./assets/images/floor_6f.jpg",
      desc: "300평 이상 대형 호실 연접 구성에도 유리한 지상 6층 제조형 드라이브인 평면도입니다.",
    },
    {
      id: "7f",
      label: "7F",
      title: "지상 7층 — 제조형 공장 · DRIVE-IN 최상층",
      pills: ["층고 5.6m", "바닥면적 10,287.32㎡", "3회전 논스톱 도달"],
      src: "./assets/images/floor_7f.jpg",
      desc: "단 3번 회전으로 도달하는 드라이브인 최상층(7F) 제조형 공장 평면도입니다.",
    },
    {
      id: "8f",
      label: "8F",
      title: "지상 8층 — 업무형 지식산업센터 · 중앙 테라스",
      pills: ["층고 5.6m / 천정고 4.2m", "바닥면적 9,188.63㎡", "중앙 휴게정원"],
      src: "./assets/images/floor_8f.jpg",
      desc: "쾌적한 중정 테라스 정원과 휴게공간을 품은 8층 업무형 오피스·R&D 공장 평면도입니다.",
    },
    {
      id: "9f",
      label: "9F",
      title: "지상 9층 — 업무형 지식산업센터 · 옥상정원 조망",
      pills: ["층고 5.6m / 천정고 4.2m", "바닥면적 8,504.17㎡", "개방감 우수"],
      src: "./assets/images/floor_9f.jpg",
      desc: "탁 트인 채광과 4.2m 높은 천정고를 갖춘 9층 업무형 지식산업센터(901~985호) 평면도입니다.",
    },
    {
      id: "10f",
      label: "10F",
      title: "지상 10층 — 라이브오피스 · 업무형 · 옥상 하늘공원",
      pills: ["층고 4.8m / 천정고 4.1m", "바닥면적 7,357.71㎡", "전용 40~71㎡"],
      src: "./assets/images/floor_10f.jpg",
      desc: "스타트업·1~10인 기업에 최적화된 10층 소형 모듈 및 라이브오피스(1001~1106호) 평면도입니다.",
    },
  ];

  let currentFloorIdx = 0;

  function initFloorViewer(openLightboxByList) {
    const tabsEl = document.getElementById("floorTabs");
    const badgeEl = document.getElementById("floorBadge");
    const titleEl = document.getElementById("floorTitle");
    const pillsEl = document.getElementById("floorPills");
    const imgEl = document.getElementById("floorImage");
    const triggerEl = document.getElementById("floorZoomTrigger");
    const descEl = document.getElementById("floorDesc");
    const openBtn = document.getElementById("floorOpenZoomBtn");

    if (!tabsEl || !imgEl) return;

    function selectFloor(idx) {
      currentFloorIdx = idx;
      const item = FLOOR_DATA[idx];
      badgeEl.textContent = item.label;
      titleEl.textContent = item.title;
      descEl.textContent = item.desc;
      imgEl.src = item.src;
      imgEl.alt = `청라 SK V1 ${item.title}`;

      triggerEl.setAttribute("data-zoom-src", item.src);
      triggerEl.setAttribute("data-zoom-caption", `청라 SK V1 ${item.label} — ${item.title}`);

      pillsEl.innerHTML = item.pills
        .map((p) => `<span class="floor-spec-pill">${p}</span>`)
        .join("");

      tabsEl.querySelectorAll(".floor-tab-btn").forEach((btn, i) => {
        const active = i === idx;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
    }

    FLOOR_DATA.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "floor-tab-btn" + (idx === 0 ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      btn.textContent = item.label;
      btn.addEventListener("click", () => selectFloor(idx));
      tabsEl.appendChild(btn);
    });

    selectFloor(0);

    // Opening zoom from floor plan enables prev/next navigation across all 14 floor plans
    const floorZoomItems = FLOOR_DATA.map((f) => ({
      src: f.src,
      caption: `청라 SK V1 ${f.label} — ${f.title}`,
    }));

    function openCurrentFloorZoom() {
      openLightboxByList(floorZoomItems, currentFloorIdx);
    }

    triggerEl.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openCurrentFloorZoom();
    });

    if (openBtn) {
      openBtn.addEventListener("click", (e) => {
        e.preventDefault();
        openCurrentFloorZoom();
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. UNIFIED LIGHTBOX ZOOM MODAL (Strict website-image-zoom.md compliance)
        - Clicking the enlarged image itself IMMEDIATELY closes the lightbox
        - cursor: zoom-out on the enlarged image
        - Clicking the backdrop or pressing ESC also immediately closes
        - Only top control buttons call stopPropagation()
     ------------------------------------------------------------------------ */
  function initLightbox() {
    const modal = document.getElementById("imageLightbox");
    const imgEl = document.getElementById("lightboxImg");
    const captionEl = document.getElementById("lightboxCaption");
    const prevBtn = document.getElementById("lightboxPrev");
    const nextBtn = document.getElementById("lightboxNext");
    const closeBtn = document.getElementById("lightboxClose");

    let activeList = [];
    let activeIndex = 0;

    function renderSlide() {
      if (!activeList.length) return;
      const item = activeList[activeIndex];
      imgEl.src = item.src;
      imgEl.alt = item.caption || "확대 이미지";
      captionEl.textContent = item.caption || "이미지 확대 보기";

      const showNav = activeList.length > 1;
      prevBtn.style.display = showNav ? "inline-flex" : "none";
      nextBtn.style.display = showNav ? "inline-flex" : "none";
    }

    function openLightboxByList(list, startIndex) {
      activeList = list;
      activeIndex = startIndex || 0;
      renderSlide();
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      if (!modal.classList.contains("open")) return;
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    // Bind all general [data-zoomable] elements (except #floorZoomTrigger handled with floor list)
    document.querySelectorAll("[data-zoomable]").forEach((el) => {
      if (el.id === "floorZoomTrigger") return;
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const src = el.getAttribute("data-zoom-src") || el.querySelector("img")?.src;
        const caption =
          el.getAttribute("data-zoom-caption") || el.querySelector("img")?.alt || "청라 SK V1";
        if (src) {
          openLightboxByList([{ src, caption }], 0);
        }
      });
    });

    // MANDATORY RULE: Clicking the enlarged image body IMMEDIATELY returns to original size (closes)
    imgEl.addEventListener("click", (e) => {
      e.stopPropagation();
      closeLightbox();
    });

    // Clicking background overlay closes immediately
    modal.addEventListener("click", () => {
      closeLightbox();
    });

    // Control buttons stopPropagation ONLY on themselves
    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (activeList.length > 1) {
        activeIndex = (activeIndex - 1 + activeList.length) % activeList.length;
        renderSlide();
      }
    });

    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (activeList.length > 1) {
        activeIndex = (activeIndex + 1) % activeList.length;
        renderSlide();
      }
    });

    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeLightbox();
    });

    captionEl.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    // Keyboard: ESC closes immediately, Left/Right switches when multiple items
    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowLeft" && activeList.length > 1) {
        activeIndex = (activeIndex - 1 + activeList.length) % activeList.length;
        renderSlide();
      } else if (e.key === "ArrowRight" && activeList.length > 1) {
        activeIndex = (activeIndex + 1) % activeList.length;
        renderSlide();
      }
    });

    return { openLightboxByList };
  }

  /* ------------------------------------------------------------------------
     6. INQUIRY FORM, AREA CHIPS & PHONE COPY
     ------------------------------------------------------------------------ */
  function initFormAndActions() {
    const areaChips = document.querySelectorAll(".area-chip-btn");
    const selectedAreaInput = document.getElementById("selectedArea");

    areaChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        areaChips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        if (selectedAreaInput) {
          selectedAreaInput.value = chip.getAttribute("data-area") || "";
        }
      });
    });

    const copyBtn = document.getElementById("copyPhoneBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText("010-4870-0646");
          const prev = copyBtn.textContent;
          copyBtn.textContent = "복사 완료 ✓";
          setTimeout(() => {
            copyBtn.textContent = prev;
          }, 2000);
        } catch {
          copyBtn.textContent = "010-4870-0646";
        }
      });
    }

    const form = document.getElementById("inquiryForm");
    const feedback = document.getElementById("formFeedback");
    const submitBtn = document.getElementById("inquirySubmitBtn");
    const WEB3FORMS_ACCESS_KEY = ""; // Web3Forms key for kts641@hanmail.net (set once issued)

    if (form && feedback) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("visitorName").value.trim();
        const phone = document.getElementById("visitorPhone").value.trim();
        const area = selectedAreaInput ? selectedAreaInput.value : "";
        const note = document.getElementById("visitorNote").value.trim();
        const consent = document.getElementById("privacyConsent").checked;

        if (!name || !phone) {
          feedback.innerHTML = "<strong>입력 확인:</strong> 성함(또는 기업명)과 연락처를 모두 입력해 주세요.";
          feedback.classList.add("show");
          return;
        }
        if (!consent) {
          feedback.innerHTML = "<strong>동의 필요:</strong> 개인정보 수집·이용에 동의해 주세요.";
          feedback.classList.add("show");
          return;
        }

        const origBtnText = submitBtn ? submitBtn.textContent : "";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "상담 예약 접수 중...";
        }

        try {
          if (WEB3FORMS_ACCESS_KEY) {
            const response = await fetch("https://api.web3forms.com/submit", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify({
                access_key: WEB3FORMS_ACCESS_KEY,
                subject: `[청라 SK V1] 방문상담 예약 - ${name}`,
                from_name: "청라 SK V1 홈페이지",
                성함: name,
                연락처: phone,
                희망평수: area,
                문의사항: note || "별도 문의 없음",
              }),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || !result.success) {
              throw new Error(result.message || "Web3Forms submission failed");
            }
          } else {
            const response = await fetch("https://formsubmit.co/ajax/kts641@hanmail.net", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify({
                성함: name,
                연락처: phone,
                희망평수: area,
                문의사항: note || "별도 문의 없음",
                _subject: "청라 SK V1 방문상담 예약 신청",
                _template: "table",
              }),
            });

            const result = await response.json().catch(() => ({}));
            if (!response.ok || !(result.success === true || result.success === "true")) {
              throw new Error(result.message || "FormSubmit failed");
            }
          }

          form.reset();
          if (selectedAreaInput) selectedAreaInput.value = area;

          feedback.innerHTML = `
            <strong>✓ ${name}님, 방문상담 예약이 정상 접수되었습니다.</strong><br />
            희망 평수(<strong>${area}</strong>) 기준으로 전담 상담사(010-4870-0646)가 확인 후 빠르게 연락드리겠습니다.
          `;
          feedback.classList.add("show");
        } catch {
          feedback.innerHTML = `
            <strong>전송에 일시적인 오류가 발생했습니다.</strong><br />
            잠시 후 다시 시도하시거나 직통 대표번호 <strong class="tabular">010-4870-0646</strong>으로 연락 주시면 즉시 안내해 드리겠습니다.
          `;
          feedback.classList.add("show");
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origBtnText;
          }
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. SCROLL REVEAL
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     8. RIGHT FLOATING DOCK (PC PHONE POPOVER + SCROLL TO TOP)
     ------------------------------------------------------------------------ */
  function initFloatingDock() {
    const pcCallBtn = document.getElementById("pcQuickCallBtn");
    const headerPhoneBtn = document.getElementById("headerPhoneBtn");
    const popover = document.getElementById("pcPhonePopover");
    const closeBtn = document.getElementById("closePhonePopover");
    const popoverCopyBtn = document.getElementById("popoverCopyBtn");
    const topBtn = document.getElementById("scrollTopBtn");

    function setPopover(open) {
      if (!popover) return;
      popover.classList.toggle("open", open);
      popover.setAttribute("aria-hidden", String(!open));
      if (pcCallBtn) pcCallBtn.setAttribute("aria-expanded", String(open));
      if (headerPhoneBtn) headerPhoneBtn.setAttribute("aria-expanded", String(open));
    }

    if (pcCallBtn && popover) {
      pcCallBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (window.innerWidth <= 860) {
          window.location.href = "tel:010-4870-0646";
          return;
        }
        setPopover(!popover.classList.contains("open"));
      });
    }

    if (headerPhoneBtn && popover) {
      headerPhoneBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setPopover(!popover.classList.contains("open"));
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setPopover(false);
      });
    }

    if (popover) {
      popover.addEventListener("click", (e) => e.stopPropagation());
      document.addEventListener("click", () => setPopover(false));
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setPopover(false);
      });
    }

    if (popoverCopyBtn) {
      popoverCopyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText("010-4870-0646");
          popoverCopyBtn.textContent = "번호 복사 완료 ✓";
          setTimeout(() => {
            popoverCopyBtn.textContent = "전화번호 복사";
          }, 2000);
        } catch {
          popoverCopyBtn.textContent = "010-4870-0646";
        }
      });
    }

    if (topBtn) {
      topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        history.replaceState(null, "", window.location.pathname + window.location.search);
      });
    }
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initHero3DScene();
    initHeaderAndDrawer();
    initLocationTabs();
    const { openLightboxByList } = initLightbox();
    initFloorViewer(openLightboxByList);
    initFormAndActions();
    initScrollReveal();
    initFloatingDock();
  });
})();
