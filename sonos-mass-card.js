"use strict";(()=>{var O=(e,r)=>()=>(e&&(r=e(e=0)),r);function P(e){let r=e.split(",").map(t=>t.trim()).filter(t=>t.length>0);return r.length>0?r:void 0}function ae(e){let r={type:"custom:sonos-mass-card"},t=e.title.trim();if(t&&(r.title=t),e.platformMode==="all")r.platforms=[];else if(e.platformMode==="custom"){let o=P(e.platformsText);o&&(r.platforms=o)}e.hideUnavailable||(r.hide_unavailable=!1);let s=P(e.entitiesText);s&&(r.entities=s);let i=P(e.excludeText);return i&&(r.exclude=i),r}function le(e){let r="default";return e.platforms&&(r=e.platforms.length===0?"all":"custom"),{title:e.title??"",platformMode:r,platformsText:(e.platforms??[]).join(", "),hideUnavailable:e.hide_unavailable!==!1,entitiesText:(e.entities??[]).join(", "),excludeText:(e.exclude??[]).join(", ")}}var ce=O(()=>{"use strict"});var Me={};var de,$e,R,pe=O(()=>{"use strict";ce();de="sonos-mass-card-editor",$e=`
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
`,R=class extends HTMLElement{constructor(){super(),this._root=this.attachShadow({mode:"open"})}setConfig(r){this._config=r,this._render()}get _fields(){return le(this._config??{type:"custom:sonos-mass-card"})}_render(){let r=this._fields;this._root.innerHTML=`
      <style>${$e}</style>
      <div class="row">
        <label for="title">Titel</label>
        <input id="title" type="text" data-field="title" value="${this._escape(r.title)}" placeholder="Musik" />
      </div>
      <div class="row">
        <label>Plattformen</label>
        <label class="radio-row"><input type="radio" name="platformMode" value="default" ${r.platformMode==="default"?"checked":""}/> Nur Sonos &amp; Music Assistant (Standard)</label>
        <label class="radio-row"><input type="radio" name="platformMode" value="all" ${r.platformMode==="all"?"checked":""}/> Alle Medienplayer</label>
        <label class="radio-row"><input type="radio" name="platformMode" value="custom" ${r.platformMode==="custom"?"checked":""}/> Eigene Liste:</label>
        <input type="text" data-field="platformsText" value="${this._escape(r.platformsText)}" placeholder="sonos, music_assistant, ..." />
        <span class="hint">Plattform = Integrationsname aus der Entity-Registry, z. B. sonos oder music_assistant.</span>
      </div>
      <div class="row">
        <label class="check-row"><input type="checkbox" data-field="hideUnavailable" ${r.hideUnavailable?"checked":""}/> Nicht verf\xFCgbare Player ausblenden</label>
      </div>
      <div class="row">
        <label for="entities">Entities (optional, kommagetrennt)</label>
        <input id="entities" type="text" data-field="entitiesText" value="${this._escape(r.entitiesText)}" placeholder="media_player.beam, media_player.roam" />
        <span class="hint">Leer = automatische Erkennung aller Media-Player.</span>
      </div>
      <div class="row">
        <label for="exclude">Ausschlie\xDFen (optional, kommagetrennt)</label>
        <input id="exclude" type="text" data-field="excludeText" value="${this._escape(r.excludeText)}" placeholder="media_player.tv" />
      </div>
    `,this._root.querySelectorAll("[data-field]").forEach(t=>{t.addEventListener("input",()=>this._changed()),t.addEventListener("change",()=>this._changed())}),this._root.querySelectorAll('input[name="platformMode"]').forEach(t=>{t.addEventListener("change",()=>this._changed())})}_changed(){let r=o=>this._root.querySelector(`[data-field="${o}"]`)?.value??"",t=o=>this._root.querySelector(`[data-field="${o}"]`)?.checked??!1,s=this._root.querySelector('input[name="platformMode"]:checked')?.value??"default",i=ae({title:r("title"),platformMode:s,platformsText:r("platformsText"),hideUnavailable:t("hideUnavailable"),entitiesText:r("entitiesText"),excludeText:r("excludeText")});this._config=i,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:i},bubbles:!0,composed:!0}))}_escape(r){return r.replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]??t)}};customElements.get(de)||customElements.define(de,R)});var he=["sonos","music_assistant"];var w=null;async function j(e,r=!1){if(!r&&w&&Date.now()-w.fetchedAt<6e4)return w.registry;try{let[t,s]=await Promise.all([e.callWS({type:"config/entity_registry/list"}),e.callWS({type:"config/device_registry/list"})]),i={entities:new Map(t.map(o=>[o.entity_id,o])),devices:new Map(s.map(o=>[o.id,o]))};return w={registry:i,fetchedAt:Date.now()},i}catch(t){console.warn("sonos-mass-card: registry load failed, using empty registry",t);let s={entities:new Map,devices:new Map};return w={registry:s,fetchedAt:Date.now()},s}}function me(e,r){return e.entities.get(r)?.platform??"unknown"}function ge(e,r){let t=e.entities.get(r)?.device_id;return t?e.devices.get(t):void 0}function U(e,r){let t=e.entities.get(r)?.device_id;return t?[...e.entities.values()].filter(s=>s.device_id===t&&!s.disabled_by):[]}function fe(e,r){return e.states[r]?.attributes?.friendly_name??r}function be(e){let r=e?.attributes?.group_members;return Array.isArray(r)?r:[]}function N(e,r,t){let s=t.entities.size>0,i=r.platforms??he,o=new Set(r.exclude??[]),a=r.entities,n;a&&a.length>0?n=a.filter(d=>e.states[d]&&d.startsWith("media_player.")):n=Object.keys(e.states).filter(d=>d.startsWith("media_player."));let u=[];for(let d of n){if(o.has(d))continue;let m=e.states[d];if(!m||r.hide_unavailable!==!1&&m.state==="unavailable")continue;let b=me(t,d);if(s&&i.length>0&&!i.includes(b))continue;let y=ge(t,d);u.push({entity_id:d,name:fe(e,d),state:m.state,platform:b,deviceId:y?.id,deviceName:y?.name_by_user??y?.name??void 0,model:y?.model??void 0,groupMembers:be(m)})}return u}function $(e,r,t){return!!e.services?.[r]?.[t]}function M(e){switch(e){case"playing":return"var(--smc-playing, #03a9f4)";case"paused":return"var(--smc-paused, #ffb300)";case"idle":return"var(--smc-idle, #9e9e9e)";case"off":return"var(--smc-off, #616161)";case"unavailable":return"var(--smc-unavailable, #e53935)";default:return"var(--smc-idle, #9e9e9e)"}}function B(e){switch(e){case"sonos":return"Sonos";case"music_assistant":return"MA";case"unknown":return"";default:return e}}var G=`
  :host { display: block; }
  * { box-sizing: border-box; }
  ha-card {
    padding: 14px 16px 16px;
    overflow: hidden;
    background: var(--ha-card-background, var(--card-background-color));
  }
  .header {
    display: flex; align-items: center; justify-content: space-between;
    gap: 8px; margin-bottom: 10px;
  }
  .header .title {
    font-size: 16px; font-weight: 600;
    color: var(--primary-text-color);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .header .actions { display: flex; gap: 4px; }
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
  .players {
    display: flex; gap: 8px; overflow-x: auto; padding: 2px 0 10px;
    scrollbar-width: thin;
  }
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
  .np-main { display: flex; gap: 14px; align-items: center; margin: 2px 0 12px; }
  .artwork {
    width: 84px; height: 84px; flex: none;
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
    display: flex; align-items: center; gap: 10px; margin: 6px 0;
  }
  .seek-row input[type="range"], .volume-row input[type="range"] {
    flex: 1; accent-color: var(--primary-color); height: 4px; cursor: pointer;
  }
  .time { font-size: 12px; color: var(--secondary-text-color); min-width: 34px; text-align: center; font-variant-numeric: tabular-nums; }

  .controls {
    display: flex; align-items: center; justify-content: space-between;
    max-width: 340px; margin: 10px auto 6px;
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
`;var g={PAUSE:1,SEEK:2,VOLUME_SET:4,VOLUME_MUTE:8,PREVIOUS_TRACK:16,NEXT_TRACK:32,TURN_ON:128,TURN_OFF:256,PLAY_MEDIA:512,VOLUME_STEP:1024,SELECT_SOURCE:2048,STOP:4096,PLAY:16384,SHUFFLE_SET:32768,SELECT_SOUND_MODE:65536,BROWSE_MEDIA:131072,REPEAT_SET:262144,GROUPING:524288};function f(e,r){return e?((e.attributes?.supported_features??0)&r)!==0:!1}function E(e,r=Date.now()){if(!e)return 0;let t=e.attributes?.media_position;if(typeof t!="number")return 0;if(e.state!=="playing")return t;let s=Date.parse(e.attributes?.media_position_updated_at??"");return Number.isNaN(s)?t:t+Math.max(0,(r-s)/1e3)}function V(e){let r=e?.attributes?.media_duration;return typeof r=="number"?r:0}function _(e){(!Number.isFinite(e)||e<0)&&(e=0);let r=Math.floor(e%60),t=Math.floor(e/60%60),s=Math.floor(e/3600),i=s>0?String(t).padStart(2,"0"):String(t);return s>0?`${s}:${i}:${String(r).padStart(2,"0")}`:`${i}:${String(r).padStart(2,"0")}`}function F(e){switch(e){case"off":return"all";case"all":return"one";default:return"off"}}function D(e){let r=e?.attributes?.entity_picture;return typeof r=="string"&&r.length>0?r:void 0}var p=(e,r="0 0 24 24")=>`<svg viewBox="${r}" preserveAspectRatio="xMidYMid meet"><path d="${e}"/></svg>`,l={play:p("M8 5v14l11-7z"),pause:p("M6 19h4V5H6v14zm8-14v14h4V5h-4z"),stop:p("M6 6h12v12H6z"),next:p("M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"),previous:p("M6 6h2v12H6zm3.5 6l8.5 6V6z"),volume:p("M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"),mute:p("M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"),shuffle:p("M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"),repeat:p("M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"),repeatOne:p("M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"),group:p("M12 12.75c1.63 0 3.07.39 4.24.9l1.08.52c.9.43 1.68 1.08 1.68 2.33V18H5v-1.5c0-1.25.78-1.9 1.68-2.33l1.08-.52c1.17-.51 2.61-.9 4.24-.9zM12 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm7 1.5c1.11 0 2.35.31 3.24.74.7.34 1.26.83 1.26 1.76V16h-3v-1.5c0-.83-.33-1.58-.87-2.15-.39-.4-.9-.72-1.63-.85zM19 8c1.11 0 2-.89 2-2s-.89-2-2-2-2 .89-2 2 .89 2 2 2zm-14 3.5c-.73.13-1.24.45-1.63.85C2.33 12.92 2 13.67 2 14.5V16h3v-1.5c0-.93.56-1.42 1.26-1.76.89-.43 2.13-.74 3.24-.74-.73-.13-1.24-.45-1.63-.85zM5 8c1.11 0 2-.89 2-2s-.89-2-2-2-2 .89-2 2 .89 2 2 2z"),speaker:p("M12 3L9.5 6H5v12h4.5L12 21V3zm-2 9c0 1.1.9 2 2 2s2-.9 2-2-.9-2-2-2-2 .9-2 2z"),music:p("M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"),chevronRight:p("M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"),chevronLeft:p("M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"),close:p("M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"),playlist:p("M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z"),tuner:p("M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H5V9h6v4zm8 0h-6V9h6v4z"),settings:p("M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"),power:p("M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42C17.99 7.86 19 9.81 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.19 1.01-4.14 2.58-5.42L6.17 5.17C4.23 6.82 3 9.26 3 12c0 4.97 4.03 9 9 9s9-4.03 9-9c0-2.74-1.23-5.18-3.17-6.83z"),folder:p("M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"),album:p("M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"),microphone:p("M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"),radio:p("M3.24 6.15C2.51 6.43 2 7.17 2 8v12c0 1.1.89 2 2 2h16c1.11 0 2-.9 2-2V8c0-.83-.51-1.57-1.24-1.85l-7.19-2.8c-.57-.22-1.18-.22-1.75 0l-7.58 2.8zM12 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm6 8h-3V9h3v3zm-8 0H7V9h3v3zm8 4h-3v-3h3v3zm-8 0H7v-3h3v3z"),moon:p("M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.82.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z")};function c(e){return e.replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r]??r)}function K(e,r,t=!1,s=!1){let i=f(r,g.TURN_ON)||f(r,g.TURN_OFF),o=r?.state==="off";return`
    <div class="header">
      <div class="title">${c(e)}</div>
      <div class="actions">
        ${s?`
          <button type="button" class="icon-btn" data-action="extras" title="Ger\xE4te-Extras (Nachtmodus, Surround, ...)">${l.tuner}</button>`:""}
        ${t?`
          <button type="button" class="icon-btn" data-action="group" title="Lautsprecher-Gruppen">${l.group}</button>`:""}
        ${f(r,g.BROWSE_MEDIA)?`
          <button type="button" class="icon-btn" data-action="browse" title="Quellen durchsuchen">${l.playlist}</button>`:""}
        ${i?`
          <button type="button" class="icon-btn" data-action="power" title="${o?"Einschalten":"Ausschalten"}">
            ${l.power}
          </button>`:""}
      </div>
    </div>`}function q(e,r){return e.length===0?`<div class="empty">Keine Media-Player gefunden.<br>
      <span class="muted">Pr\xFCfe die Filter in der Karten-Konfiguration.</span></div>`:`<div class="players" data-scroll="players">${e.map(s=>{let i=s.entity_id===r,o=B(s.platform),a=s.platform==="music_assistant"?"ma":s.platform==="sonos"?"":"other",n=s.groupMembers.length>1;return`
      <button type="button" class="player-chip ${i?"selected":""}" data-action="select-player"
              data-entity="${c(s.entity_id)}" title="${c(s.entity_id)}">
        <span class="dot" style="background: ${M(s.state)}"></span>
        <span>${c(s.name)}</span>
        ${n?`<span class="group-icon">${l.group}</span>`:""}
        ${o?`<span class="badge ${a}">${c(o)}</span>`:""}
      </button>`}).join("")}</div>`}function x(e,r,t,s={}){return`<button type="button" class="${["icon-btn",s.big?"play-btn":"",s.active?"active":""].join(" ").trim()}" data-action="${e}" ${t?"":"disabled"}
            title="${c(s.title??e)}">${r}</button>`}function J(e){if(!e)return"";let r=e.attributes??{},t=e.state,s=r.media_title??(t==="off"?"Ausgeschaltet":t==="idle"?"Bereit":""),i=r.media_artist??"",o=r.media_album_name??"",a=r.app_name??r.source??"",n=D(e),u=V(e),d=Math.min(E(e),u||1/0),m=f(e,g.SEEK)&&u>0,b=t==="playing",y=b?f(e,g.PAUSE):f(e,g.PLAY),h=typeof r.volume_level=="number"?r.volume_level:0,I=r.is_volume_muted===!0||h===0,L=f(e,g.VOLUME_SET),A=f(e,g.VOLUME_MUTE),ue=r.shuffle===!0,k=typeof r.repeat=="string"?r.repeat:"off";return`
    <div class="np">
      <div class="np-main">
        ${n?`<img class="artwork" src="${c(n)}" alt="Album Art" />`:`<div class="artwork artwork-placeholder">${l.music}</div>`}
        <div class="np-meta">
          <div class="np-title" title="${c(s)}">${c(s)}</div>
          ${i?`<div class="np-artist">${c(i)}</div>`:""}
          ${o?`<div class="np-album muted">${c(o)}</div>`:""}
          ${a?`<div class="np-source muted">${c(a)}</div>`:""}
        </div>
      </div>

      ${m?`
      <div class="seek-row">
        <span class="time" id="smc-pos">${_(d)}</span>
        <input type="range" id="smc-seek" data-action="seek" min="0" max="${Math.round(u)}"
               value="${Math.round(d)}" step="1" aria-label="Position" />
        <span class="time">${_(u)}</span>
      </div>`:""}

      <div class="controls">
        ${x("shuffle",l.shuffle,f(e,g.SHUFFLE_SET),{active:ue,title:"Zufall"})}
        ${x("previous",l.previous,f(e,g.PREVIOUS_TRACK),{title:"Zur\xFCck"})}
        ${x("play-pause",b?l.pause:l.play,y,{big:!0,title:b?"Pause":"Play"})}
        ${x("next",l.next,f(e,g.NEXT_TRACK),{title:"Weiter"})}
        ${x("repeat",k==="one"?l.repeatOne:l.repeat,f(e,g.REPEAT_SET),{active:k!=="off",title:"Wiederholen: "+k})}
      </div>

      ${L||A?`
      <div class="volume-row">
        ${A?x("mute",I?l.mute:l.volume,!0,{title:I?"Stummschaltung aufheben":"Stummschalten"}):""}
        ${L?`
          <input type="range" id="smc-vol" data-action="volume" min="0" max="100" step="1"
                 value="${Math.round(h*100)}" aria-label="Lautst\xE4rke" />
          <span class="time" id="smc-vol-label">${Math.round(h*100)}%</span>`:""}
      </div>`:""}
    </div>`}var ye={album:l.album,track:l.music,song:l.music,music:l.music,artist:l.microphone,playlist:l.playlist,directory:l.folder,genre:l.tuner,radio:l.radio,radio_station:l.radio,app:l.speaker,source:l.tuner};function ve(e){return ye[e.media_class??""]??l.music}function W(e){let r=[`<span class="crumb" data-action="browse-crumb" data-depth="-1">${c(e.rootTitle)}</span>`,...e.path.map((s,i)=>`<span class="crumb-sep">\u203A</span><span class="crumb" data-action="browse-crumb" data-depth="${i}">${c(s.title)}</span>`)].join(""),t;return e.loading?t='<div class="browse-loading"><span class="spinner"></span> Lade \u2026</div>':e.error?t=`<div class="browse-loading">Fehler: ${c(e.error)}</div>`:e.items.length===0?t='<div class="browse-loading muted">Keine Inhalte auf dieser Ebene.</div>':t=e.items.map((s,i)=>`
      <div class="browse-item" data-action="browse-open" data-idx="${i}">
        ${s.thumbnail?`<img class="browse-thumb" src="${c(s.thumbnail)}" alt="" loading="lazy" />`:`<div class="browse-thumb">${ve(s)}</div>`}
        <div class="browse-item-text">
          <div class="browse-item-title">${c(s.title)}</div>
          ${s.media_class?`<div class="browse-item-sub">${c(s.media_class)}</div>`:""}
        </div>
        ${s.can_play?`
          <button type="button" class="icon-btn" data-action="browse-play" data-idx="${i}" title="Abspielen">${l.play}</button>`:s.can_expand?`<span class="icon-btn">${l.chevronRight}</span>`:""}
      </div>`).join(""),`
    <div class="browser">
      <div class="browser-header">
        <button type="button" class="icon-btn" data-action="browse-back" ${e.path.length===0?"disabled":""} title="Zur\xFCck">
          ${l.chevronLeft}
        </button>
        <div class="browser-title">Quellen</div>
        <button type="button" class="icon-btn" data-action="browse-close" title="Schlie\xDFen">${l.close}</button>
      </div>
      <div class="crumbs" data-scroll="crumbs">${r}</div>
      <div class="browse-list" data-scroll="browse-list">${t}</div>
    </div>`}function Y(e){let r=o=>`<span class="dot" style="background: ${M(o)}"></span>`,t=e.currentGroup.length>0?`
    <div class="group-section">
      <div class="group-section-title">Aktuelle Gruppe</div>
      ${e.currentGroup.map(o=>`
        <div class="group-row">
          ${r(o.state)}
          <span class="group-name">${c(o.name)}</span>
          ${e.canUnjoin&&!e.busy?`
            <button type="button" class="icon-btn" data-action="group-unjoin" data-entity="${c(o.entityId)}"
                    title="Aus Gruppe l\xF6sen">${l.close}</button>`:""}
        </div>`).join("")}
    </div>`:"",s=e.canJoin&&e.candidates.length>0?`
    <div class="group-section">
      <div class="group-section-title">Player hinzuf\xFCgen</div>
      <div class="group-leader-row">
        <span>Leader:</span>
        ${e.leaders.length>1?`
          <select data-action="group-leader">
            ${e.leaders.map(o=>`
              <option value="${c(o.entityId)}" ${o.entityId===e.leader?"selected":""}>
                ${c(o.name)}
              </option>`).join("")}
          </select>`:`<b>${c(e.leaders[0]?.name??"")}</b>`}
      </div>
      ${e.candidates.map(o=>`
        <div class="group-row" data-action="group-toggle" data-entity="${c(o.entityId)}">
          <input type="checkbox" class="group-check" ${o.checked?"checked":""} tabindex="-1" />
          ${r(o.state)}
          <span class="group-name">${c(o.name)}</span>
        </div>`).join("")}
    </div>`:"",i=e.candidates.filter(o=>o.checked).length;return`
    <div class="browser">
      <div class="browser-header">
        <div class="browser-title">Lautsprecher-Gruppen</div>
        ${e.busy?'<span class="spinner"></span>':""}
        <button type="button" class="icon-btn" data-action="group-close" title="Schlie\xDFen">${l.close}</button>
      </div>
      ${e.error?`<div class="group-error">${c(e.error)}</div>`:""}
      <div class="group-body" data-scroll="group-body">
        ${t}
        ${s}
        ${e.currentGroup.length===0&&e.candidates.length===0?'<div class="browse-loading muted">Keine anderen Player gefunden.</div>':""}
      </div>
      <div class="group-actions">
        ${e.canJoin&&e.candidates.length>0?`
          <button type="button" class="btn" data-action="group-join" ${i===0||e.busy?"disabled":""}>
            ${i>0?`Hinzuf\xFCgen (${i})`:"Hinzuf\xFCgen"}
          </button>`:""}
        ${e.canUnjoin&&e.currentGroup.length>0?`
          <button type="button" class="btn secondary" data-action="group-unjoin-all" ${e.busy?"disabled":""}>
            Gruppe aufl\xF6sen
          </button>`:""}
      </div>
    </div>`}function Q(e){let r=e.map(t=>{let s=`<span class="extra-icon">${t.icon}</span>`,i=`<span class="extra-label" title="${c(t.label)}">${c(t.label)}</span>`;return t.domain==="switch"?`
        <div class="extra-row">
          ${s}${i}
          <button type="button" class="toggle ${t.on?"on":""}" data-action="extra-switch"
                  data-entity="${c(t.entityId)}" role="switch" aria-checked="${t.on??!1}"
                  title="${c(t.label)}">
            <span class="knob"></span>
          </button>
        </div>`:t.domain==="number"?`
        <div class="extra-row">
          ${s}${i}
          <input type="range" class="extra-slider" data-action="extra-number"
                 data-entity="${c(t.entityId)}" data-unit="${c(t.unit??"")}"
                 min="${t.min}" max="${t.max}" step="${t.step}" value="${t.value}" />
          <span class="extra-value">${t.value}${c(t.unit??"")}</span>
        </div>`:`
      <div class="extra-row">
        ${s}${i}
        <select class="extra-select" data-action="extra-select" data-entity="${c(t.entityId)}">
          ${(t.options??[]).map(o=>`
            <option value="${c(o)}" ${o===t.current?"selected":""}>${c(o)}</option>`).join("")}
        </select>
      </div>`}).join("");return`
    <div class="browser">
      <div class="browser-header">
        <div class="browser-title">Ger\xE4te-Extras</div>
        <button type="button" class="icon-btn" data-action="extras-close" title="Schlie\xDFen">${l.close}</button>
      </div>
      <div class="group-body" data-scroll="extras-body">
        ${r||'<div class="browse-loading muted">Keine Extras f\xFCr dieses Ger\xE4t verf\xFCgbar.</div>'}
      </div>
    </div>`}var _e={night_sound:"Nachtmodus",speech_enhancement:"Sprachverbesserung",surround_enabled:"Surround",subwoofer_enabled:"Subwoofer",loudness:"Loudness",crossfade:"Crossfade",tv_autoplay:"TV-Autoplay",ungroup_on_autoplay:"Ungruppieren bei Autoplay",surround_music_full_volume:"Surround: volle Lautst\xE4rke",bass:"Bass",treble:"H\xF6hen",balance:"Balance",audio_delay:"Audio-Verz\xF6gerung",sub_gain:"Subwoofer-Pegel",surround_level:"Surround-Pegel",music_surround_level:"Musik-Surround-Pegel"},xe={night_sound:l.moon,speech_enhancement:l.microphone,surround_enabled:l.speaker,subwoofer_enabled:l.speaker,loudness:l.volume,crossfade:l.shuffle,tv_autoplay:l.power,ungroup_on_autoplay:l.group},X={switch:0,select:1,number:2};function we(e){if(!e)return"";let r=e.replace(/_/g," ");return r.charAt(0).toUpperCase()+r.slice(1)}function Ee(e,r,t){let s=e.entities.get(t),i=s?.translation_key??"";return _e[i]||s?.original_name||s?.name||(i?we(i):"")||r.states[t]?.attributes?.friendly_name||t}function ke(e,r){return xe[r]??(e==="number"?l.tuner:e==="select"?l.playlist:l.settings)}function Z(e,r,t){let s=[];for(let i of U(r,t)){let o=i.entity_id;if(o===t)continue;let a=o.split(".")[0];if(a!=="switch"&&a!=="number"&&a!=="select")continue;let n=e.states[o];if(!n||n.state==="unavailable")continue;let u=i.translation_key??"",d={entityId:o,domain:a,label:Ee(r,e,o),icon:ke(a,u)};if(a==="switch")s.push({...d,on:n.state==="on"});else if(a==="number"){let m=Number(n.state);s.push({...d,value:Number.isFinite(m)?m:0,min:typeof n.attributes.min=="number"?n.attributes.min:0,max:typeof n.attributes.max=="number"?n.attributes.max:100,step:typeof n.attributes.step=="number"?n.attributes.step:1,unit:typeof n.attributes.unit_of_measurement=="string"?n.attributes.unit_of_measurement:void 0})}else{let m=Array.isArray(n.attributes.options)?n.attributes.options:[];if(m.length===0)continue;s.push({...d,options:m,current:n.state})}}return s.sort((i,o)=>X[i.domain]-X[o.domain]||i.label.localeCompare(o.label))}function v(){return{open:!1,loading:!1,rootTitle:"Quellen",path:[],items:[]}}async function ee(e,r,t){let s={type:"media_player/browse_media",entity_id:r};return t&&(s.media_content_id=t.id,s.media_content_type=t.type),e.callWS(s)}function te(e){let r=new Map,t=new Set,s=a=>{let n=a;for(;r.has(n);)n=r.get(n);let u=a;for(;r.has(u);){let d=r.get(u);r.set(u,n),u=d}return n};for(let[a,n]of e){t.add(a);for(let u of n){if(u===a)continue;t.add(u);let d=s(a),m=s(u);d!==m&&r.set(d,m)}}let i=new Map;for(let a of t){let n=s(a),u=i.get(n)??[];u.push(a),i.set(n,u)}let o=new Map;for(let a of i.values())a.length>1&&(a.sort(),o.set(a[0],a));return o}function re(e,r){for(let t of e.values())if(t.includes(r))return t}function se(e){let r=new Map;for(let[t,s]of Object.entries(e)){if(!t.startsWith("media_player."))continue;let i=s.attributes?.group_members;Array.isArray(i)&&i.length>0&&r.set(t,i.filter(o=>typeof o=="string"))}return r}function S(e,r){return $(e,"media_player","join")&&f(r,g.GROUPING)}function T(e,r){return $(e,"media_player","unjoin")&&f(r,g.GROUPING)}async function ie(e,r,t){await e.callService("media_player","join",{group_members:t},{entity_id:r})}async function z(e,r){await e.callService("media_player","unjoin",{},{entity_id:r})}function oe(e){if(!e)return null;let r=e.attributes??{};return{state:e.state,supportedFeatures:r.supported_features??0,mediaTitle:r.media_title,mediaArtist:r.media_artist,mediaAlbum:r.media_album_name,source:r.app_name??r.source,picture:r.entity_picture,volume:r.volume_level,muted:r.is_volume_muted,shuffle:r.shuffle,repeat:r.repeat,duration:r.media_duration,groupMembers:Array.isArray(r.group_members)?r.group_members.join(","):void 0,position:e.state==="playing"?void 0:r.media_position}}function ne(e){return JSON.stringify(e)}var C="sonos-mass-card",Se="1.0.2",H=class extends HTMLElement{constructor(){super();this._players=[];this._loading=!1;this._interacting=!1;this._scrollPositions=new Map;this._browser=v();this._groups=new Map;this._group={open:!1,busy:!1,error:void 0,checked:new Set,leader:void 0};this._extrasOpen=!1;this._lastKey="";this._renderScheduled=!1;this._currentExtras=[];this._root=this.attachShadow({mode:"open"}),this._root.addEventListener("click",t=>void this._onClick(t)),this._root.addEventListener("input",t=>this._onSliderInput(t)),this._root.addEventListener("change",t=>void this._onChange(t))}connectedCallback(){this._tickTimer=window.setInterval(()=>this._tick(),1e3)}disconnectedCallback(){this._tickTimer!==void 0&&window.clearInterval(this._tickTimer)}set hass(t){this._hass=t,this._interacting||this._update()}setConfig(t){if(!t)throw new Error("Invalid configuration");this._config=t,this._selectedEntity=void 0,this._lastKey="",this._update()}getCardSize(){return 5}static async getConfigElement(){return await Promise.resolve().then(()=>(pe(),Me)),document.createElement("sonos-mass-card-editor")}static getStubConfig(){return{type:"custom:sonos-mass-card",title:"Musik"}}get _selected(){return this._players.find(t=>t.entity_id===this._selectedEntity)}get _selectedState(){return this._selectedEntity?this._hass?.states[this._selectedEntity]:void 0}async _update(){if(!(!this._hass||!this._config||this._loading)){this._loading=!0;try{this._registry=await j(this._hass),this._players=N(this._hass,this._config,this._registry),this._groups=te(se(this._hass.states)),(!this._selectedEntity||!this._players.some(t=>t.entity_id===this._selectedEntity))&&(this._selectedEntity=this._players[0]?.entity_id)}finally{this._loading=!1}this._refresh()}}_saveScroll(){this._root.querySelectorAll("[data-scroll]").forEach(t=>{this._scrollPositions.set(t.dataset.scroll??"",{left:t.scrollLeft,top:t.scrollTop})})}_restoreScroll(){this._root.querySelectorAll("[data-scroll]").forEach(t=>{let s=this._scrollPositions.get(t.dataset.scroll??"");s&&(t.scrollLeft=s.left,t.scrollTop=s.top)})}_refresh(t=!1){if(!this._hass||!this._config)return;let s=this._selectedState;this._currentExtras=this._selectedEntity&&this._registry?Z(this._hass,this._registry,this._selectedEntity):[];let i=this._group.open&&this._selectedEntity?this._groupModel():null,o=ne({title:this._config.title??"Musik",selected:this._selectedEntity,players:this._players.map(n=>[n.entity_id,n.name,n.state,n.platform,n.groupMembers.join(",")]),entity:oe(s),browser:this._browser.open?{loading:this._browser.loading,error:this._browser.error,rootTitle:this._browser.rootTitle,path:this._browser.path.map(n=>n.id),items:this._browser.items.map(n=>[n.media_content_id,n.title,n.thumbnail,n.can_play,n.can_expand,n.media_class])}:null,group:i?{busy:i.busy,error:i.error,currentGroup:i.currentGroup.map(n=>[n.entityId,n.name,n.state]),candidates:i.candidates.map(n=>[n.entityId,n.name,n.state,n.checked]),leaders:i.leaders.map(n=>[n.entityId,n.name]),leader:i.leader,canJoin:i.canJoin,canUnjoin:i.canUnjoin}:null,extrasOpen:this._extrasOpen,extras:this._extrasOpen?this._currentExtras.map(n=>[n.entityId,n.domain,n.label,n.on,n.value,n.current]):null});if(!t&&o===this._lastKey||(this._lastKey=o,this._renderScheduled))return;this._renderScheduled=!0,(typeof requestAnimationFrame=="function"?n=>requestAnimationFrame(n):n=>setTimeout(n,16))(()=>{this._renderScheduled=!1,this._renderNow()})}_renderNow(){if(!this._config||!this._hass)return;this._saveScroll();let t=this._config.title??"Musik",s=this._selectedState,i=s?.attributes?.entity_picture,o=this._players.length>1&&(S(this._hass,s)||T(this._hass,s)),a=this._currentExtras;this._root.innerHTML=`
      <style>${G}</style>
      <ha-card>
        ${i?`<div class="backdrop" style="background-image: url('${c(i)}')"></div>`:""}
        <div class="card-content">
          ${K(t,s,o,a.length>0)}
          ${q(this._players,this._selectedEntity)}
          ${J(s)}
        </div>
        ${this._browser.open?W(this._browser):""}
        ${this._group.open?Y(this._groupModel()):""}
        ${this._extrasOpen?Q(a):""}
      </ha-card>`,this._restoreScroll()}_groupModel(){let t=this._hass,s=this._selectedEntity,i=this._selectedState,o=h=>t.states[h]?.attributes?.friendly_name??h,a=h=>t.states[h]?.state??"unknown",n=re(this._groups,s)??[],u=new Set(n),d=n.map(h=>({entityId:h,name:o(h),state:a(h)})),m=this._players.filter(h=>h.entity_id!==s&&!u.has(h.entity_id)).map(h=>({entityId:h.entity_id,name:h.name,state:h.state,checked:this._group.checked.has(h.entity_id)})),b=n.length>1?d:[{entityId:s,name:o(s),state:a(s)}],y=this._group.leader&&b.some(h=>h.entityId===this._group.leader)?this._group.leader:s;return{busy:this._group.busy,error:this._group.error,currentGroup:d,candidates:m,leaders:b,leader:y,canJoin:S(t,i),canUnjoin:T(t,i)}}_tick(){let t=this._selectedState;if(!t||t.state!=="playing"||this._interacting)return;let s=E(t),i=this._root.getElementById("smc-pos");i&&(i.textContent=_(s));let o=this._root.getElementById("smc-seek");o&&this._root.activeElement!==o&&(o.value=String(Math.round(s)))}async _call(t,s,i={},o){let a=o??this._selectedEntity;if(!(!this._hass||!a))try{await this._hass.callService(t,s,i,{entity_id:a})}catch(n){console.error(`sonos-mass-card: ${t}.${s} failed`,n)}}async _onClick(t){let s=t.target.closest("[data-action]");if(!s||s.hasAttribute("disabled"))return;let i=s.dataset.action,o=this._selectedState;if(i==="select-player"){this._selectedEntity=s.dataset.entity,this._browser=v(),this._group.open=!1,this._extrasOpen=!1,this._refresh(!0);return}if(o)switch(i){case"play-pause":await this._call("media_player",o.state==="playing"?"media_pause":"media_play");break;case"next":await this._call("media_player","media_next_track");break;case"previous":await this._call("media_player","media_previous_track");break;case"stop":await this._call("media_player","media_stop");break;case"mute":await this._call("media_player","volume_mute",{is_volume_muted:o.attributes.is_volume_muted!==!0});break;case"shuffle":await this._call("media_player","shuffle_set",{shuffle:o.attributes.shuffle!==!0});break;case"repeat":await this._call("media_player","repeat_set",{repeat:F(o.attributes.repeat)});break;case"power":await this._call("media_player",o.state==="off"?"turn_on":"turn_off");break;case"browse":this._group.open=!1,this._extrasOpen=!1,this._browser={...v(),open:!0,loading:!0},this._refresh(!0),await this._browseFetch();break;case"browse-close":this._browser=v(),this._refresh(!0);break;case"browse-back":await this._browseGoTo(this._browser.path.length-2);break;case"browse-crumb":await this._browseGoTo(Number(s.dataset.depth));break;case"browse-open":{let a=this._browser.items[Number(s.dataset.idx)];if(!a)break;a.can_expand?await this._browseExpand(a):a.can_play&&await this._browsePlay(a);break}case"browse-play":{let a=this._browser.items[Number(s.dataset.idx)];a&&await this._browsePlay(a);break}case"group":this._browser=v(),this._extrasOpen=!1,this._group={open:!0,busy:!1,error:void 0,checked:new Set,leader:void 0},this._refresh(!0);break;case"group-close":this._group.open=!1,this._refresh(!0);break;case"group-toggle":{let a=s.dataset.entity;this._group.checked.has(a)?this._group.checked.delete(a):this._group.checked.add(a),this._refresh(!0);break}case"group-join":await this._groupJoin();break;case"group-unjoin":await this._groupUnjoin(s.dataset.entity);break;case"group-unjoin-all":await this._groupUnjoinAll();break;case"extras":this._browser=v(),this._group.open=!1,this._extrasOpen=!0,this._refresh(!0);break;case"extras-close":this._extrasOpen=!1,this._refresh(!0);break;case"extra-switch":{let a=s.dataset.entity,n=this._hass?.states[a]?.state==="on";await this._call("switch",n?"turn_off":"turn_on",{},a);break}}}async _groupJoin(){if(!this._hass)return;let t=this._groupModel(),s=[...this._group.checked];if(s.length!==0){this._group.busy=!0,this._group.error=void 0,this._refresh(!0);try{await ie(this._hass,t.leader,s),this._group.checked.clear()}catch(i){this._group.error=i instanceof Error?i.message:String(i)}this._group.busy=!1,this._refresh(!0)}}async _groupUnjoin(t){if(this._hass){this._group.busy=!0,this._group.error=void 0,this._refresh(!0);try{await z(this._hass,t),this._group.checked.delete(t)}catch(s){this._group.error=s instanceof Error?s.message:String(s)}this._group.busy=!1,this._refresh(!0)}}async _groupUnjoinAll(){if(!this._hass)return;let t=this._groupModel().currentGroup.map(o=>o.entityId);this._group.busy=!0,this._group.error=void 0,this._refresh(!0);let i=(await Promise.allSettled(t.map(o=>z(this._hass,o)))).find(o=>o.status==="rejected");i&&(this._group.error=i.status==="rejected"?String(i.reason):"Unjoin fehlgeschlagen"),this._group.busy=!1,this._refresh(!0)}async _browseFetch(t){if(!(!this._hass||!this._selectedEntity)){this._browser.loading=!0,this._browser.error=void 0,this._refresh(!0);try{let s=await ee(this._hass,this._selectedEntity,t);t||(this._browser.rootTitle=s.title||"Quellen"),this._browser.items=s.children??[]}catch(s){this._browser.error=s instanceof Error?s.message:String(s),this._browser.items=[]}this._browser.loading=!1,this._refresh(!0)}}async _browseGoTo(t){if(t<-1||t>=this._browser.path.length)return;let s=t>=0?this._browser.path[t]:void 0;this._browser.path=t>=0?this._browser.path.slice(0,t+1):[],this._scrollPositions.delete("browse-list"),await this._browseFetch(s)}async _browseExpand(t){let s={id:t.media_content_id,type:t.media_content_type,title:t.title};this._browser.path.push(s),this._scrollPositions.delete("browse-list"),await this._browseFetch(s)}async _browsePlay(t){await this._call("media_player","play_media",{media_content_id:t.media_content_id,media_content_type:t.media_content_type}),this._browser=v(),this._refresh(!0)}_onSliderInput(t){let s=t.target,i=s.dataset?.action;if(!(i!=="seek"&&i!=="volume"&&i!=="extra-number"))if(this._interacting=!0,i==="seek"){let o=this._root.getElementById("smc-pos");o&&(o.textContent=_(Number(s.value)))}else if(i==="volume"){let o=this._root.getElementById("smc-vol-label");o&&(o.textContent=`${s.value}%`)}else{let a=s.closest(".extra-row")?.querySelector(".extra-value");a&&(a.textContent=`${s.value}${s.dataset.unit??""}`)}}async _onChange(t){let s=t.target,i=s.dataset?.action;if(i==="group-leader"){this._group.leader=s.value,this._refresh(!0);return}if(i==="extra-select"){await this._call("select","select_option",{option:s.value},s.dataset.entity);return}i!=="seek"&&i!=="volume"&&i!=="extra-number"||(this._interacting=!1,i==="seek"?await this._call("media_player","media_seek",{seek_position:Number(s.value)}):i==="volume"?await this._call("media_player","volume_set",{volume_level:Number(s.value)/100}):await this._call("number","set_value",{value:Number(s.value)},s.dataset.entity))}};customElements.get(C)||customElements.define(C,H);window.customCards=window.customCards||[];window.customCards.push({type:C,name:"Sonos / Music Assistant Card",description:"Lightweight card for Sonos and Music Assistant with source browser, grouping and context-aware speaker options.",preview:!0,documentationURL:"https://github.com/ptc/hasoncon"});console.info(`%c SONOS-MASS-CARD %c v${Se} `,"color: white; background: #039be5; font-weight: bold;","color: #039be5; background: white; font-weight: bold;");})();
