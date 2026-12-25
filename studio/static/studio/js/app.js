import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { FilesetResolver, HandLandmarker } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const stage = document.getElementById("stage");
const video = document.getElementById("webcam");
const loading = document.getElementById("loading");
const gestureText = document.getElementById("gestureText");
const cameraStatus = document.getElementById("cameraStatus");
const startButton = document.getElementById("startCamera");

let scene, camera, renderer, points, geometry, handLandmarker;
let currentShape = "sphere", handX = 0, handY = 0, spread = 1, targetSpread = 1;
let rotationTarget = 0, pinchMode = false, lastVideoTime = -1;
const COUNT = 6500;
const positions = new Float32Array(COUNT * 3);
const colors = new Float32Array(COUNT * 3);
const base = new Float32Array(COUNT * 3);
const color = new THREE.Color();

function makePointCloud() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(55, stage.clientWidth / stage.clientHeight, 0.1, 100);
  camera.position.z = 12;
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight);
  renderer.domElement.className = "particle-canvas";
  stage.insertBefore(renderer.domElement, stage.querySelector(".stage-label"));
  geometry = new THREE.BufferGeometry();
  for (let i = 0; i < COUNT; i++) {
    const u = Math.random(), v = Math.random();
    const theta = 2 * Math.PI * u, phi = Math.acos(2 * v - 1);
    const r = 2.3 + Math.random() * 1.2;
    base[i*3] = r * Math.sin(phi) * Math.cos(theta);
    base[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
    base[i*3+2] = r * Math.cos(phi);
    positions.set(base.subarray(i*3, i*3+3), i*3);
    color.setHSL(0.25 + Math.random() * 0.18, 0.95, 0.55 + Math.random()*0.2);
    colors[i*3] = color.r; colors[i*3+1] = color.g; colors[i*3+2] = color.b;
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  points = new THREE.Points(geometry, material);
  scene.add(points);
  window.addEventListener("resize", resize);
  animate();
}
function resize() {
  if (!renderer) return;
  camera.aspect = stage.clientWidth / stage.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(stage.clientWidth, stage.clientHeight);
}
function shapePoint(i, time) {
  const t = i / COUNT, a = t * Math.PI * 2;
  if (currentShape === "spiral" || pinchMode) {
    const angle = a * 8 + time * 0.35, r = 0.25 + t * 3.5;
    return [Math.cos(angle)*r, (t-.5)*5, Math.sin(angle)*r];
  }
  if (currentShape === "wave") {
    const x = (t-.5)*8, z = Math.sin(t*90+time)*1.2;
    return [x, Math.sin(t*35+time*1.4)*1.5, z];
  }
  if (currentShape === "galaxy") {
    const arm = i % 4, r = Math.sqrt(t)*4;
    const a2 = arm*Math.PI/2 + r*1.8 + time*.18;
    return [Math.cos(a2)*r, (Math.random()-.5)*.16, Math.sin(a2)*r];
  }
  const b = i*2.399963;
  const y = 1 - 2*(i+.5)/COUNT;
  const rr = Math.sqrt(1-y*y);
  return [Math.cos(b)*rr*3, y*3, Math.sin(b)*rr*3];
}
function animate(ms=0) {
  requestAnimationFrame(animate);
  const time = ms * 0.001;
  spread += (targetSpread - spread) * 0.08;
  if (points) {
    for (let i=0;i<COUNT;i++) {
      const p = shapePoint(i,time);
      const k = i*3;
      positions[k] = p[0]*spread;
      positions[k+1] = p[1]*spread;
      positions[k+2] = p[2]*spread;
    }
    geometry.attributes.position.needsUpdate = true;
    points.rotation.y += (rotationTarget - points.rotation.y) * 0.035;
    points.rotation.x += ((handY*.45) - points.rotation.x) * .025;
    points.position.x += (handX*1.3 - points.position.x) * .04;
    points.rotation.y += 0.0015;
    renderer.render(scene,camera);
  }
}
function fingersExtended(lm) {
  // Approximate finger extension using fingertip distance from the palm base.
  const tips = [8,12,16,20], bases = [5,9,13,17];
  return tips.reduce((n,tip,j) => n + (lm[tip].y < lm[bases[j]].y ? 1 : 0), 0);
}
function updateGesture(result) {
  if (!result.landmarks || !result.landmarks.length) {
    gestureText.textContent = "Gesture: show your hand";
    return;
  }
  const lm = result.landmarks[0];
  handX = (0.5 - lm[9].x) * 2;
  handY = (0.5 - lm[9].y) * 2;
  rotationTarget = handX * 1.8;
  const pinch = Math.hypot(lm[4].x-lm[8].x, lm[4].y-lm[8].y) < 0.055;
  const extended = fingersExtended(lm);
  pinchMode = pinch;
  if (pinch) {
    targetSpread = .72; gestureText.textContent = "Gesture: pinch · spiral mode";
  } else if (extended >= 3) {
    targetSpread = 1.35; gestureText.textContent = "Gesture: open palm · expand";
  } else {
    targetSpread = .48; gestureText.textContent = "Gesture: closed hand · attract";
  }
}
async function setupHandTracking() {
  const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
  handLandmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task", delegate: "CPU" },
    runningMode: "VIDEO", numHands: 1
  });
}
async function startCamera() {
  startButton.disabled = true;
  cameraStatus.textContent = "Requesting camera permission…";
  try {
    await setupHandTracking();
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false });
    video.srcObject = stream;
    await video.play();
    cameraStatus.textContent = "Camera connected. Show your hand!";
    startButton.textContent = "✓ Camera active";
    loading.style.display = "none";
    detectLoop();
  } catch (err) {
    console.error(err);
    cameraStatus.textContent = "Could not start camera. Allow permission and refresh the page.";
    startButton.disabled = false;
    startButton.textContent = "◎ Try camera again";
  }
}
function detectLoop() {
  if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    const result = handLandmarker.detectForVideo(video, performance.now());
    updateGesture(result);
  }
  requestAnimationFrame(detectLoop);
}
document.querySelectorAll(".shape-btn").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".shape-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  currentShape = btn.dataset.shape;
  pinchMode = false;
}));
startButton.addEventListener("click", startCamera);
makePointCloud();
