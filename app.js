let fetchedRestaurants = [];
let currentLat = null;
let currentLon = null;

/* -----------------------
   GPS 搜尋
------------------------*/
function startLocationSearch() {

    const statusBox = document.getElementById('status-message');
    statusBox.innerText = "📡 取得 GPS 中...";

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            currentLat = pos.coords.latitude;
            currentLon = pos.coords.longitude;

            fetchNearbyRestaurants(currentLat, currentLon);
        },
        (err) => {
            console.error(err);
            alert("GPS 失敗，請改用自訂位置");
        }
    );
}

/* -----------------------
   自訂位置搜尋（新增重點）
------------------------*/
function startSearch() {

    const location = document.getElementById('location-input').value.trim();
    const statusBox = document.getElementById('status-message');

    if (!location) {
        alert("請輸入位置");
        return;
    }

    statusBox.innerText = "📍 解析位置中...";

    const apiKey = "91accb4af5c4445c8ed797ce96315f2b";

    fetch(`https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(location)}&apiKey=${apiKey}`)
        .then(res => res.json())
        .then(data => {

            if (!data.features.length) {
                alert("找不到位置");
                return;
            }

            const coords = data.features[0].geometry.coordinates;

            currentLon = coords[0];
            currentLat = coords[1];

            fetchNearbyRestaurants(currentLat, currentLon);
        })
        .catch(err => {
            console.error(err);
            alert("位置查詢失敗");
        });
}

/* -----------------------
   查附近餐廳
------------------------*/
function fetchNearbyRestaurants(lat, lon) {

    const statusBox = document.getElementById('status-message');
    statusBox.innerText = "🔍 搜尋餐廳中...";

    const apiKey = "91accb4af5c4445c8ed797ce96315f2b";
    const radius = 1000;

    const url = `https://api.geoapify.com/v2/places?categories=catering.restaurant,catering.cafe,catering.fast_food&filter=circle:${lon},${lat},${radius}&limit=20&apiKey=${apiKey}`;

    fetch(url)
        .then(res => res.json())
        .then(data => {

            statusBox.innerText = "";

            fetchedRestaurants = data.features.map((f, i) => ({
                name: f.properties.name || "未命名",
                address: f.properties.formatted || "",
                lat: f.properties.lat,
                lon: f.properties.lon
            }));

            renderList();
        })
        .catch(err => {
            console.error(err);
            alert("搜尋失敗");
        });
}

/* -----------------------
   顯示列表
------------------------*/
function renderList() {

    const list = document.getElementById('restaurant-list');
    const count = document.getElementById('list-count-text');

    list.innerHTML = "";

    count.innerText = `附近店家 (${fetchedRestaurants.length})`;

    fetchedRestaurants.forEach(r => {
        list.innerHTML += `
            <div class="restaurant-item">
                <b>🍴 ${r.name}</b><br>
                <small>${r.address}</small>
            </div>
        `;
    });

    document.getElementById('list-section').classList.remove('hidden');
}

/* -----------------------
   隨機選店
------------------------*/
function drawRandom() {

    const r = fetchedRestaurants[Math.floor(Math.random() * fetchedRestaurants.length)];

    document.getElementById('result-section').classList.remove('hidden');

    document.getElementById('result-name').innerText = r.name;
    document.getElementById('result-address').innerText = r.address;

    document.getElementById('result-map-link').href =
        `https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lon}`;
}

/* -----------------------
   返回
------------------------*/
function backToSearch() {
    document.getElementById('result-section').classList.add('hidden');
}

function toggleAccordion() {
    const body = document.getElementById('accordion-body');
    const arrow = document.getElementById('arrow-icon');

    const isHidden = body.classList.toggle('hidden');

    if (isHidden) {
        arrow.innerText = '▼';
    } else {
        arrow.innerText = '▲';
    }
}