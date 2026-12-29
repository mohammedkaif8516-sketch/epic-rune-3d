import { getMaxHeroes, getMaxTowers } from '../config.js';
import { MAIN_WIZARD_DATA } from '../data/gameData.js';

export class HudController {
  constructor(handlers) {
    this.handlers = handlers;
    this.el = {
      villageHpText: document.getElementById('village-hp-text'),
      villageHpFill: document.getElementById('village-hp-fill'),
      resGold: document.getElementById('res-gold'),
      resNectar: document.getElementById('res-nectar'),
      resDiamonds: document.getElementById('res-diamonds'),
      waveTitle: document.getElementById('wave-title'),
      waveRemaining: document.getElementById('wave-remaining'),
      btnStartWave: document.getElementById('btn-start-wave'),
      limitHeroes: document.getElementById('limit-heroes'),
      limitTowers: document.getElementById('limit-towers'),
      btnSettings: document.getElementById('btn-settings'),
      wizLevel: document.getElementById('wiz-level'),
      wizHpFill: document.getElementById('wiz-hp-fill'),
      wizHpText: document.getElementById('wiz-hp-text'),
      wizXpFill: document.getElementById('wiz-xp-fill'),
      wizXpText: document.getElementById('wiz-xp-text'),
      wizStatusTag: document.getElementById('wiz-status-tag'),
      cdBlink: document.getElementById('cd-blink'),
      cdFire: document.getElementById('cd-fireBurst'),
      cdFrost: document.getElementById('cd-frostWall'),
      cdStorm: document.getElementById('cd-dragonstorm'),
      ultChargeFill: document.getElementById('ult-charge-fill'),
      respawnBanner: document.getElementById('respawn-banner'),
      respawnTimer: document.getElementById('respawn-timer'),
      highGroundBadge: document.getElementById('highground-badge'),
      modalLevelUp: document.getElementById('modal-levelup'),
      lvlUpTitle: document.getElementById('lvlup-title'),
      lvlUpChoices: document.getElementById('lvlup-choices'),
      modalSettings: document.getElementById('modal-settings'),
      btnCloseSettings: document.getElementById('btn-close-settings'),
      btnResumeSettings: document.getElementById('btn-resume-settings'),
      graphicsSelector: document.getElementById('graphics-selector'),
      toggleShake: document.getElementById('toggle-shake'),
      toggleAudio: document.getElementById('toggle-audio'),
      settingsConfigSummary: document.getElementById('settings-config-summary'),
      btnResetSave: document.getElementById('btn-reset-save'),
      modalEndgame: document.getElementById('modal-endgame'),
      endgameKicker: document.getElementById('endgame-kicker'),
      endgameTitle: document.getElementById('endgame-title'),
      endgameDesc: document.getElementById('endgame-desc'),
      endgameStats: document.getElementById('endgame-stats'),
      btnRestartGame: document.getElementById('btn-restart-game')
    };

    this._bindEvents();
    this.updateConfigLimits(0, 0);
  }

  _bindEvents() {
    document.querySelectorAll('#ability-bar .ability-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.handlers.onAbility(btn.dataset.ability);
      });
    });

    this.el.btnStartWave.addEventListener('click', () => this.handlers.onStartNextWave());
    this.el.btnSettings.addEventListener('click', () => this.openSettings());
    this.el.btnCloseSettings.addEventListener('click', () => this.closeSettings());
    this.el.btnResumeSettings.addEventListener('click', () => this.closeSettings());

    this.el.graphicsSelector.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.handlers.onSetGraphics(btn.dataset.quality);
      });
    });

    this.el.toggleShake.addEventListener('change', (e) => {
      this.handlers.onToggleShake(e.target.checked);
    });

    this.el.toggleAudio.addEventListener('change', (e) => {
      this.handlers.onToggleAudio(e.target.checked);
    });

    this.el.btnResetSave.addEventListener('click', () => {
      this.handlers.onResetSave();
    });

    this.el.btnRestartGame.addEventListener('click', () => {
      this.el.modalEndgame.classList.add('hidden');
      this.handlers.onRestart();
    });
  }

  updateConfigLimits(activeHeroes, activeTowers) {
    const maxH = getMaxHeroes();
    const maxT = getMaxTowers();
    this.el.limitHeroes.textContent = `${activeHeroes}/${maxH}`;
    this.el.limitTowers.textContent = `${activeTowers}/${maxT}`;
    this.el.settingsConfigSummary.textContent = `MAX_HEROES: ${maxH} · MAX_TOWERS: ${maxT}`;
  }

  syncSettingsUI(settings) {
    this.el.graphicsSelector.querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.quality === settings.graphics);
    });
    this.el.toggleShake.checked = Boolean(settings.screenShake);
    this.el.toggleAudio.checked = Boolean(settings.audio);
  }

  openSettings() {
    this.el.modalSettings.classList.remove('hidden');
    this.handlers.onPauseChanged(true);
  }

  closeSettings() {
    this.el.modalSettings.classList.add('hidden');
    this.handlers.onPauseChanged(false);
  }

  showLevelUpModal(level, choices) {
    this.el.lvlUpTitle.textContent = `Reached Level ${level}`;
    this.el.lvlUpChoices.innerHTML = '';
    choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.innerHTML = `<div class="choice-title">${choice.title}</div><div class="choice-desc">${choice.desc}</div>`;
      btn.addEventListener('click', () => {
        this.el.modalLevelUp.classList.add('hidden');
        this.handlers.onPickLevelUp(choice.id);
      });
      this.el.lvlUpChoices.appendChild(btn);
    });
    this.el.modalLevelUp.classList.remove('hidden');
  }

  showEndgame(victory, stats) {
    this.el.endgameKicker.textContent = victory ? 'Oakhaven Secured' : 'Oakhaven Has Fallen';
    this.el.endgameTitle.textContent = victory ? 'Victory!' : 'Defeat';
    this.el.endgameDesc.textContent = victory
      ? 'You drove back the goblin vanguard and held the stone bridge.'
      : 'The goblin raiders overwhelmed Oakhaven. Rally and defend the ramparts again.';
    this.el.endgameStats.innerHTML = `
      <span>Waves: <strong>${stats.wave}/${stats.totalWaves}</strong></span>
      <span>Slain: <strong>${stats.kills}</strong></span>
      <span>Wizard Lv: <strong>${stats.wizardLevel}</strong></span>
    `;
    this.el.modalEndgame.classList.remove('hidden');
  }

  update(state) {
    // Village HP
    const vPct = Math.max(0, (state.villageHp / state.villageMaxHp) * 100);
    this.el.villageHpText.textContent = `${state.villageHp} / ${state.villageMaxHp}`;
    this.el.villageHpFill.style.width = `${vPct}%`;

    // Resources
    this.el.resGold.textContent = Math.floor(state.resources.gold);
    this.el.resNectar.textContent = Math.floor(state.resources.nectar);
    this.el.resDiamonds.textContent = Math.floor(state.resources.diamonds);

    // Wave info
    this.el.waveTitle.textContent = `Wave ${state.waveNumber} / ${state.totalWaves} — ${state.waveName}`;
    this.el.waveRemaining.textContent = state.waitingForWave
      ? 'Wave cleared'
      : `${state.remainingFoes} foes remaining`;
    this.el.btnStartWave.classList.toggle('hidden', !state.waitingForWave);

    // MainWizard
    const w = state.wizard;
    this.el.wizLevel.textContent = `Lv ${w.level}`;
    this.el.wizHpFill.style.width = `${Math.max(0, (w.hp / w.maxHp) * 100)}%`;
    this.el.wizHpText.textContent = `${Math.ceil(w.hp)}/${Math.ceil(w.maxHp)}`;

    const nextXp = w.getNextLevelXp();
    this.el.wizXpFill.style.width = `${Math.min(100, (w.xp / nextXp) * 100)}%`;
    this.el.wizXpText.textContent = `${Math.floor(w.xp)}/${nextXp}`;

    this.el.wizStatusTag.textContent = w.dead
      ? `✦ Fallen — Respawning (${w.respawnTimer.toFixed(1)}s)`
      : '✦ Runeheart Aura · +22% Ally Atk Spd';

    // Respawn & High Ground banners
    this.el.respawnBanner.classList.toggle('hidden', !w.dead);
    if (w.dead) this.el.respawnTimer.textContent = Math.max(0, w.respawnTimer).toFixed(1);
    this.el.highGroundBadge.classList.toggle('hidden', w.dead || !w.onHighGround);

    // Ability cooldown overlays
    this._setCd(this.el.cdBlink, w.cooldowns.blink);
    this._setCd(this.el.cdFire, w.cooldowns.fireBurst);
    this._setCd(this.el.cdFrost, w.cooldowns.frostWall);

    const ultReq = MAIN_WIZARD_DATA.abilities.dragonstorm.chargeRequired;
    const ultPct = Math.min(100, (w.ultCharge / ultReq) * 100);
    this.el.ultChargeFill.style.width = `${ultPct}%`;
    const ultBtn = this.el.cdStorm.parentElement;
    ultBtn.classList.toggle('ready-glow', ultPct >= 100);
  }

  _setCd(el, seconds) {
    if (seconds > 0.05) {
      el.classList.add('active');
      el.textContent = seconds.toFixed(1);
      el.parentElement.classList.add('on-cooldown');
    } else {
      el.classList.remove('active');
      el.textContent = '';
      el.parentElement.classList.remove('on-cooldown');
    }
  }
}
