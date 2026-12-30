/* TUTORIAL_BOLT_PLACEMENT_APPLIED */
import { getMaxHeroes, getMaxTowers, getMaxSameHero } from '../config.js';
/* PHASE2_APPLIED */
/* PHASE4_APPLIED */
import { MAIN_WIZARD_DATA, HEROES, TOWERS, RELICS } from '../data/gameData.js';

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

    this.el.heroDock = document.getElementById('hero-dock');
    this.el.summonDrawer = document.getElementById('summon-drawer');
    this.el.summonList = document.getElementById('summon-list');
    this.el.drawerHeroCap = document.getElementById('drawer-hero-cap');
    this.el.heroInspector = document.getElementById('hero-inspector');
    this.el.inspName = document.getElementById('insp-name');
    this.el.inspLvl = document.getElementById('insp-lvl');
    /* POSSESSION_APPLIED */
    /* SYNERGY_TOAST_REPOSITION_APPLIED */
    this.el.btnHeroPossess = document.getElementById('btn-hero-possess');
    this.el.btnHeroReposition = document.getElementById('btn-hero-reposition');
    this.el.combatToast = document.getElementById('combat-toast');
    this._toastTimer = null;
    this.el.possessionBanner = document.getElementById('possession-banner');
    this.el.possessHeroName = document.getElementById('possess-hero-name');
    /* POSSESSION_POLISH_APPLIED */
    this.el.possessTimer = document.getElementById('possess-timer');
    this.el.possessProgressFill = document.getElementById('possess-progress-fill');
    this.el.abilityBar = document.getElementById('ability-bar');
    this.el.btnEndPossession = document.getElementById('btn-end-possession');
    this.el.abilityBtns = Array.from(document.querySelectorAll('#ability-bar .ability-btn'));
    this.el.btnHeroUpgrade = document.getElementById('btn-hero-upgrade');
    this.el.btnHeroAuto = document.getElementById('btn-hero-auto');
    this.el.btnHeroDismiss = document.getElementById('btn-hero-dismiss');
    this._bindEvents();
    this.el.towerPanel = document.getElementById('tower-panel');
    this.el.towerPanelTitle = document.getElementById('tower-panel-title');
    this.el.towerPanelBody = document.getElementById('tower-panel-body');
    this.el.realmPanel = document.getElementById('realm-panel');
    this.el.villageUpgradeBox = document.getElementById('village-upgrade-box');
    this.el.relicsList = document.getElementById('relics-list');
    this.el.btnBarrage = document.getElementById('btn-barrage');
    this._bindHeroEvents();
    /* PHASE5_APPLIED */
    this.el.eventBanner = document.getElementById('event-banner');
    this.el.bossBanner = document.getElementById('boss-banner');
    this.el.bossName = document.getElementById('boss-name');
    this.el.bossHpFill = document.getElementById('boss-hp-fill');
    this.el.diffSelector = document.getElementById('difficulty-selector');
    this._bindPhase4Events();
    /* PHASE6_APPLIED */
    this.el.placementBanner = document.getElementById('placement-banner');
    this.el.placementText = document.getElementById('placement-text');
    this.el.tutorialCard = document.getElementById('tutorial-card');
    this.el.tutStepBadge = document.getElementById('tut-step-badge');
    this.el.tutProgressFill = document.getElementById('tut-progress-fill');
    this.el.tutTitle = document.getElementById('tut-title');
    this.el.tutBody = document.getElementById('tut-body');
    this.el.tutHint = document.getElementById('tut-hint');
    this.tutStep = -1;
    this._bindPhase5Events();
    this._bindTutorialAndPlacementEvents();
    const fsBtn = document.getElementById('btn-fullscreen');
    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
    }
    this.updateConfigLimits(0, 0);
  }

  _bindEvents() {
    document.querySelectorAll('#ability-bar .ability-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.handlers.onAbility(btn.dataset.ability);
      });
    });

    /* THRILL_PACK_APPLIED */
    this.el.btnCallEarly = document.getElementById('btn-call-early');
    this.el.wizMomentumTag = document.getElementById('wiz-momentum-tag');
    this.el.btnStartWave.addEventListener('click', () => this.handlers.onStartNextWave());
    if (this.el.btnCallEarly) {
      this.el.btnCallEarly.addEventListener('click', () => this.handlers.onCallEarlyWave());
    }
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
    this.el.lvlUpTitle.textContent = `Lv ${level} Blessing (auto 5s)`;
    if (this._lvlUpAutoTimer) clearTimeout(this._lvlUpAutoTimer);
    this._lvlUpAutoTimer = setTimeout(() => {
      const container = this.el.lvlUpTitle?.closest('.modal-card') || this.el.lvlUpTitle?.parentElement;
      const firstBtn = container?.querySelector('button');
      if (firstBtn && !container.closest('.hidden')) {
        firstBtn.click();
      }
      this._lvlUpAutoTimer = null;
    }, 5000);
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

  _bindHeroEvents() {
    document.querySelectorAll('#squad-bar .order-btn').forEach((btn) => {
      btn.addEventListener('click', () => this.handlers.onSquadOrder(btn.dataset.order));
    });
    document.getElementById('btn-summon-drawer').addEventListener('click', () => {
      this.el.summonDrawer.classList.toggle('hidden');
    });
    document.getElementById('btn-close-drawer').addEventListener('click', () => {
      this.el.summonDrawer.classList.add('hidden');
    });
    document.getElementById('btn-close-insp').addEventListener('click', () => {
      this.handlers.onSelectHero(-1);
    });
    if (this.el.btnHeroPossess) {
      this.el.btnHeroPossess.addEventListener('click', () => this.handlers.onPossessSelectedHero());
    }
    if (this.el.btnHeroReposition) {
      this.el.btnHeroReposition.addEventListener('click', () => this.handlers.onRepositionSelectedHero());
    }
    if (this.el.btnEndPossession) {
      this.el.btnEndPossession.addEventListener('click', () => this.handlers.onEndPossession());
    }
    this.el.btnHeroUpgrade.addEventListener('click', () => this.handlers.onUpgradeSelectedHero());
    this.el.btnHeroAuto.addEventListener('click', () => this.handlers.onToggleSelectedAuto());
    this.el.btnHeroDismiss.addEventListener('click', () => this.handlers.onDismissSelectedHero());
  }

  renderHeroesUI(heroes, selectedHero, squadOrder, resources) {
    const uiSig = [
      heroes.map((h) => `${h.key}:${h.level}:${h.isStone}:${Math.ceil(h.stoneTimer)}:${Math.round(h.hp)}`).join(","),
      selectedHero ? selectedHero.key : "",
      squadOrder,
      Math.floor(resources.gold),
      Math.floor(resources.nectar),
      Math.floor(resources.diamonds),
      this._lastTowerCount || 0
    ].join("|");
    if (this._lastHeroUiSig === uiSig) return;
    this._lastHeroUiSig = uiSig;
    const maxH = getMaxHeroes();
    this.updateConfigLimits(heroes.length, this._lastTowerCount || 0);
    this.el.drawerHeroCap.textContent = `${heroes.length}/${maxH}`;

    document.querySelectorAll('#squad-bar .order-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.order === squadOrder);
    });

    // Left-edge scrollable portrait dock
    this.el.heroDock.innerHTML = '';
    heroes.forEach((h, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hero-card-slot' + (h === selectedHero ? ' selected' : '') + (h.isStone ? ' stone' : '');
      const hpPct = Math.max(0, (h.hp / h.maxHp) * 100);
      btn.innerHTML = `
        <span class="hero-slot-icon">${h.data.icon}</span>
        <span class="hero-slot-lv">${h.isStone ? Math.ceil(h.stoneTimer) + 's' : 'Lv' + h.level}</span>
        <div class="hero-slot-hp"><div style="width:${hpPct}%"></div></div>
      `;
      btn.addEventListener('click', () => this.handlers.onSelectHero(idx));
      this.el.heroDock.appendChild(btn);
    });

    // Summon drawer
    this.el.summonList.innerHTML = '';
    const maxSame = getMaxSameHero();
    Object.values(HEROES).forEach((hd) => {
      const countOut = heroes.filter((h) => h.key === hd.id).length;
      const atHeroCap = countOut >= maxSame;
      const canAfford = resources.gold >= hd.cost.gold && resources.nectar >= hd.cost.nectar && resources.diamonds >= hd.cost.diamonds;
      const atCap = heroes.length >= maxH;
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'summon-item';
      item.disabled = atHeroCap || atCap || !canAfford;
      const costStr = hd.cost.gold + 'g' + (hd.cost.nectar ? ' · ' + hd.cost.nectar + 'n' : '') + (hd.cost.diamonds ? ' · ' + hd.cost.diamonds + '◆' : '');
      item.innerHTML = `
        <div class="summon-name">${hd.icon} ${hd.name} <span style="opacity:0.75;font-size:10px">(${countOut}/${maxSame})</span></div>
        <div class="summon-cost">${atHeroCap ? 'Maxed' : costStr}</div>
      `;
      item.addEventListener('click', () => this.handlers.onSummonHero(hd.id));
      this.el.summonList.appendChild(item);
    });

    // Inspector
    if (selectedHero) {
      this.el.heroInspector.classList.remove('hidden');
      this.el.inspName.textContent = `${selectedHero.data.icon} ${selectedHero.data.name}`;
      const synTxt = selectedHero.synergyBuff && selectedHero.synergyBuff.names.length
        ? ' · ✦ ' + selectedHero.synergyBuff.names.join(', ')
        : '';
      this.el.inspLvl.textContent = `Lv ${selectedHero.level}${synTxt}`;
      const cost = selectedHero.getUpgradeCost();
      this.el.btnHeroUpgrade.textContent = cost ? `Upgrade (${cost.gold}g)` : 'MAX Lv 8';
      this.el.btnHeroUpgrade.disabled = !cost || resources.gold < cost.gold || resources.nectar < cost.nectar || resources.diamonds < cost.diamonds;
      this.el.btnHeroAuto.textContent = `Auto-Spec: ${selectedHero.autoSpecial ? 'ON' : 'OFF'}`;
      if (this.el.btnHeroPossess) {
        this.el.btnHeroPossess.disabled = selectedHero.isStone;
      }
    } else {
      this.el.heroInspector.classList.add('hidden');
    }
  }

  _bindPhase4Events() {
    document.getElementById('btn-close-tower').addEventListener('click', () => this.handlers.onCloseTowerPanel());
    document.getElementById('btn-realm-panel').addEventListener('click', () => {
      this.el.realmPanel.classList.toggle('hidden');
      this.handlers.onRefreshRealm();
    });
    document.getElementById('btn-close-realm').addEventListener('click', () => {
      this.el.realmPanel.classList.add('hidden');
    });
    this.el.btnBarrage.addEventListener('click', () => this.handlers.onTriggerBarrage());
  }

  renderTowerPanel(pad, existingTower, towerCount, resources) {
    this._lastTowerCount = towerCount;
    if (!pad) {
      this.el.towerPanel.classList.add('hidden');
      return;
    }
    this.el.towerPanel.classList.remove('hidden');
    this.el.towerPanelBody.innerHTML = '';
    const maxT = getMaxTowers();

    if (!existingTower) {
      this.el.towerPanelTitle.textContent = `Build Tower (${towerCount}/${maxT})${pad.userData.highGround ? ' · ⛰️ High Ground' : ''}`;
      Object.values(TOWERS).forEach((td) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'summon-item';
        btn.disabled = towerCount >= maxT || resources.gold < td.cost.gold;
        btn.innerHTML = `<div class="summon-name">${td.icon} ${td.name}</div><div class="summon-cost">${td.cost.gold}g</div>`;
        btn.addEventListener('click', () => this.handlers.onBuildTower(pad, td.id));
        this.el.towerPanelBody.appendChild(btn);
      });
    } else {
      this.el.towerPanelTitle.textContent = `${existingTower.data.icon} ${existingTower.data.name} (Lv ${existingTower.level})`;
      const upCost = existingTower.getUpgradeCost();
      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'btn-gold small-btn';
      upBtn.textContent = upCost ? `Upgrade (${upCost}g)` : 'MAX Lv 5';
      upBtn.disabled = !upCost || resources.gold < upCost;
      upBtn.addEventListener('click', () => this.handlers.onUpgradeTower(existingTower));

      const sellBtn = document.createElement('button');
      sellBtn.type = 'button';
      sellBtn.className = 'btn-danger small-btn';
      sellBtn.textContent = `Sell (+${existingTower.getSellValue()}g)`;
      sellBtn.addEventListener('click', () => this.handlers.onSellTower(existingTower));

      this.el.towerPanelBody.appendChild(upBtn);
      this.el.towerPanelBody.appendChild(sellBtn);
    }
  }

  renderRealmPanel(villageLevel, relics, resources, barrageCd) {
    const upCost = villageLevel < 5 ? 120 * villageLevel : null;
    this.el.villageUpgradeBox.innerHTML = `
      <div class="summon-name">🏰 Oakhaven Keep — Lv ${villageLevel} / 5</div>
      <div class="relic-desc">Lv 2+ fires Rampart Arrow Volleys. Each upgrade heals +5 Village HP.</div>
    `;
    const vBtn = document.createElement('button');
    vBtn.type = 'button';
    vBtn.className = 'btn-gold small-btn';
    vBtn.textContent = upCost ? `Upgrade Village (${upCost}g)` : 'MAX Lv 5';
    vBtn.disabled = !upCost || resources.gold < upCost;
    vBtn.addEventListener('click', () => this.handlers.onUpgradeVillage());
    this.el.villageUpgradeBox.appendChild(vBtn);

    this.el.relicsList.innerHTML = '';
    RELICS.forEach((r) => {
      const owned = Boolean(relics[r.id]);
      const card = document.createElement('div');
      card.className = 'relic-card' + (owned ? ' owned' : '');
      card.innerHTML = `<div class="summon-name">${r.icon} ${r.name} ${owned ? '✓' : ''}</div><div class="relic-desc">${r.desc}</div>`;
      if (!owned) {
        const buy = document.createElement('button');
        buy.type = 'button';
        buy.className = 'btn-gold small-btn';
        const costTxt = `${r.cost.gold}g${r.cost.nectar ? ' · ' + r.cost.nectar + 'n' : ''}${r.cost.diamonds ? ' · ' + r.cost.diamonds + '◆' : ''}`;
        buy.textContent = `Buy (${costTxt})`;
        buy.disabled = resources.gold < r.cost.gold || resources.nectar < r.cost.nectar || resources.diamonds < r.cost.diamonds;
        buy.addEventListener('click', () => this.handlers.onBuyRelic(r.id));
        card.appendChild(buy);
      }
      this.el.relicsList.appendChild(card);
    });

    this.el.btnBarrage.classList.toggle('hidden', !relics.kings_banner);
    if (relics.kings_banner) {
      this.el.btnBarrage.disabled = barrageCd > 0 || resources.gold < 120;
      this.el.btnBarrage.textContent = barrageCd > 0 ? `👑 ${Math.ceil(barrageCd)}s` : '👑 Barrage (120g)';
    }
  }

  _bindPhase5Events() {
    document.querySelectorAll('#rune-bar .rune-btn').forEach((btn) => {
      btn.addEventListener('click', () => this.handlers.onCastRune(btn.dataset.rune));
    });
    document.getElementById('btn-skip-boss').addEventListener('click', () => {
      this.el.bossBanner.classList.add('hidden');
    });
    this.el.diffSelector.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.el.diffSelector.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        this.handlers.onSetDifficulty(btn.dataset.diff);
      });
    });
  }

  renderPhase5UI(activeEvent, activeBoss, runeCds) {
    if (activeEvent) {
      this.el.eventBanner.classList.remove('hidden');
      this.el.eventBanner.textContent = `✦ ${activeEvent.name}: ${activeEvent.desc}`;
    } else {
      this.el.eventBanner.classList.add('hidden');
    }

    if (activeBoss && !activeBoss.dead) {
      this.el.bossBanner.classList.remove('hidden');
      const shieldTxt = activeBoss.runeShield > 0
        ? ` · 🛡️ ${activeBoss.shieldElement ? activeBoss.shieldElement.label : 'Shield'}`
        : '';
      this.el.bossName.textContent = `👑 ${activeBoss.data.name} (Phase ${activeBoss.phase})${shieldTxt}`;
      this.el.bossHpFill.style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
    } else {
      this.el.bossBanner.classList.add('hidden');
    }

    document.querySelectorAll('#rune-bar .rune-btn').forEach((btn) => {
      const cd = runeCds[btn.dataset.rune] || 0;
      btn.disabled = cd > 0.05;
      btn.querySelector('span').textContent = cd > 0.05 ? `${Math.ceil(cd)}s` : btn.dataset.rune.toUpperCase();
    });
  }

  _bindTutorialAndPlacementEvents() {
    const cancelBtn = document.getElementById('btn-cancel-placement');
    if (cancelBtn) cancelBtn.addEventListener('click', () => this.handlers.onCancelPlacement());
    const replayBtn = document.getElementById('btn-replay-tutorial');
    if (replayBtn) replayBtn.addEventListener('click', () => { this.closeSettings(); this.startTutorial(); });
    const skipBtn = document.getElementById('btn-tut-skip');
    if (skipBtn) skipBtn.addEventListener('click', () => this.endTutorial(true));
    const prevBtn = document.getElementById('btn-tut-prev');
    if (prevBtn) prevBtn.addEventListener('click', () => this.showTutorialStep(Math.max(0, this.tutStep - 1)));
    const nextBtn = document.getElementById('btn-tut-next');
    if (nextBtn) nextBtn.addEventListener('click', () => this.showTutorialStep(this.tutStep + 1));
  }

  showCombatToast(text, isSynergy = false) {
    if (!this.el.combatToast) return;
    this.el.combatToast.textContent = text;
    this.el.combatToast.classList.toggle('synergy', Boolean(isSynergy));
    this.el.combatToast.classList.remove('hidden');
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      if (this.el.combatToast) this.el.combatToast.classList.add('hidden');
    }, 2400);
  }

  renderPlacementBanner(heroKey, customText = null) {
    if (!this.el.placementBanner) return;
    if (!heroKey && !customText) {
      this.el.placementBanner.classList.add('hidden');
      return;
    }
    if (customText) {
      this.el.placementText.textContent = customText;
    } else {
      const hd = HEROES[heroKey];
      this.el.placementText.textContent = `Click / Tap anywhere on the map to place ${hd ? hd.icon + ' ' + hd.name : 'Hero'}`;
    }
    this.el.placementBanner.classList.remove('hidden');
  }

  _unusedRenderPlacementBanner(heroKey) {
    if (!this.el.placementBanner) return;
    if (!heroKey) {
      this.el.placementBanner.classList.add('hidden');
      return;
    }
    const hd = HEROES[heroKey];
    this.el.placementText.textContent = `Click / Tap anywhere on the map to place ${hd ? hd.icon + ' ' + hd.name : 'Hero'}`;
    this.el.placementBanner.classList.remove('hidden');
  }

  _getTutorialSteps() {
    const isTouch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 820;
    return [
      {
        action: 'move',
        title: '1. Move MainWizard',
        body: isTouch ? 'Drag the left virtual joystick to move MainWizard across Oakhaven.' : 'Use W A S D (or Arrow keys) to move MainWizard across the battlefield.',
        hint: 'Move around to continue',
        highlight: isTouch ? '#mobile-joystick-zone' : '.wizard-panel'
      },
      {
        action: 'fire',
        title: '2. Cast Wand Bolts',
        body: isTouch ? 'Hold the blue ✨ button on the right to fire Wand Bolts at incoming enemies.' : 'Aim with your mouse and Left-Click (or hold Space) to fire Wand Bolts. Consecutive hits build 🔥 Arcane Momentum!',
        hint: 'Fire a Wand Bolt to continue',
        highlight: isTouch ? '#mobile-attack-btn' : '.wizard-panel'
      },
      {
        action: 'ability',
        title: '3. Wizard Abilities (1–4)',
        body: 'Cast Blink Dash (1), Fire Burst (2), Frost Wall (3), and your chargeable Dragonstorm Ultimate (4) from the bottom bar.',
        hint: 'Cast any ability (1–4) to continue',
        highlight: '#ability-bar'
      },
      {
        action: 'place_hero',
        title: '4. Place Heroes Anywhere',
        body: `Tap "+ Heroes", pick a defender (up to ${getMaxSameHero()} of the same type), then click or tap ANY spot on the map to deploy them!`,
        hint: 'Deploy a hero anywhere on the map',
        highlight: '#btn-summon-drawer'
      },
      {
        action: 'order',
        title: '5. Squad Orders & Slow-Mo',
        body: 'Switch squad stance with Hold (Q), Follow (E), or Attack (R). Tap any hero portrait on the left dock to slow time to 20% and move/focus them.',
        hint: 'Change a Squad Order (Q / E / R)',
        highlight: '#squad-bar'
      },
      {
        action: 'possess',
        title: '6. Soul Possession',
        body: 'Select a hero portrait and tap 👻 Possess! MainWizard\'s soul glides into them so you can directly control their 4 level-gated abilities (Lv 1/3/5/8). Press Tab to return.',
        hint: 'Try Possessing a hero (or tap Next)',
        highlight: '#hero-dock'
      },
      {
        action: 'tower',
        title: '7. Build Defensive Towers',
        body: 'Click or tap any glowing stone Build Pad on the map to construct a Watchtower, Arcane Spire, or Ember Brazier. Green-rimmed High Ground pads grant +25% range!',
        hint: 'Build a tower on a stone pad',
        highlight: '.limit-pill'
      },
      {
        action: 'rune',
        title: '8. Cast Battlefield Runes',
        body: 'Use the right-edge Rune Bar for Ward (heals & revives stone heroes), Bolt (chain lightning!), Fire, and Frost Wall.',
        hint: 'Cast any Rune (try ⚡ Bolt!)',
        highlight: '#rune-bar'
      },
      {
        action: 'done',
        title: '9. Defend Oakhaven!',
        body: 'Check 🏰 Realm for Village Lv 1–5 upgrades & Relics. Watch for Boss Rune Shields, Treasure Runners, and Void Obelisks. Good luck!',
        hint: 'Tap Finish to begin your defense',
        highlight: '#btn-realm-panel'
      }
    ];
  }

  startTutorial() {
    this.showTutorialStep(0);
  }

  showTutorialStep(idx) {
    document.querySelectorAll('.tut-highlight').forEach((el) => el.classList.remove('tut-highlight'));
    const steps = this._getTutorialSteps();
    if (idx >= steps.length) {
      this.endTutorial(true);
      return;
    }
    this.tutStep = idx;
    const step = steps[idx];
    this.el.tutorialCard.classList.remove('hidden');
    this.el.tutStepBadge.textContent = `Step ${idx + 1} / ${steps.length}`;
    this.el.tutProgressFill.style.width = `${((idx + 1) / steps.length) * 100}%`;
    this.el.tutTitle.textContent = step.title;
    this.el.tutBody.textContent = step.body;
    this.el.tutHint.textContent = `✦ ${step.hint}`;
    document.getElementById('btn-tut-prev').disabled = idx === 0;
    document.getElementById('btn-tut-next').textContent = idx === steps.length - 1 ? 'Finish ✓' : 'Next →';

    if (step.highlight) {
      const target = document.querySelector(step.highlight);
      if (target) target.classList.add('tut-highlight');
    }
  }

  notifyTutorialAction(action) {
    if (this.tutStep < 0) return;
    const steps = this._getTutorialSteps();
    const cur = steps[this.tutStep];
    if (cur && cur.action === action) {
      this.showTutorialStep(this.tutStep + 1);
    }
  }

  endTutorial(markSeen = true) {
    this.tutStep = -1;
    document.querySelectorAll('.tut-highlight').forEach((el) => el.classList.remove('tut-highlight'));
    if (this.el.tutorialCard) this.el.tutorialCard.classList.add('hidden');
    if (markSeen && this.handlers.onTutorialDone) this.handlers.onTutorialDone();
  }

  update(state) {
    // Village HP
    const vPct = Math.max(0, (state.villageHp / state.villageMaxHp) * 100);
    this.el.villageHpText.textContent = `${Math.ceil(state.villageHp)} / ${state.villageMaxHp}`;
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
    if (this.el.btnCallEarly) {
      this.el.btnCallEarly.classList.toggle('hidden', state.waitingForWave || !state.canCallEarly);
    }

    // MainWizard
    const w = state.wizard;
    this.el.wizLevel.textContent = `Lv ${w.level}`;
    this.el.wizHpFill.style.width = `${Math.max(0, (w.hp / w.maxHp) * 100)}%`;
    this.el.wizHpText.textContent = `${Math.ceil(w.hp)}/${Math.ceil(w.maxHp)}`;

    const nextXp = w.getNextLevelXp();
    this.el.wizXpFill.style.width = `${Math.min(100, (w.xp / nextXp) * 100)}%`;
    this.el.wizXpText.textContent = `${Math.floor(w.xp)}/${nextXp}`;

    /* THRILL_POLISH_APPLIED */
    if (this.el.wizMomentumTag) {
      const t = w.momentumTier || 0;
      const labels = ['Dormant', 'Kindled (+14%)', 'Blazing (+28%)', 'ARCANE FURY (+42%)'];
      this.el.wizMomentumTag.textContent = `🔥 Momentum: ${labels[t]} · ${w.momentumHits || 0}`;
      this.el.wizMomentumTag.className = `momentum-tag${t > 0 ? ' tier-' + t : ''}`;
      const badge = this.el.wizLevel ? this.el.wizLevel.parentElement : null;
      if (badge) badge.classList.toggle('momentum-max', t >= 3);
    }
    this.el.wizStatusTag.textContent = w.dead
      ? `✦ Fallen — Respawning (${w.respawnTimer.toFixed(1)}s)`
      : '✦ Runeheart Aura · +22% Ally Atk Spd';

    // Respawn & High Ground banners
    this.el.respawnBanner.classList.toggle('hidden', !w.dead);
    if (w.dead) this.el.respawnTimer.textContent = Math.max(0, w.respawnTimer).toFixed(1);
    this.el.highGroundBadge.classList.toggle('hidden', w.dead || !w.onHighGround);

    // Possession banner & dynamic Hero vs MainWizard ability bar
    const poss = state.possession;
    const isAstral = Boolean(poss && poss.mode !== 'idle');
    const isEnding = Boolean(poss && poss.mode === 'possessing' && poss.timer <= 3.5);
    document.body.classList.toggle('possessing-active', isAstral);
    document.body.classList.toggle('possessing-ending', isEnding);
    if (this.el.abilityBar) {
      this.el.abilityBar.classList.toggle('possessed-bar', Boolean(poss && poss.mode === 'possessing'));
    }

    if (this.el.possessionBanner) {
      const showBanner = poss && (poss.mode === 'possessing' || poss.mode === 'transfer_in');
      this.el.possessionBanner.classList.toggle('hidden', !showBanner);
      if (showBanner && poss.hero) {
        this.el.possessHeroName.textContent = `${poss.hero.data.icon} ${poss.hero.data.name}`;
        this.el.possessTimer.textContent = poss.mode === 'transfer_in' ? 'Soul Gliding...' : Math.max(0, poss.timer).toFixed(1);
        if (this.el.possessProgressFill) {
          const pct = poss.mode === 'transfer_in'
            ? (poss.progress || 0) * 100
            : Math.max(0, Math.min(100, (poss.timer / (poss.maxTimer || 15)) * 100));
          this.el.possessProgressFill.style.width = `${pct}%`;
        }
      }
    }

    if (poss && poss.mode === 'possessing' && poss.hero) {
      const ph = poss.hero;
      this.el.abilityBtns.forEach((btn, idx) => {
        const ab = ph.abilities[idx];
        btn.querySelector('.ab-icon').textContent = ab.icon;
        btn.querySelector('.ab-name').textContent = ab.name.split(' ')[0];
        btn.title = `${ab.name} (Lv ${ab.unlockLv})`;
        const locked = ph.level < ab.unlockLv;
        btn.classList.toggle('locked', locked);
        btn.classList.remove('ready-glow');
        let lockEl = btn.querySelector('.ab-lock');
        if (locked) {
          if (!lockEl) {
            lockEl = document.createElement('div');
            lockEl.className = 'ab-lock';
            btn.appendChild(lockEl);
          }
          lockEl.textContent = `🔒 Lv ${ab.unlockLv}`;
        } else if (lockEl) {
          lockEl.remove();
        }
        const cdEl = btn.querySelector('.ab-cd');
        this._setCd(cdEl, locked ? 0 : ph.abilityCds[idx]);
      });
      return;
    } else if (this.el.abilityBtns && this.el.abilityBtns.length === 4) {
      const defaults = [
        { icon: '⚡', name: 'Blink', title: 'Blink Dash (1)' },
        { icon: '🔥', name: 'Fire', title: 'Fire Burst (2)' },
        { icon: '❄️', name: 'Frost', title: 'Frost Wall (3)' },
        { icon: '🐉', name: 'Storm', title: 'Dragonstorm Ultimate (4)' }
      ];
      this.el.abilityBtns.forEach((btn, idx) => {
        btn.querySelector('.ab-icon').textContent = defaults[idx].icon;
        btn.querySelector('.ab-name').textContent = defaults[idx].name;
        btn.title = defaults[idx].title;
        btn.classList.remove('locked');
        const lockEl = btn.querySelector('.ab-lock');
        if (lockEl) lockEl.remove();
      });
    }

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
