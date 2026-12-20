const STORAGE_KEY = "yemzy-city-player-v1";

export function loadPlayerProfile() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); }
  catch { return null; }
}

export function savePlayerProfile(profile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export function createOnboarding({ onEnter }) {
  const existing = loadPlayerProfile();
  const overlay = document.createElement("section");
  overlay.className = "onboarding";
  overlay.innerHTML = `
    <div class="onboarding-panel">
      <p class="onboarding-kicker">YOUR JOURNEY STARTS HERE</p>
      <h1>YEMZY CITY</h1>
      <p class="onboarding-subtitle">Create your identity. Make this city yours.</p>
      <label class="field-label" for="player-name">PLAYER NAME</label>
      <input id="player-name" maxlength="18" autocomplete="nickname" placeholder="Enter your player name">
      <span class="field-label">CHOOSE YOUR CHARACTER</span>
      <div class="choice-row">
        <button type="button" data-gender="male" class="choice">MALE</button>
        <button type="button" data-gender="female" class="choice">FEMALE</button>
      </div>
      <span class="field-label">APPEARANCE</span>
      <div class="choice-row skin-row">
        <button type="button" data-skin="#875b43" aria-label="Deep brown skin" class="skin-choice"></button>
        <button type="button" data-skin="#a56f4d" aria-label="Warm brown skin" class="skin-choice"></button>
        <button type="button" data-skin="#c58e69" aria-label="Light brown skin" class="skin-choice"></button>
      </div>
      <p id="profile-note" aria-live="polite"></p>
      <button id="profile-enter" type="button">ENTER CITY</button>
      <p class="local-save-note">Your character and progress are saved on this device.</p>
    </div>`;
  const name = overlay.querySelector("#player-name");
  const note = overlay.querySelector("#profile-note");
  let gender = existing?.gender || "male";
  let skin = existing?.skin || "#875b43";
  name.value = existing?.name || "";
  const choose = (selector, attr, value, activeClass) => {
    overlay.querySelectorAll(selector).forEach(button => {
      const active = button.getAttribute(attr) === value;
      button.classList.toggle(activeClass, active);
      button.setAttribute("aria-pressed", String(active));
    });
  };
  choose("[data-gender]", "data-gender", gender, "selected");
  choose("[data-skin]", "data-skin", skin, "selected");
  overlay.querySelectorAll("[data-gender]").forEach(button => button.addEventListener("click", () => {
    gender = button.dataset.gender;
    choose("[data-gender]", "data-gender", gender, "selected");
  }));
  overlay.querySelectorAll("[data-skin]").forEach(button => {
    button.style.background = button.dataset.skin;
    button.addEventListener("click", () => {
      skin = button.dataset.skin;
      choose("[data-skin]", "data-skin", skin, "selected");
    });
  });
  overlay.querySelector("#profile-enter").addEventListener("click", () => {
    const playerName = name.value.trim();
    if (!playerName) { note.textContent = "Please enter a player name first."; name.focus(); return; }
    const profile = { name: playerName, gender, skin, isNew: !existing, lastPosition: existing?.lastPosition || { x: 0, y: 0, z: 5 }, musicEnabled: existing?.musicEnabled ?? true };
    savePlayerProfile(profile);
    overlay.remove();
    onEnter(profile);
  });
  document.querySelector("#game").appendChild(overlay);
  return { overlay, existing };
}

export function saveLastPosition(profile, position) {
  profile.lastPosition = { x: Number(position.x.toFixed(2)), y: 0, z: Number(position.z.toFixed(2)) };
  savePlayerProfile(profile);
}

export function playWelcomeNarration(name) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const message = new SpeechSynthesisUtterance(
    `Welcome to YEMZY CITY, ${name}. A city of opportunities, ambition and endless possibilities. Here, your journey is yours to create. Explore the streets, meet new people, build relationships, discover new places and make your mark. This is your world. This is your city. Welcome home.`
  );
  message.rate = 0.94;
  message.pitch = 1;
  message.volume = 0.9;
  window.speechSynthesis.speak(message);
}
