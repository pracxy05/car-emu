// public/js/shop.js
(function () {
  if (typeof THREE === "undefined") {
    alert("Three.js is not loaded! Check CDN in shop.html.");
    return;
  }

  // ====== Car Data ======
  const cars = [
    { id: 1, name: "Red Racer", speed: 180, stats: { speed: 4, handling: 3, brake: 2 } },
    { id: 2, name: "Blue Sports", speed: 220, stats: { speed: 5, handling: 4, brake: 3 } },
    { id: 3, name: "Green SUV", speed: 150, stats: { speed: 3, handling: 2, brake: 4 } },
    { id: 4, name: "Yellow Sedan", speed: 160, stats: { speed: 3, handling: 3, brake: 3 } },
    // New cars
    { id: 5, name: "Offroad Truck", speed: 140, stats: { speed: 2, handling: 2, brake: 5 } },
    { id: 6, name: "Purple Drifter", speed: 200, stats: { speed: 4, handling: 5, brake: 3 } }
  ];

  // --- Initialization Logic ---
  let ownedCars = JSON.parse(localStorage.getItem("ownedCars") || "[]");
  // Ensure the first car (id: 1) is always owned by default
  if (!ownedCars.includes(1)) {
    ownedCars.push(1);
    localStorage.setItem("ownedCars", JSON.stringify(ownedCars));
  }
  let selectedCar = parseInt(localStorage.getItem("selectedCar") || "1");
  // Set starting index to the selected car, if found
  let initialIndex = cars.findIndex(car => car.id === selectedCar);
  let currentIndex = initialIndex !== -1 ? initialIndex : 0;
  
  // ====== DOM Elements ======
  const nameEl = document.getElementById("carName");
  const speedEl = document.getElementById("carSpeed");
  const statSpeedEl = document.getElementById("carStatSpeed");
  const statHandlingEl = document.getElementById("carStatHandling");
  const statBrakeEl = document.getElementById("carStatBrake");
  const buyBtn = document.getElementById("buyBtn");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  // You also need the home button ID if it exists in your HTML (e.g., homeBtn)
  // const homeBtn = document.getElementById("homeBtn");

  // ====== Three.js Preview Setup ======
  const canvas = document.getElementById("carPreview");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
  camera.position.set(0, 2, 6);

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.8));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1);
  dirLight.position.set(5, 10, 7);
  scene.add(dirLight);

  let carMesh = null;

  // Car factory (same as in game3d.js) - Ensures correct model rendering
  function createCar(type) {
    const group = new THREE.Group();
    const wheelMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
    
    function makeWheel(x, z, r = 0.4) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.5, 16), wheelMaterial);
      w.rotation.z = Math.PI / 2;
      w.position.set(x, 0.4, z);
      return w;
    }

    if (type === 1) { // Red Racer
      const body = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 4), new THREE.MeshLambertMaterial({ color: 0xff0000 }));
      body.position.y = 0.5; group.add(body);
      group.add(makeWheel(-1, -1.5)); group.add(makeWheel(1, -1.5));
      group.add(makeWheel(-1, 1.5)); group.add(makeWheel(1, 1.5));
    } else if (type === 2) { // Blue Sports
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.4, 5), new THREE.MeshLambertMaterial({ color: 0x0000ff }));
      body.position.y = 0.4; group.add(body);
      group.add(makeWheel(-1, -1.5)); group.add(makeWheel(1, -1.5));
      group.add(makeWheel(-1, 1.5)); group.add(makeWheel(1, 1.5));
    } else if (type === 3) { // Green SUV
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1, 4.5), new THREE.MeshLambertMaterial({ color: 0x008000 }));
      body.position.y = 0.7; group.add(body);
      group.add(makeWheel(-1, -1.5)); group.add(makeWheel(1, -1.5));
      group.add(makeWheel(-1, 1.5)); group.add(makeWheel(1, 1.5));
    } else if (type === 4) { // Yellow Sedan
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 4.2), new THREE.MeshLambertMaterial({ color: 0xffff00 }));
      body.position.y = 0.5; group.add(body);
      group.add(makeWheel(-1, -1.5)); group.add(makeWheel(1, -1.5));
      group.add(makeWheel(-1, 1.5)); group.add(makeWheel(1, 1.5));
    } else if (type === 5) { // Offroad Truck
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, 5.5), new THREE.MeshLambertMaterial({ color: 0x8b4513 }));
      body.position.y = 0.9; group.add(body);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1, 3), new THREE.MeshLambertMaterial({ color: 0xa0522d }));
      cab.position.set(0, 1.6, -0.8); group.add(cab);
      group.add(makeWheel(-1.3, -2, 0.6)); group.add(makeWheel(1.3, -2, 0.6));
      group.add(makeWheel(-1.3, 2, 0.6)); group.add(makeWheel(1.3, 2, 0.6));
    } else if (type === 6) { // Purple Drifter
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 4.8), new THREE.MeshLambertMaterial({ color: 0x8a2be2 }));
      body.position.y = 0.3; group.add(body);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 2.5), new THREE.MeshLambertMaterial({ color: 0x4b0082 }));
      roof.position.set(0, 0.5, 0.5); group.add(roof);
      group.add(makeWheel(-1, -1.5)); group.add(makeWheel(1, -1.5));
      group.add(makeWheel(-1, 1.5)); group.add(makeWheel(1, 1.5));
    }

    return group;
  }

  function updateCarPreview() {
    if (carMesh) scene.remove(carMesh);
    const carData = cars[currentIndex];
    carMesh = createCar(carData.id);
    scene.add(carMesh);

    // Update UI
    nameEl.textContent = carData.name;
    speedEl.textContent = carData.speed + " KPH";
    statSpeedEl.textContent = carData.stats.speed;
    statHandlingEl.textContent = carData.stats.handling;
    statBrakeEl.textContent = carData.stats.brake;

    // --- Button Logic (Select/Buy) ---
    if (ownedCars.includes(carData.id)) {
      if (selectedCar === carData.id) {
        buyBtn.textContent = "Selected ✔";
        buyBtn.className = "btn select"; // Using a general 'select' class for styling
        buyBtn.disabled = true; // Disable if already selected
      } else {
        buyBtn.textContent = "Select";
        buyBtn.className = "btn select";
        buyBtn.disabled = false;
      }
    } else {
      buyBtn.textContent = "Buy ₹100";
      buyBtn.className = "btn buy"; // Using a general 'buy' class for styling
      buyBtn.disabled = false;
    }
  }

  // Navigation buttons
  prevBtn.onclick = () => {
    currentIndex = (currentIndex - 1 + cars.length) % cars.length;
    updateCarPreview();
  };
  nextBtn.onclick = () => {
    currentIndex = (currentIndex + 1) % cars.length;
    updateCarPreview();
  };

  buyBtn.onclick = () => {
    const carData = cars[currentIndex];
    
    if (!ownedCars.includes(carData.id)) {
      // Logic for BUYING the car (Simulated purchase)
      if (confirm(`Do you want to buy the ${carData.name} for ₹100?`)) {
        // In a real app, you'd check coins here. Assuming purchase is successful:
        ownedCars.push(carData.id);
        localStorage.setItem("ownedCars", JSON.stringify(ownedCars));
        alert(`🎉 You bought the ${carData.name}!`);
      } else {
        return;
      }
    }
    
    // Logic for SELECTING the car
    selectedCar = carData.id;
    localStorage.setItem("selectedCar", selectedCar);
    
    window.dispatchEvent(new CustomEvent("carChanged", { detail: { carId: selectedCar } }));
    
    updateCarPreview();
  };

  // ====== Rotation Controls (Auto + Drag) ======
  let autoRotate = true;
  let isDragging = false;
  let lastX = 0;
  let rotationSpeed = 0.01;

  canvas.addEventListener("mousedown", (e) => {
    isDragging = true;
    autoRotate = false;
    lastX = e.clientX;
  });
  canvas.addEventListener("mouseup", () => {
    isDragging = false;
    setTimeout(() => (autoRotate = true), 2000); // resume auto-spin after 2s
  });
  canvas.addEventListener("mousemove", (e) => {
    if (isDragging && carMesh) {
      const delta = e.clientX - lastX;
      carMesh.rotation.y += delta * 0.01;
      lastX = e.clientX;
    }
  });

  // Touch events for mobile
  canvas.addEventListener("touchstart", (e) => {
    isDragging = true;
    autoRotate = false;
    lastX = e.touches[0].clientX;
  });
  canvas.addEventListener("touchend", () => {
    isDragging = false;
    setTimeout(() => (autoRotate = true), 2000);
  });
  canvas.addEventListener("touchmove", (e) => {
    if (isDragging && carMesh) {
      const delta = e.touches[0].clientX - lastX;
      carMesh.rotation.y += delta * 0.01;
      lastX = e.touches[0].clientX;
    }
  });

  // ====== Animation Loop (Handles Rotation) ======
  function animate() {
    requestAnimationFrame(animate);
    if (carMesh && autoRotate) {
      carMesh.rotation.y += rotationSpeed;
    }
    renderer.render(scene, camera);
  }
  animate();

  // Resize Handling
  window.addEventListener("resize", () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  });

  // Init
  updateCarPreview();
})();