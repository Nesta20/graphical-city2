// Main application
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111122);

// Camera 
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 30, 50);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Controls 
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.screenSpacePanning = true;
controls.maxPolarAngle = Math.PI; 
controls.minDistance = 10;
controls.maxDistance = 100;

// Texture 
const textureLoader = new THREE.TextureLoader();

// textures
let windowTexture, brickTexture, brickNormalMap, brickRoughnessMap;

textureLoader.load('https://threejs.org/examples/textures/uv_grid_opengl.jpg', function(texture) {
    windowTexture = texture;
    windowTexture.wrapS = windowTexture.wrapT = THREE.RepeatWrapping;
    windowTexture.repeat.set(4, 4);
});

textureLoader.load('https://threejs.org/examples/textures/brick_diffuse.jpg', function(texture) {
    brickTexture = texture;
    brickTexture.wrapS = brickTexture.wrapT = THREE.RepeatWrapping;
    brickTexture.repeat.set(2, 2);
});

textureLoader.load('https://threejs.org/examples/textures/brick_normal.jpg', function(texture) {
    brickNormalMap = texture;
    brickNormalMap.wrapS = brickNormalMap.wrapT = THREE.RepeatWrapping;
    brickNormalMap.repeat.set(2, 2);
});

textureLoader.load('https://threejs.org/examples/textures/brick_roughness.jpg', function(texture) {
    brickRoughnessMap = texture;
    brickRoughnessMap.wrapS = brickRoughnessMap.wrapT = THREE.RepeatWrapping;
    brickRoughnessMap.repeat.set(2, 2);
});

// Lighting setup
const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
scene.add(ambientLight);

// Directional light (sunlight)
const directionalLight = new THREE.DirectionalLight(0xfffae5, 0.8);
directionalLight.position.set(1, 1, 1);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 1024;
directionalLight.shadow.mapSize.height = 1024;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 500;
directionalLight.shadow.camera.left = -50;
directionalLight.shadow.camera.right = 50;
directionalLight.shadow.camera.top = 50;
directionalLight.shadow.camera.bottom = -50;
scene.add(directionalLight);

// Point lights 
const pointLights = [];
function createPointLights() {
    const lightPositions = [
        { x: -20, z: -20 }, { x: 20, z: -20 },
        { x: -20, z: 20 }, { x: 20, z: 20 },
        { x: 0, z: -20 }, { x: 0, z: 20 },
        { x: -20, z: 0 }, { x: 20, z: 0 }
    ];
    
    lightPositions.forEach(pos => {
        const pointLight = new THREE.PointLight(0xffaa33, 1, 30);
        pointLight.position.set(pos.x, 8, pos.z);
        pointLight.castShadow = true;
        pointLight.shadow.mapSize.width = 512;
        pointLight.shadow.mapSize.height = 512;
        pointLight.shadow.camera.near = 0.5;
        pointLight.shadow.camera.far = 30;
        scene.add(pointLight);
        pointLights.push(pointLight);
        
        
        const bulbGeometry = new THREE.SphereGeometry(0.5, 16, 16);
        const bulbMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xffdd99,
            emissive: 0xffaa33,
            emissiveIntensity: 0.5
        });
        const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial);
        bulb.position.copy(pointLight.position);
        scene.add(bulb);
        
    
        const poleGeometry = new THREE.CylinderGeometry(0.2, 0.3, 8, 8);
        const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x444444 });
        const pole = new THREE.Mesh(poleGeometry, poleMaterial);
        pole.position.set(pos.x, 4, pos.z);
        scene.add(pole);
    });
}

// Spotlights 
const spotlights = [];
function createSpotlights() {
    const spotlightPositions = [
        { x: -15, z: -15, angle: Math.PI/4 },
        { x: 15, z: -15, angle: -Math.PI/4 },
        { x: -15, z: 15, angle: 3*Math.PI/4 },
        { x: 15, z: 15, angle: -3*Math.PI/4 }
    ];
    
    spotlightPositions.forEach((pos, i) => {
        const spotlight = new THREE.SpotLight(0x4488ff, 2, 40, Math.PI/6, 0.5, 1);
        spotlight.position.set(pos.x, 15, pos.z);
        spotlight.target.position.set(pos.x + Math.cos(pos.angle)*20, 0, pos.z + Math.sin(pos.angle)*20);
        spotlight.castShadow = true;
        spotlight.shadow.mapSize.width = 1024;
        spotlight.shadow.mapSize.height = 1024;
        spotlight.shadow.camera.near = 0.5;
        spotlight.shadow.camera.far = 40;
        scene.add(spotlight);
        scene.add(spotlight.target);
        spotlights.push(spotlight);
        
        
        const housingGeometry = new THREE.CylinderGeometry(0.8, 1, 2, 16);
        const housingMaterial = new THREE.MeshStandardMaterial({ color: 0x222222 });
        const housing = new THREE.Mesh(housingGeometry, housingMaterial);
        housing.position.copy(spotlight.position);
        housing.position.y -= 1;
        scene.add(housing);
    });
}

// Ground with texture
const groundGeometry = new THREE.PlaneGeometry(100, 100);
const groundMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x333344,
    roughness: 0.8,
    metalness: 0.2
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// City components
const buildings = [];
const cars = [];
const drones = [];
let carsMoving = true;
let drones1Moving = true;
let drones2Moving = true;
let isDaytime = true;
let pointLightsEnabled = true;
let spotlightsEnabled = true;

// Create buildings 
function createBuildings() {
    const buildingColors = [
        0x445588, 0x556699, 0x6677aa, 0x7788bb,
        0x8899cc, 0x99aadd, 0xaabbee, 0xbbccff
    ];
    
    for (let i = 0; i < 8; i++) {
        const width = 3 + Math.random() * 4;
        const depth = 3 + Math.random() * 4;
        const height = 10 + Math.random() * 20;
        
        const geometry = new THREE.BoxGeometry(width, height, depth);
        
        // materials for different buildings
        let material;
        if (i < 2) {
            // Flat shading for low-poly buildings
            material = new THREE.MeshLambertMaterial({ 
                color: buildingColors[i],
                flatShading: true
            });
        } else if (i < 5) {
            // Gouraud shading 
            material = new THREE.MeshLambertMaterial({ 
                color: buildingColors[i],
                map: i === 3 ? windowTexture : brickTexture
            });
        } else {
            // Phong shading 
            material = new THREE.MeshPhongMaterial({ 
                color: buildingColors[i],
                shininess: 80,
                map: windowTexture,
                normalMap: brickNormalMap,
                normalScale: new THREE.Vector2(0.5, 0.5)
            });
        }
        
        const building = new THREE.Mesh(geometry, material);
        building.castShadow = true;
        building.receiveShadow = true;
        
        const row = Math.floor(i / 4);
        const col = i % 4;
        building.position.x = (col - 1.5) * 15;
        building.position.z = (row - 1) * 15;
        building.position.y = height / 2;
        
        scene.add(building);
        buildings.push(building);
        
        if (Math.random() > 0.5) {
            const antennaGeometry = new THREE.CylinderGeometry(0.2, 0.5, 3, 6);
            const antennaMaterial = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });
            const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
            antenna.position.set(
                building.position.x,
                building.position.y + height / 2 + 1.5,
                building.position.z
            );
            scene.add(antenna);
        }
        
        // environment mapping to one building
        if (i === 7) {
            const envGeometry = new THREE.SphereGeometry(2, 32, 32);
            const envMaterial = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                metalness: 1.0,
                roughness: 0.1,
                envMap: createEnvMap()
            });
            const envSphere = new THREE.Mesh(envGeometry, envMaterial);
            envSphere.position.set(
                building.position.x,
                building.position.y + height / 2 + 2,
                building.position.z
            );
            scene.add(envSphere);
        }
    }
}

// environment map
function createEnvMap() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    
    context.fillStyle = '#224477';
    context.fillRect(0, 0, 128, 128);
    
    context.fillStyle = '#aaccff';
    context.beginPath();
    context.arc(64, 64, 30, 0, Math.PI * 2);
    context.fill();
    
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
}

// flying cars
function createCars() {
    const carColors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00];
    
    for (let i = 0; i < 4; i++) {
        const carGroup = new THREE.Group();
        
        const bodyGeometry = new THREE.BoxGeometry(2, 0.5, 1);
        const bodyMaterial = new THREE.MeshPhongMaterial({ 
            color: carColors[i],
            shininess: 100,
            specular: 0x555555
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.25;
        carGroup.add(body);
        
        const topGeometry = new THREE.BoxGeometry(1.5, 0.5, 0.8);
        const topMaterial = new THREE.MeshPhongMaterial({ 
            color: carColors[i],
            shininess: 100,
            specular: 0x555555
        });
        const top = new THREE.Mesh(topGeometry, topMaterial);
        top.position.y = 0.75;
        carGroup.add(top);
        
        const propulsionGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16);
        const propulsionMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xcccccc,
            metalness: 0.8,
            roughness: 0.2
        });
        const leftPropulsion = new THREE.Mesh(propulsionGeometry, propulsionMaterial);
        leftPropulsion.position.set(-0.8, 0.1, 0);
        leftPropulsion.rotation.x = Math.PI / 2;
        carGroup.add(leftPropulsion);
        
        const rightPropulsion = new THREE.Mesh(propulsionGeometry, propulsionMaterial);
        rightPropulsion.position.set(0.8, 0.1, 0);
        rightPropulsion.rotation.x = Math.PI / 2;
        carGroup.add(rightPropulsion);
        
        const headlightGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const headlightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
        
        const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        leftHeadlight.position.set(-0.7, 0.3, -0.5);
        carGroup.add(leftHeadlight);
        
        const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        rightHeadlight.position.set(0.7, 0.3, -0.5);
        carGroup.add(rightHeadlight);
        
        const headlight = new THREE.PointLight(0xffffff, 0.5, 10);
        headlight.position.set(0, 0.3, -0.5);
        carGroup.add(headlight);
        
        carGroup.position.y = 5 + i * 2;
        carGroup.userData = {
            originalY: carGroup.position.y,
            speed: 0.05 + Math.random() * 0.05,
            angle: Math.random() * Math.PI * 2,
            radius: 15 + Math.random() * 5
        };
        
        scene.add(carGroup);
        cars.push(carGroup);
    }
}

// drones
function createDrones() {
    const droneColors = [0xffffff, 0xdddddd, 0xaaaaaa, 0x888888];
    
    for (let i = 0; i < 4; i++) {
        const droneGroup = new THREE.Group();
        
        const bodyGeometry = new THREE.BoxGeometry(1, 0.2, 1);
        const bodyMaterial = new THREE.MeshPhongMaterial({ 
            color: droneColors[i],
            shininess: 50,
            specular: 0x333333
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        droneGroup.add(body);

        const propellerGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.05, 8);
        const propellerMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x333333,
            metalness: 0.7,
            roughness: 0.3
        });
        
        for (let j = 0; j < 4; j++) {
            const angle = (j / 4) * Math.PI * 2;
            const propeller = new THREE.Mesh(propellerGeometry, propellerMaterial);
            propeller.position.set(Math.cos(angle) * 1.2, 0.1, Math.sin(angle) * 1.2);
            propeller.rotation.x = Math.PI / 2;
            propeller.userData = { rotationSpeed: 0.1 };
            droneGroup.add(propeller);
        }
        
        const ledGeometry = new THREE.SphereGeometry(0.05, 8, 8);
        const redLed = new THREE.Mesh(ledGeometry, new THREE.MeshBasicMaterial({ color: 0xff0000 }));
        redLed.position.set(0, 0.15, 0.5);
        droneGroup.add(redLed);
        
        const greenLed = new THREE.Mesh(ledGeometry, new THREE.MeshBasicMaterial({ color: 0x00ff00 }));
        greenLed.position.set(0, 0.15, -0.5);
        droneGroup.add(greenLed);
        
        const row = Math.floor(i / 2);
        const col = i % 2;
        droneGroup.position.set(
            (col - 0.5) * 15,
            8,
            (row - 0.5) * 15
        );
        
        droneGroup.userData = {
            originalY: 8,
            hoverSpeed: 0.001,
            hoverOffset: i
        };
        
        scene.add(droneGroup);
        drones.push(droneGroup);
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    controls.update();
    
    if (carsMoving) {
        cars.forEach((car, index) => {
            car.userData.angle += car.userData.speed;
            car.position.x = Math.cos(car.userData.angle) * car.userData.radius;
            car.position.z = Math.sin(car.userData.angle) * car.userData.radius;
            
            car.rotation.y = -car.userData.angle - Math.PI / 2;
            
            car.position.y = car.userData.originalY + Math.sin(Date.now() * 0.001 + index) * 0.5;
        });
    }
    
    drones.forEach((drone, index) => {
        const shouldAnimate = (index < 2 && drones1Moving) || (index >= 2 && drones2Moving);
        
        if (shouldAnimate) {
        
            drone.children.slice(1).forEach(propeller => {
                if (propeller.userData) {
                    propeller.rotation.z += propeller.userData.rotationSpeed;
                }
            });
            
            drone.position.y = drone.userData.originalY + 
                Math.sin(Date.now() * drone.userData.hoverSpeed + drone.userData.hoverOffset) * 0.5;
        }
    });
    
    renderer.render(scene, camera);
}

// Setup event listeners
function setupEventListeners() {
    // cars movement
    document.getElementById('toggleCars').addEventListener('click', () => {
        carsMoving = !carsMoving;
    });
    
    // drones 1-2
    document.getElementById('toggleDrones1').addEventListener('click', () => {
        drones1Moving = !drones1Moving;
    });
    
    // drones 3-4
    document.getElementById('toggleDrones2').addEventListener('click', () => {
        drones2Moving = !drones2Moving;
    });
    
    // day/night
    document.getElementById('toggleDayNight').addEventListener('click', () => {
        isDaytime = !isDaytime;
        if (isDaytime) {
            directionalLight.intensity = 0.8;
            directionalLight.color.set(0xfffae5);
            scene.background = new THREE.Color(0x111122);
            ambientLight.intensity = 0.3;
        } else {
            directionalLight.intensity = 0.1;
            directionalLight.color.set(0x4466aa);
            scene.background = new THREE.Color(0x000011);
            ambientLight.intensity = 0.1;
        }
    });
    
    // Adjust directional light intensity
    document.getElementById('dirLightIntensity').addEventListener('input', (e) => {
        directionalLight.intensity = parseFloat(e.target.value);
    });
    
    // point lights
    document.getElementById('togglePointLights').addEventListener('click', () => {
        pointLightsEnabled = !pointLightsEnabled;
        pointLights.forEach(light => {
            light.visible = pointLightsEnabled;
        });
    });
    
    // spotlights
    document.getElementById('toggleSpotlights').addEventListener('click', () => {
        spotlightsEnabled = !spotlightsEnabled;
        spotlights.forEach(light => {
            light.visible = spotlightsEnabled;
        });
    });
    
    // Change shading type
    document.getElementById('shadingType').addEventListener('change', (e) => {
        const shadingType = e.target.value;
        
        buildings.forEach((building, i) => {
            if (building.material instanceof THREE.MeshLambertMaterial || 
                building.material instanceof THREE.MeshPhongMaterial) {
                
                if (shadingType === 'flat') {
                    building.material.flatShading = true;
                } else {
                    building.material.flatShading = false;
                    
                    if (shadingType === 'gouraud') {
                        // Convert to Lambert material for Gouraud shading
                        const newMaterial = new THREE.MeshLambertMaterial({
                            color: building.material.color,
                            map: building.material.map
                        });
                        building.material.dispose();
                        building.material = newMaterial;
                    } else if (shadingType === 'phong') {
                        // Convert to Phong material for Phong shading
                        const newMaterial = new THREE.MeshPhongMaterial({
                            color: building.material.color,
                            shininess: 80,
                            map: building.material.map,
                            normalMap: building.material.normalMap
                        });
                        building.material.dispose();
                        building.material = newMaterial;
                    }
                }
                building.material.needsUpdate = true;
            }
        });
    });
    
    // Handle window resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// Initialize the scene
function init() {
    // Wait for textures to load before creating buildings
    setTimeout(() => {
        createBuildings();
        createCars();
        createDrones();
        createPointLights();
        createSpotlights();
        setupEventListeners();
        animate();
    }, 500);
}

init();