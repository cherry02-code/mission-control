import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js';

// --- 1. GLOBE SETUP ---
const scene = new THREE.Scene();

const container = document.getElementById('earth-container');

const camera = new THREE.PerspectiveCamera(
    75,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
container.appendChild(renderer.domElement);

// Earth Sphere
const geometry = new THREE.SphereGeometry(5, 64, 64);

const textureLoader = new THREE.TextureLoader();

const earthTexture = textureLoader.load(
    'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg'
);

const material = new THREE.MeshPhongMaterial({
    map: earthTexture,
    shininess: 5
});

const earth = new THREE.Mesh(geometry, material);

scene.add(earth);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const sunLight = new THREE.PointLight(0xffffff, 1.2);
sunLight.position.set(10, 10, 10);

scene.add(sunLight);

// Camera Position
camera.position.z = 12;

// Controls
const controls = new OrbitControls(camera, renderer.domElement);

// --- 2. ROCKET CALCULATOR ---
window.calculate = function () {

    const m0 = parseFloat(
        document.getElementById("initialMass").value
    );

    const m1 = parseFloat(
        document.getElementById("finalMass").value
    );

    const ve = parseFloat(
        document.getElementById("velocity").value
    );

    const resultEl = document.getElementById("result");

    if (!m0 || !m1 || !ve) {
        resultEl.innerText = "Please enter all values!";
        return;
    }

    if (m0 <= m1) {
        resultEl.innerText =
            "Initial mass must be greater than final mass!";
        return;
    }

    const deltaV = ve * Math.log(m0 / m1);

    let suggestion = "";

    if (deltaV < 7800) {
        suggestion = "Need more Delta-V for orbit!";
    } else {
        suggestion = "Efficient rocket design!";
    }

    resultEl.innerText =
        `Delta-V: ${deltaV.toFixed(2)} m/s\n${suggestion}`;
};

// --- 3. ISS TRACKER ---
// --- 3. LIVE ISS SYSTEM ---

/* ISS OBJECT */

const issGeometry = new THREE.SphereGeometry(0.12, 32, 32);

const issMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff
});

const iss = new THREE.Mesh(
    issGeometry,
    issMaterial
);

scene.add(iss);

/* ORBIT RING */

const orbitGeometry = new THREE.TorusGeometry(
    7,
    0.01,
    16,
    100
);

const orbitMaterial = new THREE.MeshBasicMaterial({
    color: 0x44ccff
});

const orbitRing = new THREE.Mesh(
    orbitGeometry,
    orbitMaterial
);

orbitRing.rotation.x = Math.PI / 2;

scene.add(orbitRing);

/* ISS TRAIL */

const trailPoints = [];
const trailGeometry = new THREE.BufferGeometry();

const trailMaterial = new THREE.LineBasicMaterial({
    color: 0x66e0ff
});

const trailLine = new THREE.Line(
    trailGeometry,
    trailMaterial
);

scene.add(trailLine);

/* FETCH ISS */

async function getISS() {

    try {

        const response = await fetch(
            "https://corsproxy.io/?https://api.wheretheiss.at/v1/satellites/25544"
        );

        const data = await response.json();

        /* TELEMETRY */

        document.getElementById("latitude").innerText =
            data.latitude.toFixed(2) + "°";

        document.getElementById("longitude").innerText =
            data.longitude.toFixed(2) + "°";

        document.getElementById("altitude").innerText =
            data.altitude.toFixed(2) + " km";

        document.getElementById("speed").innerText =
            data.velocity.toFixed(0) + " km/h";

        /* LAT/LONG TO 3D POSITION */

        const lat =
            data.latitude * (Math.PI / 180);

        const lon =
            -data.longitude * (Math.PI / 180);

        const radius = 7;

        const x =
            radius * Math.cos(lat) * Math.cos(lon);

        const y =
            radius * Math.sin(lat);

        const z =
            radius * Math.cos(lat) * Math.sin(lon);

        iss.position.set(x, y, z);

        /* ORBIT TRAIL */

        trailPoints.push(
            new THREE.Vector3(x, y, z)
        );

        if (trailPoints.length > 300) {
            trailPoints.shift();
        }

        trailGeometry.setFromPoints(trailPoints);

    }

    catch(error){

        console.error("ISS ERROR:", error);

    }

}

/* ASTRONAUT COUNT */

async function getCrew() {

    try {

        const response = await fetch(
            "https://corsproxy.io/?http://api.open-notify.org/astros.json"
        );

        const data = await response.json();

        document.getElementById("crew").innerText =
            data.number;

    }

    catch(error){

        console.log(error);

    }

}

/* BUTTON */

const refreshBtn =
    document.getElementById("refreshBtn");

if (refreshBtn) {

    refreshBtn.addEventListener(
        "click",
        () => {

            getISS();
            getCrew();

        }
    );

}

/* AUTO UPDATE */

setInterval(getISS, 5000);

setInterval(getCrew, 15000);

/* INITIAL LOAD */

getISS();

getCrew();

// --- 4. ANIMATION LOOP ---
function animate() {

    requestAnimationFrame(animate);

    earth.rotation.y += 0.0015;

    controls.update();

    renderer.render(scene, camera);
}

animate();

// --- 5. RESPONSIVE RESIZE ---
window.addEventListener('resize', () => {

    camera.aspect =
        container.clientWidth / container.clientHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

});

animate();
