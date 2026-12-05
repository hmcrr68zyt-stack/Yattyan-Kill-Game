const SAVE_KEY = "yattyan-game-v1";

const initialState = {
  coins: 0,
  kills: 0,
  powerLevel: 1,
  autoLevel: 0,
  enemyMaxHp: 100,
  enemyHp: 100,
  combo: 0,
};

let state = load();
let comboTimer;

const $ = (id) => document.getElementById(id);
const enemyButton = $("enemy");

function load() {
  try {
    return { ...initialState, ...JSON.parse(localStorage.getItem(SAVE_KEY)) };
  } catch {
    return { ...initialState };
  }
}

function save() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function powerCost() {
  return Math.floor(10 * Math.pow(1.7, state.powerLevel - 1));
}

function autoCost() {
  return Math.floor(25 * Math.pow(1.85, state.autoLevel));
}

function tapDamage() {
  return 10 + (state.powerLevel - 1) * 8;
}

function attack(amount) {
  if (amount <= 0) return;
  state.enemyHp -= amount;
  state.combo += 1;

  enemyButton.classList.remove("hit");
  void enemyButton.offsetWidth;
  enemyButton.classList.add("hit");

  clearTimeout(comboTimer);
  comboTimer = setTimeout(() => {
    state.combo = 0;
    render();
  }, 900);

  if (state.enemyHp <= 0) defeatEnemy();
  save();
  render();
}

function defeatEnemy() {
  state.kills += 1;
  const reward = 8 + state.kills * 2;
  state.coins += reward;

  const level = state.kills + 1;
  state.enemyMaxHp = Math.floor(100 * Math.pow(1.24, level - 1));
  state.enemyHp = state.enemyMaxHp;

  enemyButton.animate(
    [{ transform: "scale(1)" }, { transform: "scale(.1) rotate(20deg)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }],
    { duration: 500 }
  );
}

function buyPower() {
  const cost = powerCost();
  if (state.coins < cost) return;
  state.coins -= cost;
  state.powerLevel += 1;
  save();
  render();
}

function buyAuto() {
  const cost = autoCost();
  if (state.coins < cost) return;
  state.coins -= cost;
  state.autoLevel += 1;
  save();
  render();
}

function render() {
  $("kills").textContent = state.kills;
  $("coins").textContent = state.coins;
  $("healthText").textContent = `${Math.max(0, state.enemyHp)} / ${state.enemyMaxHp}`;
  $("healthBar").style.width = `${Math.max(0, state.enemyHp / state.enemyMaxHp * 100)}%`;
  $("powerLevel").textContent = `Lv. ${state.powerLevel}`;
  $("powerCost").textContent = `${powerCost()} コイン`;
  $("autoLevel").textContent = `Lv. ${state.autoLevel}`;
  $("autoCost").textContent = `${autoCost()} コイン`;
  $("powerUpgrade").disabled = state.coins < powerCost();
  $("autoUpgrade").disabled = state.coins < autoCost();
  $("combo").textContent = state.combo >= 3 ? `${state.combo} コンボ！` : "";
}

enemyButton.addEventListener("click", () => attack(tapDamage()));
$("powerUpgrade").addEventListener("click", buyPower);
$("autoUpgrade").addEventListener("click", buyAuto);
$("reset").addEventListener("click", () => {
  if (!confirm("ゲームデータをリセットしますか？")) return;
  state = { ...initialState };
  save();
  render();
});

setInterval(() => {
  if (state.autoLevel > 0) {
    attack(state.autoLevel * 2);
  }
}, 1000);

render();
