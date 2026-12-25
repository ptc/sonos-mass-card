"use strict";(()=>{var B=(t,s)=>()=>(t&&(s=t(t=0)),s);function I(t){let s=t.split(",").map(e=>e.trim()).filter(e=>e.length>0);return s.length>0?s:void 0}function S(t){if(t===null||typeof t!="object")return JSON.stringify(t)??"undefined";if(Array.isArray(t))return`[${t.map(e=>S(e)).join(",")}]`;let s=t;return`{${Object.keys(s).sort().map(e=>`${JSON.stringify(e)}:${S(s[e])}`).join(",")}}`}function ge(t,s){let e={...s??{},type:"custom:sonos-mass-card"},r=t.title.trim();if(r?e.title=r:delete e.title,t.showTitle?delete e.show_title:e.show_title=!1,t.backdrop?delete e.backdrop:e.backdrop=!1,t.platformMode==="all")e.platforms=[];else if(t.platformMode==="custom"){let a=I(t.platformsText);a?e.platforms=a:delete e.platforms}else delete e.platforms;t.hideUnavailable?delete e.hide_unavailable:e.hide_unavailable=!1,t.compact?e.compact=!0:delete e.compact,t.browseFolders?e.browse_folders=!0:delete e.browse_folders,t.playerDropdown?e.player_dropdown=!0:delete e.player_dropdown;let i=I(t.entitiesText);i?e.entities=i:delete e.entities;let o=I(t.excludeText);return o?e.exclude=o:delete e.exclude,e}function be(t){let s="default";return t.platforms&&(s=t.platforms.length===0?"all":"custom"),{title:t.title??"",showTitle:t.show_title!==!1,backdrop:t.backdrop!==!1,platformMode:s,platformsText:(t.platforms??[]).join(", "),hideUnavailable:t.hide_unavailable!==!1,entitiesText:(t.entities??[]).join(", "),excludeText:(t.exclude??[]).join(", "),compact:t.compact===!0,browseFolders:t.browse_folders===!0,playerDropdown:t.player_dropdown===!0}}var ye=B(()=>{"use strict"});var Ae={};var ve,Re,O,_e=B(()=>{"use strict";ye();ve="sonos-mass-card-editor",Re=`
  :host { display: block; }
  .row { display: flex; flex-direction: column; gap: 4px; margin: 12px 0; }
  .row > label { font-size: 13px; font-weight: 500; color: var(--primary-text-color); }
  .hint { font-size: 12px; color: var(--secondary-text-color); }
  input[type="text"] {
    font: inherit; font-size: 14px; padding: 8px 10px;
    color: var(--primary-text-color);
    background: var(--secondary-background-color);
    border: 1px solid var(--divider-color, rgba(127,127,127,0.3));
    border-radius: 8px; outline: none;
  }
  input[type="text"]:focus { border-color: var(--primary-color); }
  .radio-row { display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--primary-text-color); margin: 4px 0; }
  .radio-row input { accent-color: var(--primary-color); }
  .check-row { display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--primary-text-color); }
  .check-row input { accent-color: var(--primary-color); width: 16px; height: 16px; }
`,O=class extends HTMLElement{constructor(){super(),this._root=this.attachShadow({mode:"open"})}setConfig(s){let e=this._config!==void 0&&S(s)===S(this._config);this._config=s,e||this._render()}get _fields(){return be(this._config??{type:"custom:sonos-mass-card"})}_render(){let s=this._fields;this._root.innerHTML=`
      <style>${Re}</style>
      <div class="row">
        <label for="title">Titel</label>
        <input id="title" type="text" data-field="title" value="${this._escape(s.title)}" placeholder="Musik" />
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="showTitle" ${s.showTitle?"checked":""}/> Titel anzeigen</label>
        <span class="hint">Nur gro\xDFe Ansicht: Titel im Kopfbereich ein- oder ausblenden.</span>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="backdrop" ${s.backdrop?"checked":""}/> Blur-Hintergrund anzeigen</label>
        <span class="hint">Weicher, unscharfer Hintergrund aus dem aktuellen Cover.</span>
      </div>
      <div class="row">
        <label>Plattformen</label>
        <label class="radio-row"><input type="radio" name="platformMode" value="default" ${s.platformMode==="default"?"checked":""}/> Nur Sonos &amp; Music Assistant (Standard)</label>
        <label class="radio-row"><input type="radio" name="platformMode" value="all" ${s.platformMode==="all"?"checked":""}/> Alle Medienplayer</label>
        <label class="radio-row"><input type="radio" name="platformMode" value="custom" ${s.platformMode==="custom"?"checked":""}/> Eigene Liste:</label>
        <input type="text" data-field="platformsText" value="${this._escape(s.platformsText)}" placeholder="sonos, music_assistant, ..." />
        <span class="hint">Plattform = Integrationsname aus der Entity-Registry, z. B. sonos oder music_assistant.</span>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="hideUnavailable" ${s.hideUnavailable?"checked":""}/> Nicht verf\xFCgbare Player ausblenden</label>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="compact" ${s.compact?"checked":""}/> Kompakt-Modus (ca. halbe H\xF6he)</label>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="browseFolders" ${s.browseFolders?"checked":""}/> Ordner im Quellen-Browser anzeigen (Music Assistant)</label>
        <span class="hint">Standard: Bei Music Assistant wird nur die Bibliothek gezeigt (Interpreten, Alben, Playlists, Radio \u2026), keine Ordner.</span>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="playerDropdown" ${s.playerDropdown?"checked":""}/> Player-Auswahl als Dropdown (statt Chips-Leiste)</label>
        <span class="hint">Nur gro\xDFe Ansicht: Standard ist die Chips-Leiste unter dem Titel. Das Dropdown spart Platz.</span>
      </div>
      <div class="row">
        <label for="entities">Entities (optional, kommagetrennt)</label>
        <input id="entities" type="text" data-field="entitiesText" value="${this._escape(s.entitiesText)}" placeholder="media_player.beam, media_player.roam" />
        <span class="hint">Leer = automatische Erkennung aller Media-Player.</span>
      </div>
      <div class="row">
        <label for="exclude">Ausschlie\xDFen (optional, kommagetrennt)</label>
        <input id="exclude" type="text" data-field="excludeText" value="${this._escape(s.excludeText)}" placeholder="media_player.tv" />
      </div>
    `,this._root.querySelectorAll("[data-field]").forEach(e=>{e.addEventListener("input",()=>this._changed()),e.addEventListener("change",()=>this._changed())}),this._root.querySelectorAll('input[name="platformMode"]').forEach(e=>{e.addEventListener("change",()=>this._changed())})}_changed(){let s=o=>this._root.querySelector(`[data-field="${o}"]`)?.value??"",e=o=>this._root.querySelector(`[data-field="${o}"]`)?.checked??!1,r=this._root.querySelector('input[name="platformMode"]:checked')?.value??"default",i=ge({title:s("title"),showTitle:e("showTitle"),backdrop:e("backdrop"),platformMode:r,platformsText:s("platformsText"),hideUnavailable:e("hideUnavailable"),entitiesText:s("entitiesText"),excludeText:s("excludeText"),compact:e("compact"),browseFolders:e("browseFolders"),playerDropdown:e("playerDropdown")},this._config);this._config=i,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:i},bubbles:!0,composed:!0}))}_escape(s){return s.replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]??e)}};customElements.get(ve)||customElements.define(ve,O)});var we=["sonos","music_assistant"];var k=null;async function U(t,s=!1){if(!s&&k&&Date.now()-k.fetchedAt<6e4)return k.registry;try{let[e,r]=await Promise.all([t.callWS({type:"config/entity_registry/list"}),t.callWS({type:"config/device_registry/list"})]),i={entities:new Map(e.map(o=>[o.entity_id,o])),devices:new Map(r.map(o=>[o.id,o]))};return k={registry:i,fetchedAt:Date.now()},i}catch(e){console.warn("sonos-mass-card: registry load failed, using empty registry",e);let r={entities:new Map,devices:new Map};return k={registry:r,fetchedAt:Date.now()},r}}function ke(t,s){return t.entities.get(s)?.platform??"unknown"}function V(t,s){let e=t.entities.get(s)?.device_id;return e?t.devices.get(e):void 0}function G(t,s){let e=t.entities.get(s)?.device_id;return e?[...t.entities.values()].filter(r=>r.device_id===e&&!r.disabled_by):[]}function D(t,s){return t.states[s]?.attributes?.friendly_name??s}function C(t){let s=t.split(/\s+/).filter(Boolean),e=new Set,r=[];for(let i of s){let o=i.toLowerCase();e.has(o)||(e.add(o),r.push(i))}return r.join(" ")||t}function Ee(t,s,e,r){let i=r.names?.[e];if(i)return i;let o=V(s,e),a=[];o?.name_by_user&&a.push(o.name_by_user),o?.name&&a.push(o.name),a.push(D(t,e));let n=a.map(C).filter(d=>d.length>0),p=n[0]??e;for(let d of n)d.length<p.length&&(p=d);return p}function $e(t){let s=t?.attributes?.group_members;return Array.isArray(s)?s:[]}function K(t,s,e){let r=e.entities.size>0,i=s.platforms??we,o=new Set(s.exclude??[]),a=s.entities,n;a&&a.length>0?n=a.filter(d=>t.states[d]&&d.startsWith("media_player.")):n=Object.keys(t.states).filter(d=>d.startsWith("media_player."));let p=[];for(let d of n){if(o.has(d))continue;let h=t.states[d];if(!h||s.hide_unavailable!==!1&&h.state==="unavailable")continue;let b=ke(e,d);if(r&&i.length>0&&!i.includes(b))continue;let y=V(e,d);p.push({entity_id:d,name:Ee(t,e,d,s),fullName:D(t,d),state:h.state,platform:b,deviceId:y?.id,deviceName:y?.name_by_user??y?.name??void 0,model:y?.model??void 0,groupMembers:$e(h)})}return p}function z(t,s,e){return!!t.services?.[s]?.[e]}function L(t){switch(t){case"playing":return"var(--smc-playing, #03a9f4)";case"paused":return"var(--smc-paused, #ffb300)";case"idle":return"var(--smc-idle, #9e9e9e)";case"off":return"var(--smc-off, #616161)";case"unavailable":return"var(--smc-unavailable, #e53935)";default:return"var(--smc-idle, #9e9e9e)"}}function E(t){switch(t){case"sonos":return"Sonos";case"music_assistant":return"MA";case"unknown":return"";default:return t}}var W=`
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
     Cover randlos links \xFCber die volle Kartenh\xF6he;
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
`;var f={PAUSE:1,SEEK:2,VOLUME_SET:4,VOLUME_MUTE:8,PREVIOUS_TRACK:16,NEXT_TRACK:32,TURN_ON:128,TURN_OFF:256,PLAY_MEDIA:512,VOLUME_STEP:1024,SELECT_SOURCE:2048,STOP:4096,PLAY:16384,SHUFFLE_SET:32768,SELECT_SOUND_MODE:65536,BROWSE_MEDIA:131072,REPEAT_SET:262144,GROUPING:524288};function g(t,s){return t?((t.attributes?.supported_features??0)&s)!==0:!1}function T(t,s=Date.now()){if(!t)return 0;let e=t.attributes?.media_position;if(typeof e!="number")return 0;if(t.state!=="playing")return e;let r=Date.parse(t.attributes?.media_position_updated_at??"");return Number.isNaN(r)?e:e+Math.max(0,(s-r)/1e3)}function q(t){let s=t?.attributes?.media_duration;return typeof s=="number"?s:0}function w(t){(!Number.isFinite(t)||t<0)&&(t=0);let s=Math.floor(t%60),e=Math.floor(t/60%60),r=Math.floor(t/3600),i=r>0?String(e).padStart(2,"0"):String(e);return r>0?`${r}:${i}:${String(s).padStart(2,"0")}`:`${i}:${String(s).padStart(2,"0")}`}function Y(t){switch(t){case"off":return"all";case"all":return"one";default:return"off"}}function $(t){if(!t)return;let s=t.attributes??{},e=s.entity_picture_local;if(typeof e=="string"&&e.length>0)return e;let r=s.entity_picture;return typeof r=="string"&&r.length>0?r:void 0}var m=(t,s="0 0 24 24")=>`<svg viewBox="${s}" preserveAspectRatio="xMidYMid meet"><path d="${t}"/></svg>`,l={play:m("M8 5v14l11-7z"),pause:m("M6 19h4V5H6v14zm8-14v14h4V5h-4z"),stop:m("M6 6h12v12H6z"),next:m("M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"),previous:m("M6 6h2v12H6zm3.5 6l8.5 6V6z"),volume:m("M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"),mute:m("M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"),shuffle:m("M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"),repeat:m("M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"),repeatOne:m("M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"),group:m("M12 12.75c1.63 0 3.07.39 4.24.9l1.08.52c.9.43 1.68 1.08 1.68 2.33V18H5v-1.5c0-1.25.78-1.9 1.68-2.33l1.08-.52c1.17-.51 2.61-.9 4.24-.9zM12 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm7 1.5c1.11 0 2.35.31 3.24.74.7.34 1.26.83 1.26 1.76V16h-3v-1.5c0-.83-.33-1.58-.87-2.15-.39-.4-.9-.72-1.63-.85zM19 8c1.11 0 2-.89 2-2s-.89-2-2-2-2 .89-2 2 .89 2 2 2zm-14 3.5c-.73.13-1.24.45-1.63.85C2.33 12.92 2 13.67 2 14.5V16h3v-1.5c0-.93.56-1.42 1.26-1.76.89-.43 2.13-.74 3.24-.74-.73-.13-1.24-.45-1.63-.85zM5 8c1.11 0 2-.89 2-2s-.89-2-2-2-2 .89-2 2 .89 2 2 2z"),speaker:m("M12 3L9.5 6H5v12h4.5L12 21V3zm-2 9c0 1.1.9 2 2 2s2-.9 2-2-.9-2-2-2-2 .9-2 2z"),music:m("M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"),chevronRight:m("M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"),chevronLeft:m("M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"),close:m("M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"),playlist:m("M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z"),tuner:m("M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H5V9h6v4zm8 0h-6V9h6v4z"),settings:m("M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"),power:m("M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42C17.99 7.86 19 9.81 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.19 1.01-4.14 2.58-5.42L6.17 5.17C4.23 6.82 3 9.26 3 12c0 4.97 4.03 9 9 9s9-4.03 9-9c0-2.74-1.23-5.18-3.17-6.83z"),folder:m("M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"),album:m("M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"),microphone:m("M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"),radio:m("M3.24 6.15C2.51 6.43 2 7.17 2 8v12c0 1.1.89 2 2 2h16c1.11 0 2-.9 2-2V8c0-.83-.51-1.57-1.24-1.85l-7.19-2.8c-.57-.22-1.18-.22-1.75 0l-7.58 2.8zM12 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm6 8h-3V9h3v3zm-8 0H7V9h3v3zm8 4h-3v-3h3v3zm-8 0H7v-3h3v3z"),moon:m("M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.82.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z")};function c(t){return t.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]??s)}function J(t,s,e){let r=g(t,f.TURN_ON)||g(t,f.TURN_OFF),i=t?.state==="off";return`
        ${e?`
          <button type="button" class="icon-btn" data-action="extras" title="Ger\xE4te-Extras (Nachtmodus, Surround, ...)">${l.tuner}</button>`:""}
        ${s?`
          <button type="button" class="icon-btn" data-action="group" title="Lautsprecher-Gruppen">${l.group}</button>`:""}
        ${g(t,f.BROWSE_MEDIA)?`
          <button type="button" class="icon-btn" data-action="browse" title="Quellen durchsuchen">${l.playlist}</button>`:""}
        ${r?`
          <button type="button" class="icon-btn" data-action="power" title="${i?"Einschalten":"Ausschalten"}">
            ${l.power}
          </button>`:""}`}function Q(t,s,e=!1){let r=t.find(a=>a.entity_id===s),i=r?E(r.platform):"",o=r?.platform==="music_assistant"?"ma":r?.platform==="sonos"?"":"other";return`${e&&i?`<span class="badge ${o} header-badge">${c(i)}</span>`:""}<select class="player-select" data-action="player-select" title="Lautsprecher w\xE4hlen" aria-label="Lautsprecher w\xE4hlen">
    ${t.map(a=>`
      <option value="${c(a.entity_id)}" ${a.entity_id===s?"selected":""}>${c(a.name)}</option>`).join("")}
  </select>`}function X(t,s,e){let r=t.filter(i=>E(i)!=="");return r.length<2?"":`<div class="platform-filter" role="group" aria-label="Plattform-Filter">${r.map(i=>{let o=i==="music_assistant"?"ma":i==="sonos"?"sonos":"other",a=s===i,n=!a&&e===i,p=E(i);return`<button type="button" class="filter-badge ${o}${a?" active":""}${n?" current":""}" data-action="filter-platform"
      data-platform="${c(i)}" data-entity="${c(i)}" aria-pressed="${a}"
      title="${a?"Filter aufheben \u2013 alle Player anzeigen":`Nur ${c(p)}-Player anzeigen`}">${c(p)}</button>`}).join("")}</div>`}function Z(t,s,e=!1,r=!1,i,o,a=[],n){let p=i?.find(h=>h.entity_id===o)?.platform,d=X(a,n,p);return`
    <div class="header">
      ${t?`<div class="title">${c(t)}</div>`:""}
      <div class="actions">${J(s,e,r)}
        ${i&&i.length>0?`${d}${Q(i,o,d==="")}`:""}
      </div>
    </div>`}function ee(t,s,e=[],r){if(t.length===0)return`<div class="empty">Keine Media-Player gefunden.<br>
      <span class="muted">Pr\xFCfe die Filter in der Karten-Konfiguration.</span></div>`;let i=t.map(o=>{let a=o.entity_id===s,n=E(o.platform),p=o.platform==="music_assistant"?"ma":o.platform==="sonos"?"":"other",d=o.groupMembers.length>1;return`
      <button type="button" class="player-chip ${a?"selected":""}" data-action="select-player"
              data-entity="${c(o.entity_id)}" title="${c(o.fullName)}&#10;${c(o.entity_id)}">
        <span class="dot" style="background: ${L(o.state)}"></span>
        <span>${c(o.name)}</span>
        ${d?`<span class="group-icon">${l.group}</span>`:""}
        ${n?`<span class="badge ${p}">${c(n)}</span>`:""}
      </button>`}).join("");return`<div class="players-wrap">
    ${X(e,r,t.find(o=>o.entity_id===s)?.platform)}
    <button type="button" class="players-nav" data-action="players-scroll" data-dir="-1" title="Weitere Player" hidden>${l.chevronLeft}</button>
    <div class="players" data-scroll="players">${i}</div>
    <button type="button" class="players-nav" data-action="players-scroll" data-dir="1" title="Weitere Player" hidden>${l.chevronRight}</button>
  </div>`}function _(t,s,e,r={}){return`<button type="button" class="${["icon-btn",r.big?"play-btn":"",r.active?"active":""].join(" ").trim()}" data-action="${t}" ${e?"":"disabled"}
            title="${c(r.title??t)}">${s}</button>`}function te(t){if(!t)return"";let s=t.attributes??{},e=t.state,r=s.media_title??(e==="off"?"Ausgeschaltet":e==="idle"?"Bereit":""),i=s.media_artist??"",o=s.media_album_name??"",a=s.app_name??s.source??"",n=$(t),p=q(t),d=Math.min(T(t),p||1/0),h=g(t,f.SEEK)&&p>0,b=e==="playing",y=b?g(t,f.PAUSE):g(t,f.PLAY),u=typeof s.volume_level=="number"?s.volume_level:0,v=s.is_volume_muted===!0||u===0,M=g(t,f.VOLUME_SET),N=g(t,f.VOLUME_MUTE),xe=s.shuffle===!0,P=typeof s.repeat=="string"?s.repeat:"off";return`
    <div class="np">
      <div class="np-main">
        ${n?`<img class="artwork" src="${c(n)}" alt="Album Art" />`:`<div class="artwork artwork-placeholder">${l.music}</div>`}
        <div class="np-meta">
          <div class="np-title" title="${c(r)}">${c(r)}</div>
          ${i?`<div class="np-artist">${c(i)}</div>`:""}
          ${o?`<div class="np-album muted">${c(o)}</div>`:""}
          ${a?`<div class="np-source muted">${c(a)}</div>`:""}
        </div>
      </div>

      <div class="seek-row ${h?"":"seek-disabled"}">
        <span class="time" id="smc-pos">${w(d)}</span>
        <input type="range" id="smc-seek" data-action="seek" min="0" max="${Math.max(1,Math.round(p))}"
               value="${Math.round(d)}" step="1" aria-label="Position" ${h?"":"disabled"} />
        <span class="time">${w(p)}</span>
      </div>

      <div class="controls">
        ${_("shuffle",l.shuffle,g(t,f.SHUFFLE_SET),{active:xe,title:"Zufall"})}
        ${_("previous",l.previous,g(t,f.PREVIOUS_TRACK),{title:"Zur\xFCck"})}
        ${_("play-pause",b?l.pause:l.play,y,{big:!0,title:b?"Pause":"Play"})}
        ${_("next",l.next,g(t,f.NEXT_TRACK),{title:"Weiter"})}
        ${_("repeat",P==="one"?l.repeatOne:l.repeat,g(t,f.REPEAT_SET),{active:P!=="off",title:"Wiederholen: "+P})}
      </div>

      ${M||N?`
      <div class="volume-row">
        ${N?_("mute",v?l.mute:l.volume,!0,{title:v?"Stummschaltung aufheben":"Stummschalten"}):""}
        ${M?`
          <input type="range" id="smc-vol" data-action="volume" min="0" max="100" step="1"
                 value="${Math.round(u*100)}" aria-label="Lautst\xE4rke" />
          <span class="time" id="smc-vol-label">${Math.round(u*100)}%</span>`:""}
      </div>`:""}
    </div>`}function re(t,s){if(!t)return"";let e=t.attributes??{},r=t.state,i=e.media_title??(r==="off"?"Ausgeschaltet":r==="idle"?"Bereit":""),o=e.media_artist??"",a=$(t),n=r==="playing",p=n?g(t,f.PAUSE):g(t,f.PLAY),d=typeof e.volume_level=="number"?e.volume_level:0,h=e.is_volume_muted===!0||d===0,b=g(t,f.VOLUME_SET),y=g(t,f.VOLUME_MUTE),u=e.shuffle===!0,v=typeof e.repeat=="string"?e.repeat:"off";return`
    <div class="np-compact">
      ${a?`<img class="compact-cover-img" src="${c(a)}" alt="Album Art" />`:`<div class="compact-cover-placeholder">${l.music}</div>`}
      <div class="compact-right">
        <div class="compact-row compact-row-top">
          <div class="compact-meta">
            <div class="np-title" title="${c(i)}">${c(i)}</div>
            ${o?`<div class="np-artist">${c(o)}</div>`:""}
          </div>
          <div class="compact-transport">
            ${_("previous",l.previous,g(t,f.PREVIOUS_TRACK),{title:"Zur\xFCck"})}
            ${_("play-pause",n?l.pause:l.play,p,{big:!0,title:n?"Pause":"Play"})}
            ${_("next",l.next,g(t,f.NEXT_TRACK),{title:"Weiter"})}
          </div>
        </div>
        <div class="compact-row">
          ${y?_("mute",h?l.mute:l.volume,!0,{title:h?"Stummschaltung aufheben":"Stummschalten"}):""}
          ${b?`<input type="range" id="smc-vol" data-action="volume" min="0" max="100" step="1"
                 value="${Math.round(d*100)}" aria-label="Lautst\xE4rke" />`:""}
          <div class="compact-end">
            ${_("shuffle",l.shuffle,g(t,f.SHUFFLE_SET),{active:u,title:"Zufall"})}
            ${_("repeat",v==="one"?l.repeatOne:l.repeat,g(t,f.REPEAT_SET),{active:v!=="off",title:"Wiederholen: "+v})}
          </div>
        </div>
        <div class="compact-row compact-actions">
          ${J(t,s.showGroup,s.showExtras)}
          ${Q(s.players,s.selectedId)}
        </div>
      </div>
    </div>`}var Se={album:l.album,track:l.music,song:l.music,music:l.music,artist:l.microphone,playlist:l.playlist,directory:l.folder,genre:l.tuner,radio:l.radio,radio_station:l.radio,app:l.speaker,source:l.tuner};function Me(t){return Se[t.media_class??""]??l.music}function se(t){let s=`<button type="button" class="icon-btn" data-action="browse-close" title="Schlie\xDFen">${l.close}</button>`;if(t.source===null){let o=t.sources.map(a=>{let n=a==="music_assistant";return`
        <div class="browse-item source-row" data-action="browse-source" data-source="${a}">
          <span class="badge ${n?"ma":""} source-badge">${n?"MA":"Sonos"}</span>
          <div class="browse-item-text">
            <div class="browse-item-title">${n?"Music Assistant":"Sonos"}</div>
            <div class="browse-item-sub">${n?"Bibliothek: Interpreten, Alben, Playlists, Radio \u2026":"Favoriten, Playlists, Line-In, TV \u2026"}</div>
          </div>
          <span class="icon-btn">${l.chevronRight}</span>
        </div>`}).join("");return`
      <div class="browser">
        <div class="browser-header">
          <div class="browser-title">Quellen</div>
          ${s}
        </div>
        <div class="browse-list" data-scroll="browse-list">
          ${o||'<div class="browse-loading muted">Keine Quellen gefunden.</div>'}
        </div>
      </div>`}let e=[...t.source!=="direct"?['<span class="crumb" data-action="browse-sources">Quellen</span><span class="crumb-sep">\u203A</span>']:[],`<span class="crumb" data-action="browse-crumb" data-depth="-1">${c(t.rootTitle)}</span>`,...t.path.map((o,a)=>`<span class="crumb-sep">\u203A</span><span class="crumb" data-action="browse-crumb" data-depth="${a}">${c(o.title)}</span>`)].join(""),r;return t.loading?r='<div class="browse-loading"><span class="spinner"></span> Lade \u2026</div>':t.error?r=`<div class="browse-loading">Fehler: ${c(t.error)}</div>`:t.items.length===0?r='<div class="browse-loading muted">Keine Inhalte auf dieser Ebene.</div>':r=t.items.map((o,a)=>`
      <div class="browse-item" data-action="browse-open" data-idx="${a}">
        ${o.thumbnail?`<img class="browse-thumb" src="${c(o.thumbnail)}" alt="" loading="lazy" />`:`<div class="browse-thumb">${Me(o)}</div>`}
        <div class="browse-item-text">
          <div class="browse-item-title">${c(o.title)}</div>
          ${o.media_class?`<div class="browse-item-sub">${c(o.media_class)}</div>`:""}
        </div>
        ${o.can_play?`
          <button type="button" class="icon-btn" data-action="browse-play" data-idx="${a}" title="Abspielen">${l.play}</button>`:o.can_expand?`<span class="icon-btn">${l.chevronRight}</span>`:""}
      </div>`).join(""),`
    <div class="browser">
      <div class="browser-header">
        <button type="button" class="icon-btn" data-action="browse-back" ${t.path.length===0&&t.source==="direct"?"disabled":""} title="Zur\xFCck">
          ${l.chevronLeft}
        </button>
        <div class="browser-title">Quellen</div>
        ${s}
      </div>
      <div class="crumbs" data-scroll="crumbs">${e}</div>
      <div class="browse-list" data-scroll="browse-list">${r}</div>
    </div>`}function ie(t){let s=o=>`<span class="dot" style="background: ${L(o)}"></span>`,e=t.currentGroup.length>0?`
    <div class="group-section">
      <div class="group-section-title">Aktuelle Gruppe</div>
      ${t.currentGroup.map(o=>`
        <div class="group-row">
          ${s(o.state)}
          <span class="group-name">${c(o.name)}</span>
          ${t.canUnjoin&&!t.busy?`
            <button type="button" class="icon-btn" data-action="group-unjoin" data-entity="${c(o.entityId)}"
                    title="Aus Gruppe l\xF6sen">${l.close}</button>`:""}
        </div>`).join("")}
    </div>`:"",r=t.canJoin&&t.candidates.length>0?`
    <div class="group-section">
      <div class="group-section-title">Player hinzuf\xFCgen</div>
      <div class="group-leader-row">
        <span>Leader:</span>
        ${t.leaders.length>1?`
          <select data-action="group-leader">
            ${t.leaders.map(o=>`
              <option value="${c(o.entityId)}" ${o.entityId===t.leader?"selected":""}>
                ${c(o.name)}
              </option>`).join("")}
          </select>`:`<b>${c(t.leaders[0]?.name??"")}</b>`}
      </div>
      ${t.candidates.map(o=>`
        <div class="group-row" data-action="group-toggle" data-entity="${c(o.entityId)}">
          <input type="checkbox" class="group-check" ${o.checked?"checked":""} tabindex="-1" />
          ${s(o.state)}
          <span class="group-name">${c(o.name)}</span>
        </div>`).join("")}
    </div>`:"",i=t.candidates.filter(o=>o.checked).length;return`
    <div class="browser">
      <div class="browser-header">
        <div class="browser-title">Lautsprecher-Gruppen</div>
        ${t.busy?'<span class="spinner"></span>':""}
        <button type="button" class="icon-btn" data-action="group-close" title="Schlie\xDFen">${l.close}</button>
      </div>
      ${t.error?`<div class="group-error">${c(t.error)}</div>`:""}
      <div class="group-body" data-scroll="group-body">
        ${e}
        ${r}
        ${t.currentGroup.length===0&&t.candidates.length===0?'<div class="browse-loading muted">Keine anderen Player gefunden.</div>':""}
      </div>
      <div class="group-actions">
        ${t.canJoin&&t.candidates.length>0?`
          <button type="button" class="btn" data-action="group-join" ${i===0||t.busy?"disabled":""}>
            ${i>0?`Hinzuf\xFCgen (${i})`:"Hinzuf\xFCgen"}
          </button>`:""}
        ${t.canUnjoin&&t.currentGroup.length>0?`
          <button type="button" class="btn secondary" data-action="group-unjoin-all" ${t.busy?"disabled":""}>
            Gruppe aufl\xF6sen
          </button>`:""}
      </div>
    </div>`}function oe(t){let s=t.map(e=>{let r=`<span class="extra-icon">${e.icon}</span>`,i=`<span class="extra-label" title="${c(e.label)}">${c(e.label)}</span>`;return e.domain==="switch"?`
        <div class="extra-row">
          ${r}${i}
          <button type="button" class="toggle ${e.on?"on":""}" data-action="extra-switch"
                  data-entity="${c(e.entityId)}" role="switch" aria-checked="${e.on??!1}"
                  title="${c(e.label)}">
            <span class="knob"></span>
          </button>
        </div>`:e.domain==="number"?`
        <div class="extra-row">
          ${r}${i}
          <input type="range" class="extra-slider" data-action="extra-number"
                 data-entity="${c(e.entityId)}" data-unit="${c(e.unit??"")}"
                 min="${e.min}" max="${e.max}" step="${e.step}" value="${e.value}" />
          <span class="extra-value">${e.value}${c(e.unit??"")}</span>
        </div>`:`
      <div class="extra-row">
        ${r}${i}
        <select class="extra-select" data-action="extra-select" data-entity="${c(e.entityId)}">
          ${(e.options??[]).map(o=>`
            <option value="${c(o)}" ${o===e.current?"selected":""}>${c(o)}</option>`).join("")}
        </select>
      </div>`}).join("");return`
    <div class="browser">
      <div class="browser-header">
        <div class="browser-title">Ger\xE4te-Extras</div>
        <button type="button" class="icon-btn" data-action="extras-close" title="Schlie\xDFen">${l.close}</button>
      </div>
      <div class="group-body" data-scroll="extras-body">
        ${s||'<div class="browse-loading muted">Keine Extras f\xFCr dieses Ger\xE4t verf\xFCgbar.</div>'}
      </div>
    </div>`}var Te={night_sound:"Nachtmodus",speech_enhancement:"Sprachverbesserung",surround_enabled:"Surround",subwoofer_enabled:"Subwoofer",loudness:"Loudness",crossfade:"Crossfade",tv_autoplay:"TV-Autoplay",ungroup_on_autoplay:"Ungruppieren bei Autoplay",surround_music_full_volume:"Surround: volle Lautst\xE4rke",bass:"Bass",treble:"H\xF6hen",balance:"Balance",audio_delay:"Audio-Verz\xF6gerung",sub_gain:"Subwoofer-Pegel",surround_level:"Surround-Pegel",music_surround_level:"Musik-Surround-Pegel"},Pe={night_sound:l.moon,speech_enhancement:l.microphone,surround_enabled:l.speaker,subwoofer_enabled:l.speaker,loudness:l.volume,crossfade:l.shuffle,tv_autoplay:l.power,ungroup_on_autoplay:l.group},ae={switch:0,select:1,number:2};function Ce(t){if(!t)return"";let s=t.replace(/_/g," ");return s.charAt(0).toUpperCase()+s.slice(1)}function ze(t,s,e){let r=t.entities.get(e),i=r?.translation_key??"";return Te[i]||r?.original_name||r?.name||(i?Ce(i):"")||s.states[e]?.attributes?.friendly_name||e}function Le(t,s){return Pe[s]??(t==="number"?l.tuner:t==="select"?l.playlist:l.settings)}function ne(t,s,e){let r=[];for(let i of G(s,e)){let o=i.entity_id;if(o===e)continue;let a=o.split(".")[0];if(a!=="switch"&&a!=="number"&&a!=="select")continue;let n=t.states[o];if(!n||n.state==="unavailable")continue;let p=i.translation_key??"",d={entityId:o,domain:a,label:ze(s,t,o),icon:Le(a,p)};if(a==="switch")r.push({...d,on:n.state==="on"});else if(a==="number"){let h=Number(n.state);r.push({...d,value:Number.isFinite(h)?h:0,min:typeof n.attributes.min=="number"?n.attributes.min:0,max:typeof n.attributes.max=="number"?n.attributes.max:100,step:typeof n.attributes.step=="number"?n.attributes.step:1,unit:typeof n.attributes.unit_of_measurement=="string"?n.attributes.unit_of_measurement:void 0})}else{let h=Array.isArray(n.attributes.options)?n.attributes.options:[];if(h.length===0)continue;r.push({...d,options:h,current:n.state})}}return r.sort((i,o)=>ae[i.domain]-ae[o.domain]||i.label.localeCompare(o.label))}function x(){return{open:!1,loading:!1,rootTitle:"Quellen",path:[],items:[],source:null,sources:[]}}var He=[{id:"artists",type:"artist",title:"Interpreten",mediaClass:"artist"},{id:"albums",type:"album",title:"Alben",mediaClass:"album"},{id:"tracks",type:"track",title:"Titel",mediaClass:"track"},{id:"playlists",type:"playlist",title:"Playlists",mediaClass:"playlist"},{id:"radio",type:"radio",title:"Radiosender",mediaClass:"music"},{id:"podcasts",type:"podcast",title:"Podcasts",mediaClass:"podcast"},{id:"audiobooks",type:"audiobook",title:"H\xF6rb\xFCcher",mediaClass:"directory"}];function le(t,s){return s?t:He.map(e=>({title:e.title,media_class:e.mediaClass,media_content_id:e.id,media_content_type:e.type,can_play:!1,can_expand:!0,thumbnail:null}))}async function ce(t,s,e){let r={type:"media_player/browse_media",entity_id:s};return e&&(r.media_content_id=e.id,r.media_content_type=e.type),t.callWS(r)}function de(t){let s=new Map,e=new Set,r=a=>{let n=a;for(;s.has(n);)n=s.get(n);let p=a;for(;s.has(p);){let d=s.get(p);s.set(p,n),p=d}return n};for(let[a,n]of t){e.add(a);for(let p of n){if(p===a)continue;e.add(p);let d=r(a),h=r(p);d!==h&&s.set(d,h)}}let i=new Map;for(let a of e){let n=r(a),p=i.get(n)??[];p.push(a),i.set(n,p)}let o=new Map;for(let a of i.values())a.length>1&&(a.sort(),o.set(a[0],a));return o}function pe(t,s){for(let e of t.values())if(e.includes(s))return e}function ue(t){let s=new Map;for(let[e,r]of Object.entries(t)){if(!e.startsWith("media_player."))continue;let i=r.attributes?.group_members;Array.isArray(i)&&i.length>0&&s.set(e,i.filter(o=>typeof o=="string"))}return s}function H(t,s){return z(t,"media_player","join")&&g(s,f.GROUPING)}function R(t,s){return z(t,"media_player","unjoin")&&g(s,f.GROUPING)}async function he(t,s,e){await t.callService("media_player","join",{group_members:e},{entity_id:s})}async function A(t,s){await t.callService("media_player","unjoin",{},{entity_id:s})}function me(t){if(!t)return null;let s=t.attributes??{};return{state:t.state,supportedFeatures:s.supported_features??0,mediaTitle:s.media_title,mediaArtist:s.media_artist,mediaAlbum:s.media_album_name,source:s.app_name??s.source,picture:s.entity_picture_local??s.entity_picture,volume:s.volume_level,muted:s.is_volume_muted,shuffle:s.shuffle,repeat:s.repeat,duration:s.media_duration,groupMembers:Array.isArray(s.group_members)?s.group_members.join(","):void 0,position:t.state==="playing"?void 0:s.media_position}}function fe(t){return JSON.stringify(t)}var F="sonos-mass-card",Ie="1.8.1",j=class extends HTMLElement{constructor(){super();this._players=[];this._loading=!1;this._interacting=!1;this._scrollPositions=new Map;this._browser=x();this._groups=new Map;this._group={open:!1,busy:!1,error:void 0,checked:new Set,leader:void 0};this._extrasOpen=!1;this._lastKey="";this._renderScheduled=!1;this._currentExtras=[];this._sectionHtml={};this._root=this.attachShadow({mode:"open"}),this._root.addEventListener("click",e=>void this._onClick(e)),this._root.addEventListener("input",e=>this._onSliderInput(e)),this._root.addEventListener("change",e=>void this._onChange(e)),this._root.addEventListener("wheel",e=>this._onWheel(e),{passive:!1})}connectedCallback(){this._tickTimer=window.setInterval(()=>this._tick(),1e3)}disconnectedCallback(){this._tickTimer!==void 0&&window.clearInterval(this._tickTimer)}set hass(e){this._hass=e,this._interacting||this._update()}setConfig(e){if(!e)throw new Error("Invalid configuration");this._config=e,this._selectedEntity=void 0,this._platformFilter=void 0,this._lastKey="",this.classList.toggle("compact",e.compact===!0),this._update()}getCardSize(){return 5}static async getConfigElement(){return await Promise.resolve().then(()=>(_e(),Ae)),document.createElement("sonos-mass-card-editor")}static getStubConfig(){return{type:"custom:sonos-mass-card",title:"Musik"}}get _selected(){return this._players.find(e=>e.entity_id===this._selectedEntity)}get _visiblePlayers(){return this._platformFilter?this._players.filter(e=>e.platform===this._platformFilter):this._players}get _platforms(){let e=["sonos","music_assistant"];return[...new Set(this._players.map(r=>r.platform))].sort((r,i)=>{let o=e.indexOf(r),a=e.indexOf(i);return(o===-1?99:o)-(a===-1?99:a)||r.localeCompare(i)})}get _selectedState(){return this._selectedEntity?this._hass?.states[this._selectedEntity]:void 0}_ensureVisibleSelection(){if(!this._platformFilter)return;let e=this._visiblePlayers;e.length>0&&!e.some(r=>r.entity_id===this._selectedEntity)&&(this._selectedEntity=e[0].entity_id,this._browser=x(),this._group.open=!1,this._extrasOpen=!1)}async _update(){if(!(!this._hass||!this._config||this._loading)){this._loading=!0;try{this._registry=await U(this._hass),this._players=K(this._hass,this._config,this._registry),this._groups=de(ue(this._hass.states)),(!this._selectedEntity||!this._players.some(e=>e.entity_id===this._selectedEntity))&&(this._selectedEntity=this._players[0]?.entity_id),this._platformFilter&&!this._players.some(e=>e.platform===this._platformFilter)&&(this._platformFilter=void 0),this._ensureVisibleSelection()}finally{this._loading=!1}this._refresh()}}_saveScroll(){this._root.querySelectorAll("[data-scroll]").forEach(e=>{this._scrollPositions.set(e.dataset.scroll??"",{left:e.scrollLeft,top:e.scrollTop})})}_restoreScroll(){this._root.querySelectorAll("[data-scroll]").forEach(e=>{let r=this._scrollPositions.get(e.dataset.scroll??"");r&&(e.scrollLeft=r.left,e.scrollTop=r.top)})}_refresh(e=!1){if(!this._hass||!this._config)return;let r=this._selectedState;this._currentExtras=this._selectedEntity&&this._registry?ne(this._hass,this._registry,this._selectedEntity):[];let i=this._group.open&&this._selectedEntity?this._groupModel():null,o=fe({title:this._config.show_title===!1?"":this._config.title??"Musik",selected:this._selectedEntity,filter:this._platformFilter,backdrop:this._config.backdrop!==!1,players:this._players.map(n=>[n.entity_id,n.name,n.state,n.platform,n.groupMembers.join(",")]),entity:me(r),browser:this._browser.open?{loading:this._browser.loading,error:this._browser.error,rootTitle:this._browser.rootTitle,source:this._browser.source,sources:this._browser.sources,path:this._browser.path.map(n=>n.id),items:this._browser.items.map(n=>[n.media_content_id,n.title,n.thumbnail,n.can_play,n.can_expand,n.media_class])}:null,group:i?{busy:i.busy,error:i.error,currentGroup:i.currentGroup.map(n=>[n.entityId,n.name,n.state]),candidates:i.candidates.map(n=>[n.entityId,n.name,n.state,n.checked]),leaders:i.leaders.map(n=>[n.entityId,n.name]),leader:i.leader,canJoin:i.canJoin,canUnjoin:i.canUnjoin}:null,extrasOpen:this._extrasOpen,extras:this._extrasOpen?this._currentExtras.map(n=>[n.entityId,n.domain,n.label,n.on,n.value,n.current]):null});if(!e&&o===this._lastKey||(this._lastKey=o,this._renderScheduled))return;this._renderScheduled=!0,(typeof requestAnimationFrame=="function"?n=>requestAnimationFrame(n):n=>setTimeout(n,16))(()=>{this._renderScheduled=!1,this._renderNow()})}_renderNow(){if(!this._config||!this._hass)return;this._ensureSkeleton(),this._saveScroll();let e=this._captureFocus(),r=window.scrollY,i=this._config.show_title===!1?"":this._config.title??"Musik",o=this._selectedState,a=$(o),n=this._players.length>1&&(H(this._hass,o)||R(this._hass,o)),p=this._currentExtras,d=this._config.compact===!0,h=this._config.player_dropdown===!0,b=this._platforms,y=this._visiblePlayers,u=this._root.getElementById("smc-backdrop");if(u){let v=this._config.backdrop!==!1&&a?`url("${a.replace(/["\\]/g,"\\$&")}")`:"none";u.style.backgroundImage!==v&&(u.style.backgroundImage=v)}this._setSection("smc-header",d?"":Z(i,o,n,p.length>0,h?y:void 0,this._selectedEntity,b,this._platformFilter)),this._setSection("smc-players",d||h&&y.length>0?"":ee(y,this._selectedEntity,b,this._platformFilter)),this._setSection("smc-np",d?re(o,{showGroup:n,showExtras:p.length>0,players:this._players,selectedId:this._selectedEntity}):te(o)),this._setSection("smc-panel",this._browser.open?se(this._browser):this._group.open?ie(this._groupModel()):this._extrasOpen?oe(p):""),this._restoreScroll(),this._restoreFocus(e),this._updatePlayersNav(),window.scrollY!==r&&window.scrollTo(0,r)}_ensureSkeleton(){this._root.getElementById("smc-header")||(this._root.innerHTML=`
      <style>${W}</style>
      <ha-card>
        <div class="backdrop" id="smc-backdrop"></div>
        <div class="card-content">
          <div id="smc-header"></div>
          <div id="smc-players"></div>
          <div id="smc-np"></div>
        </div>
        <div id="smc-panel"></div>
      </ha-card>`,this._sectionHtml={})}_setSection(e,r){if(this._sectionHtml[e]===r)return;this._sectionHtml[e]=r;let i=this._root.getElementById(e);i&&(i.innerHTML=r)}_updatePlayersNav(){let e=this._root.querySelector(".players");if(!e)return;let r=e.scrollWidth-e.clientWidth>4;this._root.querySelectorAll(".players-nav").forEach(i=>{i.hidden=!r})}_captureFocus(){let e=this._root.activeElement;return!e||!e.dataset||!e.dataset.action?null:{action:e.dataset.action,entity:e.dataset.entity,idx:e.dataset.idx}}_restoreFocus(e){if(!e)return;let r=`[data-action="${e.action}"]`;e.entity&&(r+=`[data-entity="${CSS.escape(e.entity)}"]`),e.idx!==void 0&&(r+=`[data-idx="${CSS.escape(e.idx)}"]`);let i=this._root.querySelector(r);i&&typeof i.focus=="function"&&i.focus({preventScroll:!0})}_onWheel(e){let i=e.target.closest?.('[data-scroll="players"], [data-scroll="crumbs"]');if(!i||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;let o=i.scrollWidth-i.clientWidth;if(o<=0)return;let a=i.scrollLeft+e.deltaY;a<=0&&e.deltaY<0||a>=o&&e.deltaY>0||(e.preventDefault(),i.scrollLeft=a)}_groupModel(){let e=this._hass,r=this._selectedEntity,i=this._selectedState,o=u=>{let v=this._players.find(M=>M.entity_id===u);return v?v.name:C(e.states[u]?.attributes?.friendly_name??u)},a=u=>e.states[u]?.state??"unknown",n=pe(this._groups,r)??[],p=new Set(n),d=n.map(u=>({entityId:u,name:o(u),state:a(u)})),h=this._players.filter(u=>u.entity_id!==r&&!p.has(u.entity_id)).map(u=>({entityId:u.entity_id,name:u.name,state:u.state,checked:this._group.checked.has(u.entity_id)})),b=n.length>1?d:[{entityId:r,name:o(r),state:a(r)}],y=this._group.leader&&b.some(u=>u.entityId===this._group.leader)?this._group.leader:r;return{busy:this._group.busy,error:this._group.error,currentGroup:d,candidates:h,leaders:b,leader:y,canJoin:H(e,i),canUnjoin:R(e,i)}}_tick(){let e=this._selectedState;if(!e||e.state!=="playing"||this._interacting)return;let r=T(e),i=this._root.getElementById("smc-pos");i&&(i.textContent=w(r));let o=this._root.getElementById("smc-seek");o&&this._root.activeElement!==o&&(o.value=String(Math.round(r)))}async _call(e,r,i={},o){let a=o??this._selectedEntity;if(!(!this._hass||!a))try{await this._hass.callService(e,r,i,{entity_id:a})}catch(n){console.error(`sonos-mass-card: ${e}.${r} failed`,n)}}async _onClick(e){let r=e.target.closest("[data-action]");if(!r||r.hasAttribute("disabled"))return;let i=r.dataset.action,o=this._selectedState;if(i==="select-player"){this._selectedEntity=r.dataset.entity,this._browser=x(),this._group.open=!1,this._extrasOpen=!1,this._refresh(!0);return}if(i==="players-scroll"){let a=this._root.querySelector(".players");a&&a.scrollBy({left:Number(r.dataset.dir)*Math.max(150,a.clientWidth*.7),behavior:"smooth"});return}if(i==="filter-platform"){let a=r.dataset.platform;this._platformFilter=this._platformFilter===a?void 0:a,this._ensureVisibleSelection(),this._refresh(!0);return}if(o)switch(i){case"play-pause":await this._call("media_player",o.state==="playing"?"media_pause":"media_play");break;case"next":await this._call("media_player","media_next_track");break;case"previous":await this._call("media_player","media_previous_track");break;case"stop":await this._call("media_player","media_stop");break;case"mute":await this._call("media_player","volume_mute",{is_volume_muted:o.attributes.is_volume_muted!==!0});break;case"shuffle":await this._call("media_player","shuffle_set",{shuffle:o.attributes.shuffle!==!0});break;case"repeat":await this._call("media_player","repeat_set",{repeat:Y(o.attributes.repeat)});break;case"power":await this._call("media_player",o.state==="off"?"turn_on":"turn_off");break;case"browse":{this._group.open=!1,this._extrasOpen=!1;let a=this._availableSources();this._browser={...x(),open:!0,sources:a},a.length===0?(this._browser.source="direct",this._browser.loading=!0,this._refresh(!0),await this._browseFetch()):a.length===1?await this._enterSource(a[0]):this._refresh(!0);break}case"browse-source":await this._enterSource(r.dataset.source);break;case"browse-sources":this._showSources();break;case"browse-close":this._browser=x(),this._refresh(!0);break;case"browse-back":if(this._browser.source===null)break;if(this._browser.path.length===0){this._browser.source!=="direct"&&this._showSources();break}await this._browseGoTo(this._browser.path.length-2);break;case"browse-crumb":await this._browseGoTo(Number(r.dataset.depth));break;case"browse-open":{let a=this._browser.items[Number(r.dataset.idx)];if(!a)break;a.can_expand?await this._browseExpand(a):a.can_play&&await this._browsePlay(a);break}case"browse-play":{let a=this._browser.items[Number(r.dataset.idx)];a&&await this._browsePlay(a);break}case"group":this._browser=x(),this._extrasOpen=!1,this._group={open:!0,busy:!1,error:void 0,checked:new Set,leader:void 0},this._refresh(!0);break;case"group-close":this._group.open=!1,this._refresh(!0);break;case"group-toggle":{let a=r.dataset.entity;this._group.checked.has(a)?this._group.checked.delete(a):this._group.checked.add(a),this._refresh(!0);break}case"group-join":await this._groupJoin();break;case"group-unjoin":await this._groupUnjoin(r.dataset.entity);break;case"group-unjoin-all":await this._groupUnjoinAll();break;case"extras":this._browser=x(),this._group.open=!1,this._extrasOpen=!0,this._refresh(!0);break;case"extras-close":this._extrasOpen=!1,this._refresh(!0);break;case"extra-switch":{let a=r.dataset.entity,n=this._hass?.states[a]?.state==="on";await this._call("switch",n?"turn_off":"turn_on",{},a);break}}}async _groupJoin(){if(!this._hass)return;let e=this._groupModel(),r=[...this._group.checked];if(r.length!==0){this._group.busy=!0,this._group.error=void 0,this._refresh(!0);try{await he(this._hass,e.leader,r),this._group.checked.clear()}catch(i){this._group.error=i instanceof Error?i.message:String(i)}this._group.busy=!1,this._refresh(!0)}}async _groupUnjoin(e){if(this._hass){this._group.busy=!0,this._group.error=void 0,this._refresh(!0);try{await A(this._hass,e),this._group.checked.delete(e)}catch(r){this._group.error=r instanceof Error?r.message:String(r)}this._group.busy=!1,this._refresh(!0)}}async _groupUnjoinAll(){if(!this._hass)return;let e=this._groupModel().currentGroup.map(o=>o.entityId);this._group.busy=!0,this._group.error=void 0,this._refresh(!0);let i=(await Promise.allSettled(e.map(o=>A(this._hass,o)))).find(o=>o.status==="rejected");i&&(this._group.error=i.status==="rejected"?String(i.reason):"Unjoin fehlgeschlagen"),this._group.busy=!1,this._refresh(!0)}_availableSources(){let e=new Set(this._players.map(i=>i.platform)),r=[];return e.has("sonos")&&r.push("sonos"),e.has("music_assistant")&&r.push("music_assistant"),r}_showSources(){this._browser.source=null,this._browser.path=[],this._browser.items=[],this._browser.error=void 0,this._browser.loading=!1,this._browser.rootTitle="Quellen",this._refresh(!0)}async _enterSource(e){let r=this._selected;if(!r||r.platform!==e){let i=this._players.find(o=>o.platform===e);i&&(this._selectedEntity=i.entity_id)}this._browser.source=e,this._browser.path=[],this._browser.items=[],this._browser.error=void 0,this._browser.loading=!0,this._browser.rootTitle=e==="sonos"?"Sonos":"Music Assistant",this._scrollPositions.delete("browse-list"),this._refresh(!0),await this._browseFetch()}async _browseFetch(e){if(!(!this._hass||!this._selectedEntity)){this._browser.loading=!0,this._browser.error=void 0,this._refresh(!0);try{let r=await ce(this._hass,this._selectedEntity,e);if(e)this._browser.items=r.children??[];else{this._browser.source==="sonos"?this._browser.rootTitle="Sonos":this._browser.source==="music_assistant"?this._browser.rootTitle="Music Assistant":this._browser.rootTitle=r.title||"Quellen";let i=this._browser.source==="music_assistant"||this._browser.source==="direct"&&this._selected?.platform==="music_assistant";this._browser.items=i?le(r.children??[],this._config?.browse_folders===!0):r.children??[]}}catch(r){this._browser.error=r instanceof Error?r.message:String(r),this._browser.items=[]}this._browser.loading=!1,this._refresh(!0)}}async _browseGoTo(e){if(e<-1||e>=this._browser.path.length)return;let r=e>=0?this._browser.path[e]:void 0;this._browser.path=e>=0?this._browser.path.slice(0,e+1):[],this._scrollPositions.delete("browse-list"),await this._browseFetch(r)}async _browseExpand(e){let r={id:e.media_content_id,type:e.media_content_type,title:e.title};this._browser.path.push(r),this._scrollPositions.delete("browse-list"),await this._browseFetch(r)}async _browsePlay(e){await this._call("media_player","play_media",{media_content_id:e.media_content_id,media_content_type:e.media_content_type}),this._browser=x(),this._refresh(!0)}_onSliderInput(e){let r=e.target,i=r.dataset?.action;if(!(i!=="seek"&&i!=="volume"&&i!=="extra-number"))if(this._interacting=!0,i==="seek"){let o=this._root.getElementById("smc-pos");o&&(o.textContent=w(Number(r.value)))}else if(i==="volume"){let o=this._root.getElementById("smc-vol-label");o&&(o.textContent=`${r.value}%`)}else{let a=r.closest(".extra-row")?.querySelector(".extra-value");a&&(a.textContent=`${r.value}${r.dataset.unit??""}`)}}async _onChange(e){let r=e.target,i=r.dataset?.action;if(i==="group-leader"){this._group.leader=r.value,this._refresh(!0);return}if(i==="player-select"){this._selectedEntity=r.value,this._browser=x(),this._group.open=!1,this._extrasOpen=!1,this._refresh(!0);return}if(i==="extra-select"){await this._call("select","select_option",{option:r.value},r.dataset.entity);return}i!=="seek"&&i!=="volume"&&i!=="extra-number"||(this._interacting=!1,i==="seek"?await this._call("media_player","media_seek",{seek_position:Number(r.value)}):i==="volume"?await this._call("media_player","volume_set",{volume_level:Number(r.value)/100}):await this._call("number","set_value",{value:Number(r.value)},r.dataset.entity))}};customElements.get(F)||customElements.define(F,j);window.customCards=window.customCards||[];window.customCards.push({type:F,name:"Sonos Mass Card",description:"Lightweight card for Sonos and Music Assistant with source browser, grouping and context-aware speaker options.",preview:!0,documentationURL:"https://github.com/ptc/sonos-mass-card"});console.info(`%c SONOS-MASS-CARD %c v${Ie} `,"color: white; background: #039be5; font-weight: bold;","color: #039be5; background: white; font-weight: bold;");})();
