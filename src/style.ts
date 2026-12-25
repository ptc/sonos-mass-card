/** Shared card styles. Kept dependency-free and themeable via CSS variables. */
export const BASE_CSS = `
  :host { display: block; overflow-anchor: none; }
  * { box-sizing: border-box; }
  ha-card {
    display: block;
    padding: 5px;
    overflow: hidden;
    background: var(--ha-card-background, var(--card-background-color));
  }
  .header {
    display: flex; align-items: center; justify-content: space-between;
    gap: 8px; margin-bottom: 4px;
  }
  .header .title {
    font-size: 16px; font-weight: 600;
    color: var(--primary-text-color);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    flex: 1; min-width: 0;
  }
  .header .actions { display: flex; gap: 4px; align-items: center; flex: none; margin-left: auto; }
  .header-badge {
    flex: none; font-size: 10px; font-weight: 700; letter-spacing: 0.4px;
    padding: 1px 5px; border-radius: 4px;
    background: var(--primary-color); color: var(--text-primary-color, #fff);
  }
  .header-badge.ma { background: var(--smc-ma, #8e24aa); }
  .header-badge.other { background: var(--disabled-text-color); }
  button {
    font: inherit; color: inherit; background: none; border: none;
    cursor: pointer; padding: 0;
  }
  .icon-btn {
    display: inline-flex; align-items: center; justify-content: center;
    width: 36px; height: 36px; border-radius: 50%;
    color: var(--secondary-text-color);
    transition: background 0.15s, color 0.15s;
  }
  .icon-btn:hover { background: var(--secondary-background-color); color: var(--primary-text-color); }
  .icon-btn.active { color: var(--primary-color); }
  .icon-btn:disabled { opacity: 0.35; cursor: default; }
  .icon-btn svg { width: 20px; height: 20px; fill: currentColor; }

  /* Player selector chips */
  .players-wrap { display: flex; align-items: center; gap: 4px; }
  .players-wrap .players { flex: 1; min-width: 0; }
  .players-nav {
    width: 26px; height: 26px; flex: none; border-radius: 50%;
    background: var(--secondary-background-color); color: var(--secondary-text-color);
    display: inline-flex; align-items: center; justify-content: center;
  }
  .players-nav:hover { color: var(--primary-text-color); }
  .players-nav svg { width: 16px; height: 16px; fill: currentColor; }
  .players-nav[hidden] { display: none; }
  .platform-filter { display: flex; align-items: center; gap: 4px; flex: none; padding-right: 2px; }
  .filter-badge {
    font: inherit; font-size: 10px; font-weight: 700; letter-spacing: 0.4px;
    padding: 2px 6px; border-radius: 4px; cursor: pointer;
    background: var(--secondary-background-color); color: var(--secondary-text-color);
    border: 1px solid transparent; opacity: 0.55;
  }
  .filter-badge:hover { opacity: 0.9; }
  .filter-badge.active { opacity: 1; }
  .filter-badge.current { opacity: 1; color: var(--primary-text-color); box-shadow: inset 0 0 0 1px var(--primary-color); }
  .filter-badge.sonos.active { background: var(--primary-color); color: var(--text-primary-color, #fff); }
  .filter-badge.ma.active { background: var(--smc-ma, #8e24aa); color: var(--text-primary-color, #fff); }
  .filter-badge.other.active { background: var(--disabled-text-color); color: var(--text-primary-color, #fff); }
  .players {
    display: flex; gap: 8px; overflow-x: auto; padding: 2px 0 4px;
    scrollbar-width: thin; overscroll-behavior-x: contain;
  }
  .players::-webkit-scrollbar { height: 6px; }
  .players::-webkit-scrollbar-thumb {
    background: var(--secondary-text-color); border-radius: 3px; opacity: 0.4;
  }
  .players::-webkit-scrollbar-track { background: transparent; }
  .player-chip {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 6px 12px; border-radius: 16px; white-space: nowrap;
    background: var(--secondary-background-color);
    color: var(--secondary-text-color);
    border: 1px solid transparent;
    font-size: 13px; cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
  }
  .player-chip:hover { color: var(--primary-text-color); }
  .player-chip.selected {
    border-color: var(--primary-color);
    color: var(--primary-text-color);
    background: color-mix(in srgb, var(--primary-color) 12%, var(--secondary-background-color));
  }
  .player-chip .dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
  .player-chip .badge {
    font-size: 10px; font-weight: 700; letter-spacing: 0.4px;
    padding: 1px 5px; border-radius: 4px;
    background: var(--primary-color); color: var(--text-primary-color, #fff);
  }
  .player-chip .badge.ma { background: var(--smc-ma, #8e24aa); }
  .player-chip .badge.other { background: var(--disabled-text-color); }
  .player-chip .group-icon { width: 13px; height: 13px; fill: currentColor; opacity: 0.7; }

  .muted { color: var(--secondary-text-color); font-size: 13px; }
  .empty { padding: 18px 4px; text-align: center; color: var(--secondary-text-color); font-size: 14px; }

  /* Now playing */
  ha-card { position: relative; }
  .backdrop {
    position: absolute; inset: -40px; z-index: 0; pointer-events: none;
    background-size: cover; background-position: center;
    filter: blur(46px) saturate(1.3);
    opacity: var(--smc-backdrop-opacity, 0.32);
  }
  .card-content { position: relative; z-index: 1; }
  .np-main { display: flex; gap: 14px; align-items: center; margin: 0 0 6px; }
  .artwork {
    width: 72px; height: 72px; flex: none;
    border-radius: 12px; object-fit: cover;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
    background: var(--secondary-background-color);
  }
  .artwork-placeholder {
    display: flex; align-items: center; justify-content: center;
    color: var(--disabled-text-color);
  }
  .artwork-placeholder svg { width: 36px; height: 36px; fill: currentColor; }
  .np-meta { min-width: 0; flex: 1; }
  .np-title {
    font-size: 16px; font-weight: 600; color: var(--primary-text-color);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .np-artist {
    font-size: 14px; color: var(--secondary-text-color);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .np-album, .np-source {
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 12px;
  }

  .seek-row, .volume-row {
    display: flex; align-items: center; gap: 10px; margin: 3px 0;
  }
  .volume-row { margin-bottom: 0; }
  .seek-row.seek-disabled { opacity: 0.35; }
  .seek-row.seek-disabled input { cursor: default; }
  .seek-row input[type="range"], .volume-row input[type="range"] {
    flex: 1; accent-color: var(--primary-color); height: 4px; cursor: pointer;
  }
  .time { font-size: 12px; color: var(--secondary-text-color); min-width: 34px; text-align: center; font-variant-numeric: tabular-nums; }

  .controls {
    display: flex; align-items: center; justify-content: space-between;
    max-width: 340px; margin: 4px auto 2px;
  }
  .controls .icon-btn { width: 44px; height: 44px; }
  .controls .icon-btn svg { width: 24px; height: 24px; }
  .play-btn {
    width: 56px; height: 56px;
    background: var(--primary-color); color: var(--text-primary-color, #fff);
  }
  .play-btn:hover { background: var(--primary-color); filter: brightness(1.1); color: var(--text-primary-color, #fff); }
  .play-btn svg { width: 28px; height: 28px; }
  .play-btn:disabled { background: var(--disabled-text-color); }

  /* Sources browser overlay */
  .browser {
    position: absolute; inset: 0; z-index: 5;
    display: flex; flex-direction: column;
    background: var(--ha-card-background, var(--card-background-color));
    border-radius: inherit;
  }
  .browser-header { display: flex; align-items: center; gap: 4px; padding: 8px 8px 4px; }
  .browser-title { flex: 1; font-size: 15px; font-weight: 600; color: var(--primary-text-color); padding-left: 4px; }
  .crumbs {
    display: flex; align-items: center; gap: 2px; overflow-x: auto;
    padding: 0 14px 8px; font-size: 12px; color: var(--secondary-text-color);
    scrollbar-width: none;
  }
  .crumb { cursor: pointer; white-space: nowrap; }
  .crumb:hover { color: var(--primary-color); }
  .crumb-sep { opacity: 0.5; }
  .browse-list { flex: 1; overflow-y: auto; padding: 2px 8px 10px; max-height: 360px; }
  .browse-item {
    display: flex; align-items: center; gap: 10px;
    padding: 7px 8px; border-radius: 10px; cursor: pointer;
  }
  .browse-item:hover { background: var(--secondary-background-color); }
  .browse-thumb {
    width: 42px; height: 42px; flex: none;
    border-radius: 8px; object-fit: cover;
    background: var(--secondary-background-color);
    display: flex; align-items: center; justify-content: center;
  }
  .browse-thumb svg { width: 22px; height: 22px; fill: var(--secondary-text-color); }
  .browse-item-text { flex: 1; min-width: 0; }
  .browse-item-title {
    font-size: 14px; color: var(--primary-text-color);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .browse-item-sub { font-size: 12px; color: var(--secondary-text-color); }
  .source-row { padding: 12px 8px; }
  .source-badge {
    font-size: 12px; padding: 5px 10px; border-radius: 6px; flex: none;
  }
  .browse-loading {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    padding: 28px 12px; color: var(--secondary-text-color); font-size: 14px;
  }
  .spinner {
    width: 16px; height: 16px; border-radius: 50%;
    border: 2px solid var(--secondary-background-color);
    border-top-color: var(--primary-color);
    animation: smc-spin 0.8s linear infinite;
  }
  @keyframes smc-spin { to { transform: rotate(360deg); } }

  /* Group panel */
  .dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
  .group-body { flex: 1; overflow-y: auto; max-height: 380px; }
  .group-section { padding: 2px 14px 6px; }
  .group-section-title {
    font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px;
    color: var(--secondary-text-color); margin: 12px 0 4px;
  }
  .group-row {
    display: flex; align-items: center; gap: 10px;
    padding: 7px 8px; border-radius: 10px; cursor: pointer;
  }
  .group-row:hover { background: var(--secondary-background-color); }
  .group-name {
    flex: 1; min-width: 0; font-size: 14px; color: var(--primary-text-color);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .group-check { accent-color: var(--primary-color); width: 16px; height: 16px; pointer-events: none; }
  .group-leader-row {
    display: flex; align-items: center; gap: 8px;
    padding: 2px 8px 8px; font-size: 13px; color: var(--secondary-text-color);
  }
  .group-leader-row select {
    flex: 1; font: inherit; color: var(--primary-text-color);
    background: var(--secondary-background-color);
    border: none; border-radius: 8px; padding: 6px 8px;
  }
  .group-actions { display: flex; gap: 8px; padding: 8px 14px 14px; }
  .btn {
    padding: 9px 16px; border-radius: 10px; font-size: 14px; font-weight: 600;
    background: var(--primary-color); color: var(--text-primary-color, #fff);
  }
  .btn:disabled { opacity: 0.4; cursor: default; }
  .btn.secondary { background: var(--secondary-background-color); color: var(--primary-text-color); }
  .group-error {
    margin: 4px 14px 8px; padding: 8px 12px; border-radius: 8px; font-size: 13px;
    background: color-mix(in srgb, var(--error-color, #e53935) 14%, transparent);
    color: var(--error-color, #e53935);
  }

  /* Extras panel */
  .extra-row { display: flex; align-items: center; gap: 10px; padding: 8px 14px; }
  .extra-icon { width: 22px; height: 22px; flex: none; color: var(--secondary-text-color); display: inline-flex; }
  .extra-icon svg { width: 20px; height: 20px; fill: currentColor; }
  .extra-label {
    flex: 1; min-width: 0; font-size: 14px; color: var(--primary-text-color);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .extra-value {
    min-width: 46px; text-align: right; font-size: 13px;
    color: var(--secondary-text-color); font-variant-numeric: tabular-nums;
  }
  .extra-slider { width: 110px; flex: none; accent-color: var(--primary-color); cursor: pointer; }
  .extra-select {
    font: inherit; font-size: 13px; color: var(--primary-text-color);
    background: var(--secondary-background-color);
    border: none; border-radius: 8px; padding: 5px 8px; max-width: 150px;
  }
  .toggle {
    width: 42px; height: 24px; border-radius: 12px; flex: none;
    background: var(--secondary-background-color);
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    position: relative; transition: background 0.15s;
  }
  .toggle .knob {
    position: absolute; top: 2px; left: 2px; width: 18px; height: 18px;
    border-radius: 50%; background: var(--primary-text-color); opacity: 0.45;
    transition: transform 0.15s, opacity 0.15s;
  }
  .toggle.on { background: var(--primary-color); border-color: transparent; }
  .toggle.on .knob { transform: translateX(18px); background: #fff; opacity: 1; }

  /* -------------------- Kompakt-Modus --------------------
     Cover randlos links über die volle Kartenhöhe;
     ALLE Controls (Transport, Volume, Shuffle/Repeat, Actions + Player-Dropdown)
     in der Spalte rechts vom Cover. Kein Titel, keine Seekbar, keine Chips. */
  :host(.compact) ha-card { padding: 0; }
  .np-compact { display: flex; align-items: stretch; height: var(--smc-compact-height, 120px); }
  .compact-cover-img {
    display: block; flex: none; height: 100%; width: auto; aspect-ratio: 1 / 1; object-fit: cover;
  }
  .compact-cover-placeholder {
    flex: none; height: 100%; aspect-ratio: 1 / 1;
    display: flex; align-items: center; justify-content: center;
    color: var(--disabled-text-color);
    background: linear-gradient(135deg, var(--secondary-background-color), var(--divider-color, #444));
  }
  .compact-cover-placeholder svg { width: 34px; height: 34px; fill: currentColor; }
  .compact-right {
    flex: 1; min-width: 0; height: 100%; overflow: hidden;
    display: flex; flex-direction: column;
    justify-content: center; gap: 6px; padding: 8px 10px;
  }
  .compact-row { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .compact-row-top { gap: 8px; }
  .compact-meta { flex: 1; min-width: 0; }
  .compact-meta .np-title { font-size: 13px; }
  .compact-meta .np-artist { font-size: 11px; }
  .compact-right .icon-btn { width: 24px; height: 24px; }
  .compact-right .icon-btn svg { width: 14px; height: 14px; }
  .compact-transport { display: flex; align-items: center; gap: 2px; flex: none; }
  .compact-transport .icon-btn { width: 28px; height: 28px; }
  .compact-transport .icon-btn svg { width: 15px; height: 15px; }
  .compact-transport .play-btn { width: 32px; height: 32px; }
  .compact-transport .play-btn svg { width: 17px; height: 17px; }
  .compact-right input[type="range"] {
    flex: 1; min-width: 50px; height: 3px;
    accent-color: var(--primary-color); cursor: pointer;
  }
  .compact-end { display: flex; align-items: center; gap: 2px; margin-left: auto; }
  .compact-actions { justify-content: flex-end; gap: 2px; }
  .compact-actions .player-select { max-width: 108px; font-size: 11px; padding: 3px 5px; margin-left: 4px; }
  .player-select {
    font: inherit; font-size: 12px; max-width: 132px;
    padding: 4px 6px; border-radius: 8px; margin-left: 4px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    background: var(--secondary-background-color); color: var(--primary-text-color);
    text-overflow: ellipsis; cursor: pointer;
  }
`;
