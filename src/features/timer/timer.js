// Minuteur indépendant de l'interface : les fonctions sont aussi utilisées par les tests.
export function formatTime(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

export function getTimerColor(remainingRatio) {
  if (remainingRatio >= 0.75) return "green";
  if (remainingRatio >= 0.5) return "yellow";
  if (remainingRatio >= 0.25) return "orange";
  return "red";
}

export function getDuration({ hours = 0, minutes = 0, seconds = 0 }) {
  const parts = [hours, minutes, seconds].map(Number);
  if (parts.some((part) => !Number.isInteger(part) || part < 0)) return 0;
  return (parts[0] * 3600 + parts[1] * 60 + parts[2]) * 1000;
}

export function initializeTimer() {
  const featureNavigation = document.querySelector(".feature-navigation");
  const homeView = document.querySelector("#home-view");
  const main = document.querySelector("main");
  if (!featureNavigation || !homeView || !main || document.querySelector("#timer-view")) return;

  const styleLink = document.createElement("link");
  styleLink.rel = "stylesheet";
  styleLink.href = "./src/styles/timer.css";
  document.head.append(styleLink);
  const enhancementsLink = document.createElement("link");
  enhancementsLink.rel = "stylesheet";
  enhancementsLink.href = "./src/styles/timer-enhancements.css";
  document.head.append(enhancementsLink);

  const featureButton = document.createElement("button");
  featureButton.className = "feature-link timer-home-link";
  featureButton.type = "button";
  featureButton.dataset.view = "timer-view";
  featureButton.dataset.search = "minuteur timer compte à rebours horloge alarme bip temps";
  featureButton.innerHTML = '<span class="feature-icon" aria-hidden="true">◷</span><span><strong>Minuteur</strong><small>Gérer le temps de vos activités en classe</small></span><span class="feature-arrow" aria-hidden="true">→</span>';
  // Nouveautés reste le dernier bouton, même lorsque le minuteur est ajouté.
  const newsButton = featureNavigation.querySelector(".news-home-link");
  const emptyMessage = featureNavigation.querySelector("#search-empty");
  featureNavigation.insertBefore(featureButton, newsButton || emptyMessage || null);
  if (newsButton) featureNavigation.append(newsButton);
  if (emptyMessage) featureNavigation.append(emptyMessage);

  const view = document.createElement("section");
  view.id = "timer-view";
  view.hidden = true;
  view.setAttribute("aria-labelledby", "timer-title");
  view.innerHTML = `
    <div class="timer-page">
      <button class="back-home" type="button" data-view="home-view"><span aria-hidden="true">←</span> Retour à l’accueil</button>
      <header class="intro timer-heading">
        <p class="eyebrow">GESTION DU TEMPS</p>
        <h1 id="timer-title" tabindex="-1">Le minuteur</h1>
        <p class="intro-copy">Un compte à rebours visuel et sonore pour rythmer les activités de la classe.</p>
      </header>
      <section class="timer-card" aria-label="Réglages et affichage du minuteur">
        <div class="timer-settings">
          <fieldset class="timer-mode">
            <legend>Mode d’affichage</legend>
            <div class="timer-mode-options">
              <button type="button" class="timer-mode-button is-selected" data-mode="digital" aria-pressed="true">Digital</button>
              <button type="button" class="timer-mode-button" data-mode="analog" aria-pressed="false">Analogique</button>
            </div>
          </fieldset>
          <fieldset class="timer-duration">
            <legend>Durée</legend>
            <label><span>Heures</span><input id="timer-hours" type="number" min="0" max="99" value="0" inputmode="numeric"></label>
            <span class="duration-separator" aria-hidden="true">:</span>
            <label><span>Minutes</span><input id="timer-minutes" type="number" min="0" max="59" value="5" inputmode="numeric"></label>
            <span class="duration-separator" aria-hidden="true">:</span>
            <label><span>Secondes</span><input id="timer-seconds" type="number" min="0" max="59" value="0" inputmode="numeric"></label>
          </fieldset>
          <div class="timer-options">
            <label class="timer-check"><input id="timer-alarm" type="checkbox" checked><span>Alarme à la fin</span></label>
            <label class="timer-check"><input id="timer-beeps" type="checkbox"><span>Bip à intervalles réguliers</span></label>
            <label class="timer-interval" for="timer-interval">Intervalle des bips <span>(secondes)</span><input id="timer-interval" type="number" min="1" max="3600" value="30" disabled></label>
          </div>
        </div>
        <div class="timer-display-wrap">
          <div class="timer-display is-green" id="timer-display" data-color="green">
            <div class="digital-display" id="digital-display" role="timer" aria-label="Temps restant">00:05:00</div>
            <div class="analog-display" id="analog-display" role="img" aria-label="Horloge analogique, 00:05:00 restantes" hidden>
              <svg viewBox="0 0 220 220" aria-hidden="true">
                <circle class="clock-face" cx="110" cy="110" r="99"></circle>
                <circle class="clock-progress" cx="110" cy="110" r="99" pathLength="100"></circle>
                <g class="clock-ticks"></g>
                <line class="clock-hour-hand" x1="110" y1="110" x2="110" y2="59"></line>
                <line class="clock-minute-hand" x1="110" y1="110" x2="110" y2="39"></line>
                <line class="clock-second-hand" x1="110" y1="119" x2="110" y2="27"></line>
                <circle class="clock-pin" cx="110" cy="110" r="5"></circle>
              </svg>
              <span class="analog-caption" id="analog-caption">00:05:00</span>
            </div>
          </div>
          <p class="timer-status" id="timer-status" role="status" aria-live="polite">Prêt à démarrer</p>
          <div class="timer-actions">
            <button type="button" class="button button-primary" id="timer-start">Démarrer</button>
            <button type="button" class="button button-quiet" id="timer-reset">Réinitialiser</button>
            <button type="button" class="button button-outline" id="timer-fullscreen" disabled aria-label="Afficher le minuteur en plein écran">Plein écran</button>
          </div>
        </div>
      </section>
      <p class="timer-note">Le minuteur reste actif tant que cette page est ouverte. Le premier démarrage autorise la lecture des bips.</p>
    </div>`;
  homeView.after(view);

  const display = view.querySelector("#timer-display");
  const digital = view.querySelector("#digital-display");
  const analog = view.querySelector("#analog-display");
  const caption = view.querySelector("#analog-caption");
  const progress = view.querySelector(".clock-progress");
  const hourHand = view.querySelector(".clock-hour-hand");
  const minuteHand = view.querySelector(".clock-minute-hand");
  const secondHand = view.querySelector(".clock-second-hand");
  const hands = [hourHand, minuteHand, secondHand];
  const status = view.querySelector("#timer-status");
  const startButton = view.querySelector("#timer-start");
  const fullscreenButton = view.querySelector("#timer-fullscreen");
  const timerCard = view.querySelector(".timer-card");
  timerCard.dataset.mode = "digital";
  const inputs = ["#timer-hours", "#timer-minutes", "#timer-seconds"].map((selector) => view.querySelector(selector));
  const beepToggle = view.querySelector("#timer-beeps");
  const intervalInput = view.querySelector("#timer-interval");
  let duration = getDuration({ hours: inputs[0].value, minutes: inputs[1].value, seconds: inputs[2].value });
  let remaining = duration;
  let deadline = 0;
  let intervalId = null;
  let running = false;
  let lastBeepAt = 0;
  let audioContext = null;
  let firstHandRender = true;

  // Génère les 60 graduations à partir des coordonnées exactes du cadran.
  // Les grandes graduations, dont celle de 35 minutes, suivent ainsi la même géométrie.
  const tickGroup = view.querySelector(".clock-ticks");
  const svgNamespace = "http://www.w3.org/2000/svg";
  for (let tick = 0; tick < 60; tick += 1) {
    const angle = (tick * 6 * Math.PI) / 180;
    const major = tick % 5 === 0;
    const outerRadius = 91;
    const innerRadius = major ? 78 : 85;
    const line = document.createElementNS(svgNamespace, "line");
    line.setAttribute("x1", String(110 + Math.sin(angle) * outerRadius));
    line.setAttribute("y1", String(110 - Math.cos(angle) * outerRadius));
    line.setAttribute("x2", String(110 + Math.sin(angle) * innerRadius));
    line.setAttribute("y2", String(110 - Math.cos(angle) * innerRadius));
    if (major) line.classList.add("clock-major-tick");
    tickGroup.append(line);
  }

  // La couleur de l’onglet reste violette, indépendamment de la couleur du bandeau.
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = "#7041a6";

  function beep(frequency = 880, length = 0.16) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      audioContext ||= new AudioContext();
      if (audioContext.state === "suspended") audioContext.resume();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, audioContext.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + length);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + length + 0.02);
    } catch { /* Audio indisponible : le minuteur continue sans son. */ }
  }

  function setInputsDisabled(disabled) {
    for (const input of inputs) input.disabled = disabled;
    for (const button of view.querySelectorAll(".timer-mode-button")) button.disabled = disabled;
  }

  function render() {
    const safeRemaining = Math.max(0, remaining);
    const elapsed = Math.max(0, duration - safeRemaining);
    const ratio = duration ? safeRemaining / duration : 1;
    const color = getTimerColor(ratio);
    const formatted = formatTime(safeRemaining);
    display.dataset.color = color;
    display.className = `timer-display is-${color}${running ? " is-running" : ""}`;
    digital.textContent = formatted;
    digital.setAttribute("aria-label", `${formatted} restantes`);
    caption.textContent = formatted;
    analog.setAttribute("aria-label", `Horloge analogique, ${formatted} restantes`);
    progress.style.strokeDashoffset = String(100 * (1 - ratio));

    // Les angles restent continus pendant le décompte : on soustrait le temps
    // écoulé à la position initiale au lieu de faire un modulo qui provoque
    // un tour complet visible à chaque passage de 12 h / 60 min / 60 s.
    const secondAngle = (duration / 60000) * 360 - (elapsed / 60000) * 360;
    const minuteAngle = (duration / 3600000) * 360 - (elapsed / 3600000) * 360;
    const hourAngle = (duration / 43200000) * 360 - (elapsed / 43200000) * 360;

    if (firstHandRender) {
      for (const hand of hands) hand.style.transition = "none";
    }
    secondHand.style.transform = `rotate(${secondAngle}deg)`;
    minuteHand.style.transform = `rotate(${minuteAngle}deg)`;
    hourHand.style.transform = `rotate(${hourAngle}deg)`;
    if (firstHandRender) {
      firstHandRender = false;
      requestAnimationFrame(() => hands.forEach((hand) => { hand.style.transition = ""; }));
    }

    if (safeRemaining === 0 && duration > 0) display.classList.add("is-finished");
    fullscreenButton.disabled = !duration || !document.fullscreenEnabled;
  }

  function finish() {
    clearInterval(intervalId);
    intervalId = null;
    running = false;
    remaining = 0;
    setInputsDisabled(false);
    startButton.textContent = "Redémarrer";
    const alarmEnabled = view.querySelector("#timer-alarm").checked;
    status.textContent = "Temps écoulé !";
    render();
    if (alarmEnabled) {
      beep(1046, 0.24);
      window.setTimeout(() => beep(1318, 0.28), 300);
      window.setTimeout(() => beep(1568, 0.45), 650);
    }
  }

  function tick() {
    remaining = Math.max(0, deadline - Date.now());
    const elapsedSeconds = Math.floor((duration - remaining) / 1000);
    const beepEvery = Number(intervalInput.value);
    if (beepToggle.checked && Number.isInteger(beepEvery) && beepEvery > 0 && elapsedSeconds > 0 && elapsedSeconds % beepEvery === 0 && elapsedSeconds !== lastBeepAt) {
      lastBeepAt = elapsedSeconds;
      beep();
    }
    render();
    if (remaining <= 0) finish();
  }

  for (const modeButton of view.querySelectorAll(".timer-mode-button")) {
    modeButton.addEventListener("click", () => {
      const analogMode = modeButton.dataset.mode === "analog";
      timerCard.dataset.mode = analogMode ? "analog" : "digital";
      digital.hidden = analogMode;
      analog.hidden = !analogMode;
      for (const button of view.querySelectorAll(".timer-mode-button")) {
        const selected = button === modeButton;
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      }
    });
  }

  beepToggle.addEventListener("change", () => { intervalInput.disabled = !beepToggle.checked; });

  fullscreenButton.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === timerCard) {
        await document.exitFullscreen();
      } else if (timerCard.requestFullscreen) {
        await timerCard.requestFullscreen();
      }
    } catch {
      status.textContent = "Le plein écran n’est pas disponible dans ce navigateur.";
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const isFullscreen = document.fullscreenElement === timerCard;
    fullscreenButton.textContent = isFullscreen ? "Quitter le plein écran" : "Plein écran";
    fullscreenButton.setAttribute("aria-label", isFullscreen ? "Quitter le plein écran" : "Afficher le minuteur en plein écran");
  });

  startButton.addEventListener("click", () => {
    if (running) {
      remaining = Math.max(0, deadline - Date.now());
      running = false;
      clearInterval(intervalId);
      intervalId = null;
      setInputsDisabled(false);
      startButton.textContent = "Reprendre";
      status.textContent = "Minuteur en pause";
      render();
      return;
    }
    if (remaining <= 0) {
      duration = getDuration({ hours: inputs[0].value, minutes: inputs[1].value, seconds: inputs[2].value });
      remaining = duration;
    }
    if (!duration) {
      status.textContent = "Choisissez une durée supérieure à zéro.";
      inputs[0].focus();
      return;
    }
    if (intervalInput.value < 1) intervalInput.value = "1";
    lastBeepAt = Math.floor((duration - remaining) / 1000);
    running = true;
    deadline = Date.now() + remaining;
    setInputsDisabled(true);
    startButton.textContent = "Pause";
    status.textContent = "Minuteur en cours";
    render();
    clearInterval(intervalId);
    intervalId = window.setInterval(tick, 200);
  });

  view.querySelector("#timer-reset").addEventListener("click", () => {
    clearInterval(intervalId);
    intervalId = null;
    running = false;
    duration = getDuration({ hours: inputs[0].value, minutes: inputs[1].value, seconds: inputs[2].value });
    remaining = duration;
    lastBeepAt = 0;
    setInputsDisabled(false);
    startButton.textContent = "Démarrer";
    status.textContent = "Prêt à démarrer";
    render();
  });

  for (const input of inputs) {
    input.addEventListener("change", () => {
      const max = Number(input.max);
      const value = Number(input.value);
      input.value = String(Math.min(max, Math.max(0, Number.isFinite(value) ? Math.floor(value) : 0)));
      duration = getDuration({ hours: inputs[0].value, minutes: inputs[1].value, seconds: inputs[2].value });
      remaining = duration;
      startButton.textContent = "Démarrer";
      status.textContent = duration ? "Prêt à démarrer" : "Choisissez une durée supérieure à zéro.";
      render();
    });
  }
  intervalInput.addEventListener("change", () => {
    intervalInput.value = String(Math.min(3600, Math.max(1, Math.floor(Number(intervalInput.value) || 1))));
  });

  render();
}
