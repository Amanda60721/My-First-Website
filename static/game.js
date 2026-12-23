(() => {
  const $ = (id) => document.getElementById(id);
  const message = $("game-message");
  const startButton = $("start-button");
  const swingButton = $("swing-button");
  const feedback = $("feedback");

  if (typeof THREE === "undefined") {
    message.querySelector("h2").textContent = "UNABLE TO LOAD THE GAME";
    message.querySelector("p").textContent = "Check your internet connection and reload to load the 3D game library.";
    startButton.disabled = true;
    return;
  }

  const canvas = $("game-canvas");
  const field = $("field");
  const zone = $("zone");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bc7ca);
  scene.fog = new THREE.Fog(0x9bc7ca, 95, 220);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch (error) {
    console.error("WebGL initialization failed:", error);
    message.querySelector("h2").textContent = "3D IS UNAVAILABLE";
    message.querySelector("p").textContent = "This game needs a browser with WebGL enabled.";
    startButton.disabled = true;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);
  camera.position.set(0, 5.2, 15);
  camera.lookAt(0, 1.6, -15);
  scene.add(new THREE.HemisphereLight(0xe4f6ff, 0x4c5f31, 2.1));
  const sunlight = new THREE.DirectionalLight(0xffefcf, 2);
  sunlight.position.set(-20, 40, 20);
  scene.add(sunlight);

  const material = (color) => new THREE.MeshStandardMaterial({ color });
  const grass = material(0x3e8148);
  const dirt = material(0xb88358);
  const white = material(0xf4f1de);
  const dark = material(0x263e34);
  const shirt = material(0xe9e9da);
  const navy = material(0x273b35);
  const skin = material(0xc8916f);
  const lime = material(0xbfe837);

  function box(width, height, depth, mat, x, y, z, parent = scene) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function cylinder(radiusTop, radiusBottom, height, mat, x, y, z, parent = scene) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 16), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function sphere(radius, mat, x, y, z, parent = scene) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  box(220, 0.2, 220, grass, 0, -0.15, -45);
  for (let i = 0; i < 10; i++) {
    box(220, 0.01, 7, material(i % 2 ? 0x43894d : 0x397c43), 0, -0.04, -8 - i * 7);
  }

  const infieldShape = new THREE.Shape();
  infieldShape.moveTo(0, 4);
  infieldShape.lineTo(-22, -18);
  infieldShape.lineTo(0, -40);
  infieldShape.lineTo(22, -18);
  infieldShape.closePath();
  const infield = new THREE.Mesh(new THREE.ShapeGeometry(infieldShape), dirt);
  infield.rotation.x = -Math.PI / 2;
  infield.position.y = 0.01;
  scene.add(infield);

  // The field's shape coordinates map to world z after the rotation.
  infield.rotation.x = Math.PI / 2;
  const mound = cylinder(2, 2.4, 0.25, dirt, 0, 0.13, -18);
  mound.material = dirt;
  box(1.2, 0.07, 0.35, white, 0, 0.29, -18);
  const plate = box(1.1, 0.08, 0.85, white, 0, 0.06, 1);
  plate.rotation.y = Math.PI / 4;
  [[-17, -18], [0, -35], [17, -18]].forEach(([x, z]) => {
    const base = box(1, 0.1, 1, white, x, 0.08, z);
    base.rotation.y = Math.PI / 4;
  });

  box(150, 7, 2, dark, 0, 3.5, -82);
  box(150, 0.3, 2.3, lime, 0, 7.1, -82);
  for (let i = 0; i < 15; i++) {
    const row = box(160, 1.3, 3.5, material(i % 2 ? 0x526962 : 0x637b71), 0, 3 + i * 0.9, -86 - i * 2.3);
    row.rotation.x = -0.08;
  }
  box(27, 11, 1, material(0x172b22), 0, 15, -90);
  box(24, 0.3, 1.1, lime, 0, 20, -89.4);
  [-60, 60].forEach((x) => {
    cylinder(0.35, 0.35, 48, dark, x, 24, -65);
    box(14, 3, 2, white, x, 48, -65);
  });

  function player(x, z, uniform, facing) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = facing;
    scene.add(group);
    box(0.42, 1.2, 0.5, white, -0.28, 0.65, 0, group);
    box(0.42, 1.2, 0.5, white, 0.28, 0.65, 0, group);
    box(1.25, 1.35, 0.7, uniform, 0, 1.85, 0, group);
    sphere(0.4, skin, 0, 2.9, 0, group);
    cylinder(0.43, 0.43, 0.2, navy, 0, 3.24, 0, group);
    const leftArm = box(0.3, 1.15, 0.35, uniform, -0.8, 1.9, 0, group);
    leftArm.rotation.z = -0.4;
    const rightArm = box(0.3, 1.15, 0.35, uniform, 0.8, 1.9, 0, group);
    rightArm.rotation.z = 0.4;
    return group;
  }

  const pitcher = player(0, -18, shirt, 0);
  const batter = player(-2.2, 1.4, navy, -0.6);
  const bat = cylinder(0.1, 0.16, 2.8, material(0xd0a76e), 1.05, 2.7, 0, batter);
  bat.rotation.z = -0.65;
  const ball = sphere(0.16, white, 0, 2.3, -18);
  ball.visible = false;

  const state = {
    active: false, phase: "idle", balls: 0, strikes: 0, outs: 0,
    hits: 0, homeRuns: 0, aimX: 0.5, aimY: 0.5, pitch: null,
    phaseStarted: 0, lastTime: 0
  };
  const pitches = [
    { name: "FASTBALL", duration: 1500 },
    { name: "CHANGEUP", duration: 2000 },
    { name: "SLIDER", duration: 1750 }
  ];

  function resize() {
    const width = field.clientWidth;
    const height = field.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  function updateScore() {
    $("balls").textContent = state.balls;
    $("strikes").textContent = state.strikes;
    $("outs").textContent = state.outs;
    $("hits").textContent = state.hits;
    $("home-runs").textContent = state.homeRuns;
  }

  function setAim(event) {
    const rect = zone.getBoundingClientRect();
    state.aimX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    state.aimY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    $("reticle").style.left = `${state.aimX * 100}%`;
    $("reticle").style.top = `${state.aimY * 100}%`;
  }
  zone.addEventListener("pointerdown", (event) => {
    zone.setPointerCapture(event.pointerId);
    setAim(event);
  });
  zone.addEventListener("pointermove", setAim);

  function targetWorld(x, y) {
    const rect = zone.getBoundingClientRect();
    const fieldRect = field.getBoundingClientRect();
    const screenX = ((rect.left + x * rect.width - fieldRect.left) / fieldRect.width) * 2 - 1;
    const screenY = -((rect.top + y * rect.height - fieldRect.top) / fieldRect.height) * 2 + 1;
    const point = new THREE.Vector3(screenX, screenY, 0.5).unproject(camera);
    const direction = point.sub(camera.position).normalize();
    return camera.position.clone().add(direction.multiplyScalar(-camera.position.z / direction.z));
  }

  function beginPitch(now) {
    if (!state.active) return;
    const type = pitches[Math.floor(Math.random() * pitches.length)];
    const outside = Math.random() < 0.25;
    let x = 0.15 + Math.random() * 0.7;
    let y = 0.15 + Math.random() * 0.7;
    if (outside) {
      if (Math.random() < 0.5) x = Math.random() < 0.5 ? -0.18 : 1.18;
      else y = Math.random() < 0.5 ? -0.18 : 1.18;
    }
    state.pitch = { ...type, x, y, target: targetWorld(x, y) };
    state.phase = "pitch";
    state.phaseStarted = now;
    ball.visible = true;
    feedback.textContent = "";
    $("pitch-label").textContent = type.name;
    swingButton.disabled = false;
  }

  function finishGame() {
    state.active = false;
    state.phase = "idle";
    ball.visible = false;
    swingButton.disabled = true;
    $("pitch-label").textContent = "FINAL";
    message.querySelector(".message-kicker").textContent = "THAT'S THE BALLGAME";
    message.querySelector("h2").textContent = "NICE HITTING!";
    message.querySelector("p").textContent = `${state.homeRuns} home runs and ${state.hits} hits. Ready for another round?`;
    startButton.firstChild.textContent = "PLAY AGAIN ";
    message.hidden = false;
  }

  function finishPitch(text, now) {
    feedback.textContent = text;
    state.phase = "result";
    state.phaseStarted = now;
    swingButton.disabled = true;
    updateScore();
  }

  function strike(now, label) {
    state.strikes++;
    if (state.strikes >= 3) {
      state.outs++;
      state.strikes = 0;
      state.balls = 0;
      finishPitch(`${label} — STRIKEOUT!`, now);
    } else {
      finishPitch(`${label} — STRIKE ${state.strikes}`, now);
    }
  }

  function swing() {
    if (!state.active || state.phase !== "pitch") return;
    const now = performance.now();
    const progress = (now - state.phaseStarted) / state.pitch.duration;
    const timing = Math.abs(progress - 0.96);
    const aim = Math.hypot(state.aimX - state.pitch.x, state.aimY - state.pitch.y);
    batter.rotation.y = 0.8;
    if (timing <= 0.17 && aim <= 0.27) {
      const homeRun = timing <= 0.07 && aim <= 0.16;
      state.hits++;
      if (homeRun) state.homeRuns++;
      state.balls = 0;
      state.strikes = 0;
      state.flightStart = ball.position.clone();
      state.flightEnd = new THREE.Vector3((state.pitch.x - 0.5) * 28, homeRun ? 19 : 6, homeRun ? -95 : -45);
      finishPitch(homeRun ? "CRUSHED! HOME RUN!" : "CONTACT! BASE HIT!", now);
      state.phase = "flight";
    } else {
      strike(now, progress < 0.79 ? "TOO EARLY" : aim > 0.27 ? "MISSED IT" : "TOO LATE");
    }
  }

  swingButton.addEventListener("click", swing);
  window.addEventListener("keydown", (event) => {
    if (event.code === "Space" && state.active) {
      event.preventDefault();
      if (!event.repeat) swing();
    }
  });
  startButton.addEventListener("click", () => {
    Object.assign(state, { active: true, phase: "waiting", balls: 0, strikes: 0, outs: 0, hits: 0, homeRuns: 0 });
    updateScore();
    message.hidden = true;
    feedback.textContent = "GET READY";
    state.phaseStarted = performance.now();
  });

  function animate(now) {
    requestAnimationFrame(animate);
    if (state.active) {
      if (state.phase === "waiting" && now - state.phaseStarted > 1000) {
        beginPitch(now);
      } else if (state.phase === "pitch") {
        const progress = Math.min((now - state.phaseStarted) / state.pitch.duration, 1);
        ball.position.lerpVectors(new THREE.Vector3(0, 2.3, -18), state.pitch.target, progress);
        pitcher.rotation.z = Math.sin(progress * Math.PI) * 0.15;
        if (progress >= 1) {
          ball.visible = false;
          if (state.pitch.x >= 0 && state.pitch.x <= 1 && state.pitch.y >= 0 && state.pitch.y <= 1) {
            strike(now, "CALLED");
          } else {
            state.balls++;
            if (state.balls >= 4) {
              state.balls = 0;
              state.strikes = 0;
              finishPitch("BALL FOUR — WALK", now);
            } else {
              finishPitch(`BALL ${state.balls}`, now);
            }
          }
        }
      } else if (state.phase === "flight") {
        const progress = Math.min((now - state.phaseStarted) / 1100, 1);
        ball.position.lerpVectors(state.flightStart, state.flightEnd, progress);
        ball.position.y += Math.sin(progress * Math.PI) * 4;
        if (progress >= 1) {
          ball.visible = false;
          state.phase = "result";
          state.phaseStarted = now;
        }
      } else if (state.phase === "result" && now - state.phaseStarted > 1600) {
        batter.rotation.y = -0.6;
        pitcher.rotation.z = 0;
        ball.visible = false;
        if (state.outs >= 10) finishGame();
        else beginPitch(now);
      }
    }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
})();
