// public/js/game3d.js
(function () {
  function showFatal(msg) {
    console.error(msg);
    const box =
      document.getElementById("errorBox") ||
      (() => {
        const d = document.createElement("div");
        d.id = "errorBox";
        d.style.cssText =
          "position:absolute;left:12px;right:12px;top:60px;background:rgba(200,30,30,0.95);color:#fff;padding:12px;border-radius:8px;z-index:9999;white-space:pre-wrap;";
        document.body.appendChild(d);
        return d;
      })();
    box.style.display = "block";
    box.textContent =
      typeof msg === "string"
        ? msg
        : msg && msg.stack
        ? msg.stack
        : JSON.stringify(msg);
  }

  try {
    // ===== Check Payment & Timer =====
    let expiry = localStorage.getItem("expiry");
    if (!expiry || Date.now() > parseInt(expiry)) {
      alert("⚠️ Please pay ₹10 to play for 1 hour.");
      window.location.href = "/";
      throw new Error("No valid expiry; redirecting to home.");
    }
    expiry = parseInt(expiry);

    // ===== THREE.js Setup =====
    if (typeof THREE === "undefined") {
      throw new Error("Three.js not loaded. Confirm CDN is included.");
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 10);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    // ===== Lights =====
    scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7).normalize();
    scene.add(directionalLight);

    // ===== Map Selection =====
    const selectedMapId = parseInt(localStorage.getItem("selectedMap") || "1");
    const mapConfigs = {
      1: { name: "🌲 Forest", tex: "/textures/grass.jpg", sky: 0x87ceeb },
      2: { name: "🏜️ Desert", tex: "/textures/desert.jpg", sky: 0xffd27f },
      3: { name: "🏙️ City Road", tex: "/textures/road.jpg", sky: 0x555555 },
      4: { name: "🍂 Seasons", tex: "/textures/seasons.jpg", sky: 0x99cc66 },
    };
    const map = mapConfigs[selectedMapId] || mapConfigs[1];
    scene.background = new THREE.Color(map.sky);

    const loader = new THREE.TextureLoader();
    loader.load(
      map.tex,
      (tex) => {
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(50, 50);
        const ground = new THREE.Mesh(
          new THREE.PlaneGeometry(1000, 1000),
          new THREE.MeshLambertMaterial({ map: tex })
        );
        ground.rotation.x = -Math.PI / 2;
        scene.add(ground);
      },
      undefined,
      (err) => {
        showFatal("Failed to load texture: " + map.tex + " Error: " + err);
      }
    );

    // ===== Car Factory =====
    function createCar(type) {
      const group = new THREE.Group();
      const wheelGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.5, 16);
      const wheelMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
      
      function createWheel(x, z, r = 0.4) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.5, 16), wheelMaterial);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.4, z);
        return wheel;
      }

      if (type === 1) {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2, 0.5, 4),
          new THREE.MeshLambertMaterial({ color: 0xff0000 })
        );
        body.position.y = 0.5; group.add(body);
        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.5, 2),
          new THREE.MeshLambertMaterial({ color: 0x990000 })
        );
        roof.position.set(0, 1, -0.2); group.add(roof);
        group.add(createWheel(-1, -1.5)); group.add(createWheel(1, -1.5));
        group.add(createWheel(-1, 1.5)); group.add(createWheel(1, 1.5));
      } else if (type === 2) {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.5, 0.4, 5),
          new THREE.MeshLambertMaterial({ color: 0x0000ff })
        );
        body.position.y = 0.4; group.add(body);
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.3, 0.45, 5),
          new THREE.MeshLambertMaterial({ color: 0xffffff })
        );
        stripe.position.y = 0.45; group.add(stripe);
        group.add(createWheel(-1, -1.5)); group.add(createWheel(1, -1.5));
        group.add(createWheel(-1, 1.5)); group.add(createWheel(1, 1.5));
      } else if (type === 3) {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.5, 1, 4.5),
          new THREE.MeshLambertMaterial({ color: 0x008000 })
        );
        body.position.y = 0.7; group.add(body);
        const roofRack = new THREE.Mesh(
          new THREE.BoxGeometry(2, 0.2, 3),
          new THREE.MeshLambertMaterial({ color: 0x444444 })
        );
        roofRack.position.y = 1.3; group.add(roofRack);
        group.add(createWheel(-1, -1.5)); group.add(createWheel(1, -1.5));
        group.add(createWheel(-1, 1.5)); group.add(createWheel(1, 1.5));
      } else if (type === 4) {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 0.6, 4.2),
          new THREE.MeshLambertMaterial({ color: 0xffff00 })
        );
        body.position.y = 0.5; group.add(body);
        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 0.4, 2),
          new THREE.MeshLambertMaterial({ color: 0xcccc00 })
        );
        roof.position.set(0, 1, -0.2); group.add(roof);
        group.add(createWheel(-1, -1.5)); group.add(createWheel(1, -1.5));
        group.add(createWheel(-1, 1.5)); group.add(createWheel(1, 1.5));
      } else if (type === 5) { // Offroad Truck
        const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, 5.5), new THREE.MeshLambertMaterial({ color: 0x8b4513 }));
        body.position.y = 0.9; group.add(body);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1, 3), new THREE.MeshLambertMaterial({ color: 0xa0522d }));
        cab.position.set(0, 1.6, -0.8); group.add(cab);
        group.add(createWheel(-1.3, -2, 0.6)); group.add(createWheel(1.3, -2, 0.6));
        group.add(createWheel(-1.3, 2, 0.6)); group.add(createWheel(1.3, 2, 0.6));
      } else if (type === 6) { // Purple Drifter
        const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 4.8), new THREE.MeshLambertMaterial({ color: 0x8a2be2 }));
        body.position.y = 0.3; group.add(body);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 2.5), new THREE.MeshLambertMaterial({ color: 0x4b0082 }));
        roof.position.set(0, 0.5, 0.5); group.add(roof);
        group.add(createWheel(-1, -1.5)); group.add(createWheel(1, -1.5));
        group.add(createWheel(-1, 1.5)); group.add(createWheel(1, 1.5));
      }

      return group;
    }

    // ===== Car Stats =====
    const carStatsMap = {
      1: { name: "Red Racer", accel: 0.06, handling: 0.05, brake: 0.05 },
      2: { name: "Blue Sports", accel: 0.08, handling: 0.06, brake: 0.05 },
      3: { name: "Green SUV", accel: 0.04, handling: 0.04, brake: 0.06 },
      4: { name: "Yellow Sedan", accel: 0.05, handling: 0.05, brake: 0.055 },
      5: { name: "Offroad Truck", accel: 0.03, handling: 0.03, brake: 0.08 },
      6: { name: "Purple Drifter", accel: 0.07, handling: 0.08, brake: 0.04 }
    };

    let selectedCar = parseInt(localStorage.getItem("selectedCar") || "1");
    let car = createCar(selectedCar);
    scene.add(car);
    car.position.set(0, 0, 0);
    let stats = carStatsMap[selectedCar] || carStatsMap[1];

    // ===== Obstacles =====
    const obstacles = [];
    for (let i = 0; i < 20; i++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2, 2, 2),
        new THREE.MeshLambertMaterial({ color: 0x008800 })
      );
      box.position.set((Math.random() - 0.5) * 200, 1, (Math.random() - 0.5) * 200);
      scene.add(box);
      obstacles.push(box);
    }

    // ===== Car Movement =====
    let speed = 0, angle = 0;
    const keys = {};
    document.addEventListener("keydown", (e) => (keys[e.key] = true));
    document.addEventListener("keyup", (e) => (keys[e.key] = false));

    function moveCar() {
      if (keys["ArrowUp"]) speed += stats.accel;
      if (keys["ArrowDown"]) speed -= stats.brake;
      if (keys["ArrowLeft"]) angle += stats.handling;
      if (keys["ArrowRight"]) angle -= stats.handling;

      speed *= 0.98; // friction
      car.position.x += Math.sin(angle) * speed;
      car.position.z += Math.cos(angle) * speed;
      car.rotation.y = angle;
    }

    // ===== Collision Detection =====
    function checkCollisions() {
      const carBox = new THREE.Box3().setFromObject(car);
      for (const obs of obstacles) {
        const obsBox = new THREE.Box3().setFromObject(obs);
        if (carBox.intersectsBox(obsBox)) return true;
      }
      return false;
    }

    // ===== Camera Follow =====
    function updateCamera() {
      const relativeCameraOffset = new THREE.Vector3(0, 5, -10);
      const cameraOffset = relativeCameraOffset.applyMatrix4(car.matrixWorld);
      camera.position.lerp(cameraOffset, 0.1);
      camera.lookAt(car.position);
    }

    // ===== HUD =====
    const hud = document.createElement("div");
    hud.id = "hud";
    hud.style.cssText =
      "position:absolute;left:18px;top:12px;padding:12px;background:rgba(0,0,0,0.7);color:#fff;border-radius:10px;font-weight:600;z-index:10;font-family:sans-serif;width:280px;";
    document.body.appendChild(hud);

    // ===== Speedometer Canvas =====
    const speedoCanvas = document.createElement("canvas");
    speedoCanvas.width = 180;
    speedoCanvas.height = 180;
    speedoCanvas.style.cssText =
      "position:fixed;bottom:20px;right:20px;width:180px;height:180px;z-index:12;background:rgba(0,0,0,0.5);border-radius:50%;pointer-events:none;";
    document.body.appendChild(speedoCanvas);
    const speedoCtx = speedoCanvas.getContext("2d");

    let isPaused = false;
    let pausedAt = 0;
    let displayedSpeed = 0;

    // ===== Pause Buttons / Overlay =====
    const pauseBtn = document.createElement("button");
    pauseBtn.textContent = "⏸ Pause";
    pauseBtn.style.cssText =
      "position:absolute;right:20px;top:20px;padding:8px 14px;background:#ff3333;color:#fff;font-weight:bold;border:none;border-radius:8px;cursor:pointer;z-index:11;";
    document.body.appendChild(pauseBtn);

    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;left:0;top:0;width:100%;height:100%;background:rgba(0,0,0,0.85);color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;z-index:20;font-size:2rem;text-align:center;";
    overlay.innerHTML = `
      <p>⏸ Game Paused</p>
      <button id="resumeBtn" style="margin:12px;padding:10px 18px;background:#28a745;color:#fff;font-weight:bold;border:none;border-radius:8px;cursor:pointer;">▶ Resume</button>
      <button id="restartBtn" style="margin:12px;padding:10px 18px;background:#ffc107;color:#000;font-weight:bold;border:none;border-radius:8px;cursor:pointer;">🔄 Restart</button>
      <button id="homeBtn" style="margin:12px;padding:10px 18px;background:#007bff;color:#fff;font-weight:bold;border:none;border-radius:8px;cursor:pointer;">🏠 Home</button>
    `;
    document.body.appendChild(overlay);

    const countdownOverlay = document.createElement("div");
    countdownOverlay.style.cssText =
      "position:fixed;left:0;top:0;width:100%;height:100%;background:rgba(0,0,0,0.75);color:#fff;display:none;align-items:center;justify-content:center;z-index:25;font-size:5rem;font-weight:bold;";
    document.body.appendChild(countdownOverlay);

    pauseBtn.addEventListener("click", () => {
      isPaused = true;
      pausedAt = Date.now();
      overlay.style.display = "flex";
    });

    overlay.querySelector("#resumeBtn").addEventListener("click", () => {
      overlay.style.display = "none";
      let count = 3;
      countdownOverlay.style.display = "flex";
      countdownOverlay.textContent = count;
      const interval = setInterval(() => {
        count--;
        if (count > 0) countdownOverlay.textContent = count;
        else {
          countdownOverlay.textContent = "GO!";
          setTimeout(() => {
            countdownOverlay.style.display = "none";
            isPaused = false;
            expiry += Date.now() - pausedAt;
          }, 800);
          clearInterval(interval);
        }
      }, 1000);
    });

    overlay.querySelector("#restartBtn").addEventListener("click", () => {
      window.location.href = "game3d.html";
    });

    overlay.querySelector("#homeBtn").addEventListener("click", () => {
      window.location.href = "index.html";
    });

    // ===== HUD + Speedometer Update =====
    function updateHUD() {
      if (!isPaused) {
        const now = Date.now();
        let timeLeft = Math.floor((expiry - now) / 1000);
        if (timeLeft <= 0) {
          hud.textContent = "Time Left: 0:00";
          alert("⏰ Time's up! Game Over.");
          localStorage.removeItem("paid");
          localStorage.removeItem("expiry");
          window.location.href = "/";
          return;
        }
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;

        const targetSpeed = speed * 120;
        displayedSpeed += (targetSpeed - displayedSpeed) * 0.1;
        const kph = Math.abs(displayedSpeed).toFixed(0);
        const pct = Math.min(Math.abs(displayedSpeed) / 240, 1) * 100;

        // Text HUD
        hud.innerHTML = `
          🚗 ${stats.name}<br>
          🗺️ ${map.name}<br>
          ⏳ Time Left: ${minutes}:${seconds.toString().padStart(2,"0")}<br>
          
        `;

        // ===== Speedometer Semi-Circle with Color Zones =====
        const ctx = speedoCtx;
        ctx.clearRect(0, 0, speedoCanvas.width, speedoCanvas.height);
        const cx = speedoCanvas.width / 2;
        const cy = speedoCanvas.height / 2;
        const radius = 80;

        // Bottom semi-circle background
        ctx.beginPath();
        ctx.arc(cx, cy, radius, Math.PI * 0.75, Math.PI * 2.25, false);
        ctx.fillStyle = "#111";
        ctx.fill();

        // Colored zones
        function drawArcZone(startKph, endKph, color) {
          const startAngle = Math.PI * 0.75 + (Math.PI * 1.5 * startKph) / 240;
          const endAngle = Math.PI * 0.75 + (Math.PI * 1.5 * endKph) / 240;
          ctx.beginPath();
          ctx.arc(cx, cy, radius - 5, startAngle, endAngle);
          ctx.strokeStyle = color;
          ctx.lineWidth = 8;
          ctx.stroke();
        }
        drawArcZone(0, 80, "#0f0");    // Green
        drawArcZone(80, 160, "#ff0");  // Yellow
        drawArcZone(160, 240, "#f00"); // Red

        // Ticks
        ctx.strokeStyle = "#fff";
        const tickCount = 12;
        for (let i = 0; i <= tickCount; i++) {
          const angle = Math.PI * 0.75 + (Math.PI * 1.5 * i) / tickCount;
          const x1 = cx + Math.cos(angle) * (radius - 10);
          const y1 = cy + Math.sin(angle) * (radius - 10);
          const x2 = cx + Math.cos(angle) * (radius - 2);
          const y2 = cy + Math.sin(angle) * (radius - 2);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        // Needle
        const needleAngle = Math.PI * 0.75 + (Math.PI * 1.5 * Math.min(kph, 240)) / 240;
        ctx.strokeStyle = "#ff3333";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(needleAngle) * (radius - 15), cy + Math.sin(needleAngle) * (radius - 15));
        ctx.stroke();

        // Center dot
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#ff3333";
        ctx.fill();

        // Speed text
        ctx.fillStyle = "#fff";
        ctx.font = "20px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${kph} KPH`, cx, cy + 45);
      }

      requestAnimationFrame(updateHUD);
    }
    updateHUD();

    // ===== Animation Loop =====
    let lastSafePosition = car.position.clone();
    let shakeIntensity = 0;
    function animate() {
      requestAnimationFrame(animate);
      if (!isPaused) {
        moveCar();
        if (checkCollisions()) {
          car.position.copy(lastSafePosition);
          speed = -speed * 0.6;
          car.position.x -= Math.sin(angle) * 0.5;
          car.position.z -= Math.cos(angle) * 0.5;
          shakeIntensity = 0.2;
        } else {
          lastSafePosition.copy(car.position);
        }
        if (shakeIntensity > 0) {
          camera.position.x += (Math.random() - 0.5) * shakeIntensity;
          camera.position.y += (Math.random() - 0.5) * shakeIntensity;
          shakeIntensity *= 0.9;
        }
      }
      updateCamera();
      renderer.render(scene, camera);
    }
    animate();

    // ===== Resize Handler =====
    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    console.log("Game initialized successfully.");
  } catch (err) {
    showFatal(err);
  }
})();