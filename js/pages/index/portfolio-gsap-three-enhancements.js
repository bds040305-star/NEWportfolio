(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const studio = document.querySelector('.studio');
  const verticalMain = document.querySelector('#verticalMain');
  if (!studio || !window.gsap) return;
  const gsap = window.gsap;
  if (window.ScrollTrigger && gsap.registerPlugin) gsap.registerPlugin(window.ScrollTrigger);

  // Global reading progress, deliberately subtle and in the existing orange accent.
  let progress = document.getElementById('portfolioScrollProgress');
  if (!progress) {
    progress = document.createElement('div');
    progress.id = 'portfolioScrollProgress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progress);
  }
  const setProgress = gsap.quickSetter(progress, 'scaleX');
  const updateProgress = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    setProgress(Math.max(0, Math.min(1, window.scrollY / max)));
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  // Disabled cursor-following glow so the page does not visually chase the pointer.

  // Three.js hero object: a restrained orange/cream kinetic sculpture, transparent canvas.
  // Existing HTML art and character remain above it; no external model or texture is required.
  let threeScene = null;
  if (!reduceMotion && window.THREE && !studio.querySelector('#portfolioThreeCanvas')) {
    try {
      const THREE = window.THREE;
      const canvas = document.createElement('canvas');
      canvas.id = 'portfolioThreeCanvas';
      canvas.setAttribute('aria-hidden', 'true');
      studio.prepend(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
      camera.position.set(0, 0, 8.5);
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;

      scene.add(new THREE.AmbientLight(0xffecd9, 1.7));
      const keyLight = new THREE.PointLight(0xff8b4b, 34, 18);
      keyLight.position.set(3.4, 2.8, 4.2); scene.add(keyLight);
      const rimLight = new THREE.PointLight(0xffd9a4, 18, 15);
      rimLight.position.set(-3, -1.5, 2); scene.add(rimLight);

      const sculpture = new THREE.Group();
      scene.add(sculpture);
      const knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(.82, .19, 112, 12, 2, 3),
        new THREE.MeshStandardMaterial({ color: 0xf36a32, metalness: .68, roughness: .28, transparent: true, opacity: .76 })
      );
      sculpture.add(knot);
      const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.28, 1),
        new THREE.MeshBasicMaterial({ color: 0xffe2b7, wireframe: true, transparent: true, opacity: .34 })
      );
      sculpture.add(shell);
      const inner = new THREE.Mesh(
        new THREE.SphereGeometry(.24, 24, 18),
        new THREE.MeshStandardMaterial({ color: 0xffb477, metalness: .35, roughness: .2, emissive: 0x7d2b0b, emissiveIntensity: .35 })
      );
      sculpture.add(inner);

      // Small floating points add depth without expensive post-processing.
      const count = window.innerWidth < 760 ? 38 : 72;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - .5) * 7.2;
        positions[i * 3 + 1] = (Math.random() - .5) * 4.5;
        positions[i * 3 + 2] = (Math.random() - .5) * 2.8 - .5;
      }
      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xffb47d, size: .025, transparent: true, opacity: .56, sizeAttenuation: true }));
      scene.add(particles);

      const pointer = { x: 0, y: 0 };
      const target = { x: 0, y: 0 };
      let width = 1, height = 1, raf = 0, lastRender = 0, disposed = false;
      const resize = () => {
        const rect = studio.getBoundingClientRect();
        width = Math.max(1, rect.width); height = Math.max(1, rect.height);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.position.z = width < 760 ? 10.5 : 8.5;
        camera.updateProjectionMatrix();
        sculpture.position.set(width < 760 ? 1.45 : 2.05, width < 760 ? .15 : .05, 0);
        sculpture.scale.setScalar(width < 760 ? .66 : .88);
      };
      const onPointer = (event) => {
        target.x = (event.clientX / Math.max(1, window.innerWidth) - .5) * 2;
        target.y = (event.clientY / Math.max(1, window.innerHeight) - .5) * 2;
      };
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('resize', resize, { passive: true });
      resize();

      // GSAP scroll-linked movement: the sculpture gently recedes as the hero gives way to work.
      if (window.ScrollTrigger) {
        gsap.to(sculpture.scale, {
          x: sculpture.scale.x * .62, y: sculpture.scale.y * .62, z: sculpture.scale.z * .62,
          ease: 'none', scrollTrigger: { trigger: studio, start: 'top top', end: 'bottom top', scrub: 1, invalidateOnRefresh: true }
        });
        gsap.to(sculpture.position, {
          x: sculpture.position.x + .7, y: sculpture.position.y + .35,
          ease: 'none', scrollTrigger: { trigger: studio, start: 'top top', end: 'bottom top', scrub: 1 }
        });
      }

      const render = (time) => {
        if (disposed) return;
        raf = requestAnimationFrame(render);
        if (document.hidden || time - lastRender < 28) return; // cap near 35 fps for a decorative layer
        lastRender = time;
        pointer.x += (target.x - pointer.x) * .035;
        pointer.y += (target.y - pointer.y) * .035;
        knot.rotation.x += .0022; knot.rotation.y += .003;
        shell.rotation.x -= .0011; shell.rotation.y += .0016;
        inner.rotation.y -= .002;
        sculpture.rotation.y = pointer.x * .14 + Math.sin(time * .00022) * .12;
        sculpture.rotation.x = pointer.y * .08 + Math.sin(time * .0003) * .05;
        particles.rotation.y += .00035;
        particles.rotation.x = pointer.y * .025;
        renderer.render(scene, camera);
      };
      const studioVisibility = new IntersectionObserver(([entry]) => {
        if (disposed) return;
        if (entry.isIntersecting && !raf) raf = requestAnimationFrame(render);
        else if (!entry.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
      });
      studioVisibility.observe(studio);
      threeScene = { renderer, scene, resize, dispose: () => {
        disposed = true; cancelAnimationFrame(raf); studioVisibility.disconnect();
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('resize', resize);
        scene.traverse((obj) => { if (obj.geometry) obj.geometry.dispose(); if (obj.material) { if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose()); else obj.material.dispose(); } });
        renderer.dispose(); canvas.remove();
      }};
      document.addEventListener('visibilitychange', () => { if (!document.hidden && !disposed && raf) renderer.render(scene, camera); });
    } catch (error) {
      const canvas = studio.querySelector('#portfolioThreeCanvas');
      if (canvas) canvas.remove();
      console.warn('[Portfolio Three.js] Decorative scene could not start:', error);
    }
  }

  // Scroll reveals for content not already animated by the site's IntersectionObserver.
  // Keep the original .v-reveal system intact to avoid competing transforms.
  if (!reduceMotion && window.ScrollTrigger) {
    // Do not hide project cards behind ScrollTrigger: this portfolio has a custom scroller.
    // Keep project cards visible without pointer-driven tilt or movement.
    gsap.utils.toArray('.project-marquee-wrap .project-tile').forEach((card) => {
      gsap.set(card, { autoAlpha: 1, y: 0, rotateX: 0 });
    });
    gsap.utils.toArray('.keyword-chip').forEach((chip, i) => {
      gsap.fromTo(chip, { y: 14, autoAlpha: .25 }, {
        y: 0, autoAlpha: 1, duration: .45, ease: 'power2.out',
        scrollTrigger: { trigger: chip, start: 'top 94%', once: true }
      });
    });
    gsap.utils.toArray('.v-contact h2, .v-contact-row').forEach((el, i) => {
      gsap.fromTo(el, { y: i ? 24 : 48, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: .8, delay: i * .08, ease: 'power3.out',
        scrollTrigger: { trigger: '.v-contact', start: 'top 72%', once: true }
      });
    });
  }

  // Project cards no longer tilt/follow the pointer. Use explicit click or drag to interact.

  // Recalculate triggers after fonts and existing embedded project content finish loading.
  window.addEventListener('load', () => {
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    updateProgress();
  }, { once: true });
  window.addEventListener('resize', () => {
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    if (threeScene) threeScene.resize();
  }, { passive: true });
})();
