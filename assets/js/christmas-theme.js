(() => {
  const initChristmasToggle = () => {
    const toggle = document.getElementById("christmas-toggle");
    if (!toggle) return;

    const label = toggle.querySelector(".christmas-toggle-label");
    let sceneState = null;
    let loadingScene = null;

    const savedMode = (() => {
      try {
        return localStorage.getItem("christmasMode") === "true";
      } catch {
        return false;
      }
    })();

    const startThreeScene = async () => {
      if (sceneState || loadingScene) return loadingScene;

      loadingScene = import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js")
        .then((THREE) => {
          if (!document.body.classList.contains("festive-theme")) return;

          const canvas = document.createElement("canvas");
          canvas.className = "christmas-three-scene";
          canvas.setAttribute("aria-hidden", "true");
          document.body.prepend(canvas);

          const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
          renderer.setSize(window.innerWidth, window.innerHeight, false);
          renderer.setClearColor(0x000000, 0);

          const scene = new THREE.Scene();
          const aspect = window.innerWidth / window.innerHeight;
          const viewHeight = 10;
          const camera = new THREE.OrthographicCamera(
            -viewHeight * aspect / 2,
            viewHeight * aspect / 2,
            viewHeight / 2,
            -viewHeight / 2,
            0.1,
            100
          );
          camera.position.z = 20;

          // A light, slow snowfall across the viewport.
          const flakeCount = window.innerWidth < 600 ? 260 : 520;
          const flakePositions = new Float32Array(flakeCount * 3);
          const flakeSpeeds = new Float32Array(flakeCount);
          const viewWidth = viewHeight * aspect;
          for (let i = 0; i < flakeCount; i += 1) {
            flakePositions[i * 3] = (Math.random() - 0.5) * viewWidth;
            flakePositions[i * 3 + 1] = (Math.random() - 0.5) * viewHeight;
            flakePositions[i * 3 + 2] = (Math.random() - 0.5) * 8;
            flakeSpeeds[i] = 0.006 + Math.random() * 0.012;
          }

          const snowGeometry = new THREE.BufferGeometry();
          snowGeometry.setAttribute("position", new THREE.BufferAttribute(flakePositions, 3));
          const snow = new THREE.Points(
            snowGeometry,
            new THREE.PointsMaterial({
              color: 0xeaf5ff,
              size: window.innerWidth < 600 ? 0.055 : 0.07,
              transparent: true,
              opacity: 0.78,
              depthWrite: false,
              sizeAttenuation: false
            })
          );
          scene.add(snow);

          // A small, softly lit tree sits in the lower right as a holiday accent.
          const tree = new THREE.Group();
          const treeX = viewWidth / 2 - Math.min(1.25, viewWidth * 0.2);
          tree.position.set(treeX, -2.7, 2);
          const evergreen = new THREE.MeshStandardMaterial({
            color: 0x155b43,
            roughness: 0.82,
            metalness: 0.05,
            transparent: true,
            opacity: 0.82
          });

          [
            { radius: 0.62, height: 1.45, y: 0.95 },
            { radius: 0.48, height: 1.2, y: 1.72 },
            { radius: 0.34, height: 0.95, y: 2.36 }
          ].forEach((tier) => {
            const mesh = new THREE.Mesh(
              new THREE.ConeGeometry(tier.radius, tier.height, 9),
              evergreen
            );
            mesh.position.y = tier.y;
            tree.add(mesh);
          });

          const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.16, 0.55, 7),
            new THREE.MeshStandardMaterial({ color: 0x754522, roughness: 1 })
          );
          trunk.position.y = 0.25;
          tree.add(trunk);

          const ornamentMaterials = [
            new THREE.MeshStandardMaterial({ color: 0xc93b4c, metalness: 0.36, roughness: 0.3, emissive: 0x351018 }),
            new THREE.MeshStandardMaterial({ color: 0xe8c978, metalness: 0.52, roughness: 0.26, emissive: 0x33260c }),
            new THREE.MeshStandardMaterial({ color: 0x9edcf2, metalness: 0.35, roughness: 0.26, emissive: 0x102630 })
          ];
          for (let i = 0; i < 11; i += 1) {
            const y = 0.72 + Math.random() * 2.1;
            const spread = (2.9 - y) * 0.3;
            const angle = Math.random() * Math.PI * 2;
            const ornament = new THREE.Mesh(
              new THREE.SphereGeometry(0.075, 8, 8),
              ornamentMaterials[i % ornamentMaterials.length]
            );
            ornament.position.set(Math.cos(angle) * spread, y, Math.sin(angle) * spread + 0.12);
            tree.add(ornament);
          }

          const star = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.16, 0),
            new THREE.MeshStandardMaterial({
              color: 0xffe7a0,
              emissive: 0xffc951,
              emissiveIntensity: 0.9,
              metalness: 0.45,
              roughness: 0.2
            })
          );
          star.position.y = 3.02;
          tree.add(star);
          scene.add(tree);

          const ambient = new THREE.AmbientLight(0xc8e9ff, 1.55);
          const treeLight = new THREE.PointLight(0xffd77d, 7, 7);
          treeLight.position.set(treeX - 1.1, -0.7, 4);
          scene.add(ambient, treeLight);

          let frameId = 0;
          let active = true;
          const resize = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            const nextAspect = width / height;
            camera.left = -viewHeight * nextAspect / 2;
            camera.right = viewHeight * nextAspect / 2;
            camera.top = viewHeight / 2;
            camera.bottom = -viewHeight / 2;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height, false);
            tree.position.x = nextAspect * viewHeight / 2 - Math.min(1.25, nextAspect * viewHeight * 0.2);
            treeLight.position.x = tree.position.x - 1.1;
          };
          const animate = () => {
            if (!active || !document.body.classList.contains("festive-theme")) return;
            const positions = snowGeometry.attributes.position.array;
            const halfHeight = viewHeight / 2;
            const halfWidth = (viewHeight * window.innerWidth / window.innerHeight) / 2;
            for (let i = 0; i < flakeCount; i += 1) {
              const index = i * 3;
              positions[index + 1] -= flakeSpeeds[i];
              positions[index] += Math.sin((i + performance.now() * 0.0002)) * 0.0015;
              if (positions[index + 1] < -halfHeight) {
                positions[index + 1] = halfHeight;
                positions[index] = (Math.random() - 0.5) * halfWidth * 2;
              }
            }
            snowGeometry.attributes.position.needsUpdate = true;
            tree.rotation.y = Math.sin(performance.now() * 0.00015) * 0.08;
            renderer.render(scene, camera);
            frameId = window.requestAnimationFrame(animate);
          };

          window.addEventListener("resize", resize, { passive: true });
          animate();
          sceneState = {
            dispose() {
              active = false;
              window.cancelAnimationFrame(frameId);
              window.removeEventListener("resize", resize);
              snowGeometry.dispose();
              snow.material.dispose();
              const geometries = new Set();
              const materials = new Set();
              scene.traverse((object) => {
                if (!object.isMesh) return;
                if (object.geometry) geometries.add(object.geometry);
                if (Array.isArray(object.material)) object.material.forEach((material) => materials.add(material));
                else if (object.material) materials.add(object.material);
              });
              geometries.forEach((geometry) => geometry.dispose());
              materials.forEach((material) => material.dispose());
              renderer.dispose();
              canvas.remove();
              sceneState = null;
            }
          };
        })
        .catch((error) => {
          console.warn("Three.js holiday scene could not load; CSS theme remains active.", error);
        })
        .finally(() => {
          loadingScene = null;
        });

      return loadingScene;
    };

    const setMode = (enabled) => {
      document.body.classList.toggle("festive-theme", enabled);
      toggle.setAttribute("aria-pressed", String(enabled));
      toggle.setAttribute("aria-label", `Turn Christmas theme ${enabled ? "off" : "on"}`);
      if (label) label.textContent = `Christmas: ${enabled ? "On" : "Off"}`;

      try {
        localStorage.setItem("christmasMode", String(enabled));
      } catch {
        // The theme still works for this visit if storage is unavailable.
      }

      if (enabled) startThreeScene();
      else if (sceneState) sceneState.dispose();
    };

    setMode(savedMode);
    toggle.addEventListener("click", () => {
      setMode(!document.body.classList.contains("festive-theme"));
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChristmasToggle, { once: true });
  } else {
    initChristmasToggle();
  }
})();
