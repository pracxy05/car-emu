// public/js/maps.js

// List of maps
const maps = [
  { id: 1, name: "🌳 Forest Map", texture: "/textures/grass.jpg" },
  { id: 2, name: "🏜️ Desert Map", texture: "/textures/desert.jpg" },
  { id: 3, name: "🏙️ City Map", texture: "/textures/road.jpg" },
  { id: 3, name: "forest Map", texture: "/textures/seasons.jpg" }
];

const mapList = document.getElementById("mapList");

// Load selected map
let selectedMap = parseInt(localStorage.getItem("selectedMap") || "1");

maps.forEach(map => {
  const div = document.createElement("div");
  div.className = "shop-item";
  div.innerHTM// public/js/maps.js
(function () {
  const maps = [
    { id: "countryside", name: "Countryside", price: 35000, texture: "/textures/grass.jpg" },
    { id: "desert", name: "Desert", price: 35000, texture: "/textures/desert.jpg" },
    { id: "highway", name: "Highway", price: 0, texture: "/textures/road.png" },
    { id: "seasons", name: "Seasons", price: 85000, texture: "/textures/seasons.png" }
  ];

  let coins = parseInt(localStorage.getItem("coins") || "0");
  let ownedMaps = JSON.parse(localStorage.getItem("ownedMaps") || "[\"highway\"]"); // default unlocked
  let selectedMap = localStorage.getItem("selectedMap") || "highway";

  const coinDisplay = document.getElementById("coinDisplay");
  const container = document.getElementById("mapContainer");

  function updateCoins() {
    coinDisplay.textContent = `Coins: ${coins}`;
    localStorage.setItem("coins", coins);
  }

  function renderMaps() {
    container.innerHTML = "";
    maps.forEach(map => {
      const card = document.createElement("div");
      card.className = "map-card";

      if (selectedMap === map.id) {
        card.classList.add("map-selected");
      }

      if (!ownedMaps.includes(map.id) && map.price > 0) {
        card.classList.add("locked");
      }

      card.innerHTML = `
        <div class="map-title">${map.name}</div>
        <div class="map-price">
          ${ownedMaps.includes(map.id) ? "✔ Owned" : `💰 ${map.price}`}
        </div>
      `;

      card.onclick = () => {
        if (ownedMaps.includes(map.id)) {
          selectedMap = map.id;
          localStorage.setItem("selectedMap", selectedMap);
          renderMaps();
          alert(`✅ Selected Map: ${map.name}`);
        } else {
          if (coins >= map.price) {
            coins -= map.price;
            ownedMaps.push(map.id);
            localStorage.setItem("ownedMaps", JSON.stringify(ownedMaps));
            updateCoins();
            renderMaps();
            alert(`🎉 You unlocked ${map.name}!`);
          } else {
            alert("❌ Not enough coins to unlock this map.");
          }
        }
      };

      container.appendChild(card);
    });
  }

  updateCoins();
  renderMaps();
})();
L = `
    <span>${map.name}</span>
    <button class="btn selectBtn">${selectedMap === map.id ? "✅ Selected" : "Select"}</button>
  `;

  const btn = div.querySelector(".selectBtn");
  btn.addEventListener("click", () => {
    selectedMap = map.id;
    localStorage.setItem("selectedMap", map.id);
    document.querySelectorAll(".selectBtn").forEach(b => (b.textContent = "Select"));
    btn.textContent = "✅ Selected";
    alert(`${map.name} selected!`);
  });

  mapList.appendChild(div);
});
