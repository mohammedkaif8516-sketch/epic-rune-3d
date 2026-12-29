import * as GD from '../data/gameData.js';
import { getMaxHeroes, getMaxTowers, getMaxSameHero, getPossessionDuration } from '../config.js';

const FALLBACK_SYNERGIES = [
  { name: 'Living Venom', pair: ['Druid', 'Alchemist'], bonus: '+20% Damage, faster poison & snare ticks, Overdrive venom burst' },
  { name: 'Arcane Tempest', pair: ['Archmage', 'Elementalist'], bonus: '+22% Attack Speed & expanded elemental AoE radius' },
  { name: 'Runeforged Aegis', pair: ['Runesmith', 'Paladin'], bonus: '+25% Armour/Healing aura & shockwave Overdrive' },
  { name: 'Fae Illusion', pair: ['Enchantress', 'Seer'], bonus: '+20% Range & armour-shredding hexes' },
  { name: 'Sacred Coven', pair: ['Exorcist', 'Hedge Witch'], bonus: '+25% Healing & bonus damage vs corrupted/undead foes' },
  { name: 'Storm Pack', pair: ['Sorceress', 'Summoner'], bonus: '+2 Chain Lightning jumps & faster pack cooldowns' },
  { name: 'Skyfire Vanguard', pair: ['Young Dragon', 'Valkyrie'], bonus: '+22% Damage & high-altitude armour shred' },
  { name: 'Timeless Citadel', pair: ['Chronomancer', 'Villagers'], bonus: 'Faster cooldowns & stronger slow fields around the gate' }
];

const FALLBACK_TOWERS = [
  { icon: '🗼', name: 'Watchtower', role: 'Fast single-target arrows; great vs flyers & Treasure Runners.' },
  { icon: '🔮', name: 'Arcane Spire', role: 'High-damage magic bolts that pierce heavy armour.' },
  { icon: '🔥', name: 'Ember Brazier', role: 'Splash fire damage & burn DoT; melts Frost Shields and swarms.' }
];

export function initCodexAndLandscapeLock() {
  const modal = document.getElementById('codex-modal');
  const openBtn = document.getElementById('btn-codex-open');
  const closeBtn = document.getElementById('btn-codex-close');
  const tabs = Array.from(document.querySelectorAll('#codex-tabs .codex-tab'));
  const body = document.getElementById('codex-body');

  if (!modal || !body) return;

  let activeTab = 'synergies';

  const renderTab = (tabId) => {
    activeTab = tabId;
    tabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === tabId));

    if (tabId === 'synergies') {
      const rawSyns = Array.isArray(GD.SYNERGIES)
        ? GD.SYNERGIES
        : (GD.SYNERGIES ? Object.values(GD.SYNERGIES) : FALLBACK_SYNERGIES);

      const cards = rawSyns.map((s) => {
        const pairTxt = Array.isArray(s.pair)
          ? s.pair.map((p) => (GD.HEROES && GD.HEROES[p] ? `${GD.HEROES[p].icon} ${GD.HEROES[p].name}` : p)).join(' + ')
          : (s.heroes ? s.heroes.map((p) => (GD.HEROES && GD.HEROES[p] ? `${GD.HEROES[p].icon} ${GD.HEROES[p].name}` : p)).join(' + ') : 'Paired Heroes');
        const desc = s.bonus || s.desc || s.description || 'Grants adjacency stat buffs and triggers Synergy Overdrive blasts.';
        return `
          <div class="codex-card synergy-card">
            <div class="codex-card-head"><strong>✦ ${s.name || 'Hero Synergy'}</strong></div>
            <div class="codex-pair">${pairTxt}</div>
            <p>${desc}</p>
          </div>
        `;
      }).join('');

      body.innerHTML = `
        <div class="codex-banner">
          <strong>⚡ Synergy Overdrive:</strong> Place paired heroes within tether range to link them with a glowing beam. Whenever a linked hero casts their Special Ability, they unleash a golden <strong>Synergy Overdrive</strong> shockwave &amp; beam pillar!
        </div>
        <div class="codex-grid">${cards}</div>
      `;
      return;
    }

    if (tabId === 'heroes') {
      const heroes = GD.HEROES ? Object.values(GD.HEROES) : [];
      const abMap = GD.HERO_ABILITIES || {};
      const cards = heroes.map((h) => {
        const cost = h.cost
          ? `${h.cost.gold || 0}g${h.cost.nectar ? ' · ' + h.cost.nectar + 'n' : ''}${h.cost.diamonds ? ' · ' + h.cost.diamonds + '◆' : ''}`
          : '';
        const abs = (abMap[h.id] || []).map((a) =>
          `<span class="codex-chip">${a.icon} ${a.name} <em>(Lv ${a.unlockLv})</em></span>`
        ).join('');
        return `
          <div class="codex-card">
            <div class="codex-card-head">
              <strong>${h.icon || '⚔️'} ${h.name}</strong>
              <span class="codex-cost">${cost}</span>
            </div>
            <p>${h.role || h.desc || 'Deploy anywhere on the map &amp; reposition anytime.'}</p>
            ${abs ? `<div class="codex-chips">${abs}</div>` : ''}
          </div>
        `;
      }).join('');

      body.innerHTML = `
        <div class="codex-banner">
          <strong>Deployment Limits:</strong> Max <strong>${getMaxHeroes()}</strong> total heroes · Up to <strong>${getMaxSameHero()}</strong> of the same hero type. Tap any hero on the map to <strong>👻 Possess</strong> (${getPossessionDuration()}s), <strong>📍 Move</strong>, or <strong>Upgrade</strong>.
        </div>
        <div class="codex-grid">${cards}</div>
      `;
      return;
    }

    if (tabId === 'towers') {
      const towers = GD.TOWERS ? Object.values(GD.TOWERS) : FALLBACK_TOWERS;
      const cards = towers.map((t) => `
        <div class="codex-card">
          <div class="codex-card-head">
            <strong>${t.icon || '🗼'} ${t.name}</strong>
            ${t.cost ? `<span class="codex-cost">${t.cost.gold || t.cost}g</span>` : ''}
          </div>
          <p>${t.desc || t.role || 'Upgradeable Lv 1–5 defensive structure.'}</p>
        </div>
      `).join('');

      body.innerHTML = `
        <div class="codex-banner">
          <strong>🏔️ High Ground Bonus:</strong> Max <strong>${getMaxTowers()}</strong> towers. Green-rimmed High Ground pads grant <strong>+25% Attack Range</strong> to towers and heroes positioned on them.
        </div>
        <div class="codex-grid">${cards}</div>
      `;
      return;
    }

    if (tabId === 'enemies') {
      const enemies = GD.ENEMIES ? Object.values(GD.ENEMIES) : [];
      const cards = enemies.map((e) => `
        <div class="codex-card ${e.isBoss ? 'boss-card' : ''}">
          <div class="codex-card-head">
            <strong>${e.isBoss ? '👑 ' : ''}${e.name}</strong>
            <span class="codex-cost">HP ${e.hp || '?'} · Arm ${e.armour || 0}</span>
          </div>
          <p>${e.isBoss ? 'Multi-phase Boss with Elemental Rune Shield &amp; 60%/30% Lethal Telegraph slams.' : (e.flying ? 'Flying unit — target with ranged heroes, towers &amp; Bolt Rune.' : 'Ground raider marching toward Oakhaven Gate.')}</p>
        </div>
      `).join('');

      body.innerHTML = `
        <div class="codex-banner">
          <strong>🛡️ Boss Rune-Weak Shields (3× Shatter):</strong>
          <span class="codex-chip">🔥 Ember Shield → Weak to ❄️ Frost</span>
          <span class="codex-chip">❄️ Frost Shield → Weak to 🔥 Fire</span>
          <span class="codex-chip">🔮 Void Shield → Weak to ⚡ Bolt</span>
        </div>
        <div class="codex-grid">${cards}</div>
      `;
      return;
    }

    // Runes & Mid-Wave Twists
    body.innerHTML = `
      <div class="codex-grid">
        <div class="codex-card">
          <div class="codex-card-head"><strong>⭕ Ward Rune</strong></div>
          <p>Heals MainWizard and nearby heroes, and immediately triggers <strong>Shatter Revive</strong> on petrified stone heroes.</p>
        </div>
        <div class="codex-card">
          <div class="codex-card-head"><strong>⚡ Bolt Rune</strong></div>
          <p>Unleashes 3D Chain Lightning across up to 4 enemies. Deals <strong>3× damage</strong> to Void Boss Shields.</p>
        </div>
        <div class="codex-card">
          <div class="codex-card-head"><strong>🔥 Fire &amp; ❄️ Frost Runes</strong></div>
          <p>Fire burns swarms &amp; shatters Frost Shields (3×). Frost slows lanes &amp; shatters Ember Shields (3×).</p>
        </div>
        <div class="codex-card">
          <div class="codex-card-head"><strong>💎 Treasure Runner</strong></div>
          <p>Spawns 5s into every even wave on a flank lane. Intercept before it escapes for <strong>+3◆ &amp; +15 Nectar</strong>!</p>
        </div>
        <div class="codex-card">
          <div class="codex-card-head"><strong>🔮 Void Obelisk Drop</strong></div>
          <p>Slams down 9s into every 3rd wave, cutting damage to nearby enemies by 65% until destroyed (+45g +1◆).</p>
        </div>
        <div class="codex-card">
          <div class="codex-card-head"><strong>🔥 Arcane Momentum</strong></div>
          <p>Consecutive Wand Bolt hits climb Tiers 1–3 (+14% / +28% / +42% cast speed). Taking damage resets it.</p>
        </div>
      </div>
    `;
  };

  const openCodex = () => {
    modal.classList.remove('hidden');
    renderTab(activeTab);
  };
  const closeCodex = () => modal.classList.add('hidden');

  if (openBtn) openBtn.addEventListener('click', openCodex);
  if (closeBtn) closeBtn.addEventListener('click', closeCodex);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeCodex(); });
  tabs.forEach((t) => t.addEventListener('click', () => renderTab(t.dataset.tab)));

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyC' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (modal.classList.contains('hidden')) openCodex();
      else closeCodex();
    } else if (e.code === 'Escape' && !modal.classList.contains('hidden')) {
      closeCodex();
    }
  });

  // Force Landscape Mode helper for mobile devices
  const lockBtn = document.getElementById('btn-lock-landscape');
  if (lockBtn) {
    lockBtn.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape');
        }
      } catch {
        // Fallback: user rotates device physically; overlay auto-hides in landscape
      }
    });
  }
}
