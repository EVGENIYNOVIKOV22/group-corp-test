let scene, camera, renderer, controls;
let mesh, videoTexture;
let video = document.getElementById('video');
let rotationSpeed = 0.01;
let isVideoLoaded = false;

const videoInput = document.getElementById('videoInput');
const shapeSelect = document.getElementById('shapeSelect');
const rotationSpeedInput = document.getElementById('rotationSpeed');
const speedValue = document.getElementById('speedValue');
const playPauseBtn = document.getElementById('playPauseBtn');
const resetBtn = document.getElementById('resetBtn');
const canvasContainer = document.getElementById('canvas-container');
const instructions = document.getElementById('instructions');

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);

    camera = new THREE.PerspectiveCamera(
        75,
        canvasContainer.clientWidth / canvasContainer.clientHeight,
        0.1,
        1000
    );
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    
    canvasContainer.innerHTML = '';
    canvasContainer.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2;
    controls.maxDistance = 20;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    window.addEventListener('resize', onWindowResize);
    
    animate();
}

function createGeometry(type) {
    let geometry;
    
    switch(type) {
        case 'plane':
            geometry = new THREE.PlaneGeometry(4, 3);
            break;
        case 'cube':
            geometry = new THREE.BoxGeometry(3, 3, 3);
            break;
        case 'sphere':
            geometry = new THREE.SphereGeometry(2, 32, 32);
            break;
        case 'cylinder':
            geometry = new THREE.CylinderGeometry(1.5, 1.5, 3, 32);
            break;
        case 'torus':
            geometry = new THREE.TorusGeometry(2, 0.8, 16, 100);
            break;
        case 'cone':
            geometry = new THREE.ConeGeometry(2, 3, 32);
            break;
        default:
            geometry = new THREE.PlaneGeometry(4, 3);
    }
    
    return geometry;
}

function createMesh(shapeType) {
    if (mesh) {
        scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
    }

    const geometry = createGeometry(shapeType);
    
    let material;
    if (isVideoLoaded && videoTexture) {
        material = new THREE.MeshStandardMaterial({
            map: videoTexture,
            side: THREE.DoubleSide,
            roughness: 0.5,
            metalness: 0.2
        });
    } else {
        material = new THREE.MeshStandardMaterial({
            color: 0x667eea,
            side: THREE.DoubleSide,
            roughness: 0.5,
            metalness: 0.2
        });
    }

    mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
}

function loadVideo(file) {
    const url = URL.createObjectURL(file);
    video.src = url;
    
    video.addEventListener('loadeddata', () => {
        isVideoLoaded = true;
        
        videoTexture = new THREE.VideoTexture(video);
        videoTexture.minFilter = THREE.LinearFilter;
        videoTexture.magFilter = THREE.LinearFilter;
        videoTexture.format = THREE.RGBFormat;
        
        createMesh(shapeSelect.value);
        
        playPauseBtn.disabled = false;
        playPauseBtn.textContent = '⏸️ Пауза';
        video.play();
        
        if (instructions) {
            instructions.style.display = 'none';
        }
    });
}

function animate() {
    requestAnimationFrame(animate);

    if (mesh) {
        mesh.rotation.x += rotationSpeed;
        mesh.rotation.y += rotationSpeed;
    }

    controls.update();
    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = canvasContainer.clientWidth / canvasContainer.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
}

videoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        loadVideo(file);
    }
});

shapeSelect.addEventListener('change', (e) => {
    if (scene) {
        createMesh(e.target.value);
    }
});

rotationSpeedInput.addEventListener('input', (e) => {
    rotationSpeed = parseFloat(e.target.value);
    speedValue.textContent = rotationSpeed.toFixed(3);
});

playPauseBtn.addEventListener('click', () => {
    if (video.paused) {
        video.play();
        playPauseBtn.textContent = '⏸️ Пауза';
    } else {
        video.pause();
        playPauseBtn.textContent = '▶️ Воспроизвести';
    }
});

resetBtn.addEventListener('click', () => {
    if (mesh) {
        mesh.rotation.x = 0;
        mesh.rotation.y = 0;
        mesh.rotation.z = 0;
    }
    
    camera.position.set(0, 0, 5);
    controls.reset();
});

init();
