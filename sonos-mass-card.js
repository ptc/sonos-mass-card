"use strict";(()=>{var j=(t,s)=>()=>(t&&(s=t(t=0)),s);function R(t){let s=t.split(",").map(e=>e.trim()).filter(e=>e.length>0);return s.length>0?s:void 0}function de(t){let s={type:"custom:sonos-mass-card"},e=t.title.trim();if(e&&(s.title=e),t.platformMode==="all")s.platforms=[];else if(t.platformMode==="custom"){let n=R(t.platformsText);n&&(s.platforms=n)}t.hideUnavailable||(s.hide_unavailable=!1);let r=R(t.entitiesText);r&&(s.entities=r);let i=R(t.excludeText);return i&&(s.exclude=i),s}function pe(t){let s="default";return t.platforms&&(s=t.platforms.length===0?"all":"custom"),{title:t.title??"",platformMode:s,platformsText:(t.platforms??[]).join(", "),hideUnavailable:t.hide_unavailable!==!1,entitiesText:(t.entities??[]).join(", "),excludeText:(t.exclude??[]).join(", ")}}var ue=j(()=>{"use strict"});var Te={};var he,$e,C,me=j(()=>{"use strict";ue();he="sonos-mass-card-editor",$e=`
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
`,C=class extends HTMLElement{constructor(){super(),this._root=this.attachShadow({mode:"open"})}setConfig(s){this._config=s,this._render()}get _fields(){return pe(this._config??{type:"custom:sonos-mass-card"})}_render(){let s=this._fields;this._root.innerHTML=`
      <style>${$e}</style>
      <div class="row">
        <label for="title">Titel</label>
        <input id="title" type="text" data-field="title" value="${this._escape(s.title)}" placeholder="Musik" />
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
        <label for="entities">Entities (optional, kommagetrennt)</label>
        <input id="entities" type="text" data-field="entitiesText" value="${this._escape(s.entitiesText)}" placeholder="media_player.beam, media_player.roam" />
        <span class="hint">Leer = automatische Erkennung aller Media-Player.</span>
      </div>
      <div class="row">
        <label for="exclude">Ausschlie\xDFen (optional, kommagetrennt)</label>
        <input id="exclude" type="text" data-field="excludeText" value="${this._escape(s.excludeText)}" placeholder="media_player.tv" />
      </div>
    `,this._root.querySelectorAll("[data-field]").forEach(e=>{e.addEventListener("input",()=>this._changed()),e.addEventListener("change",()=>this._changed())}),this._root.querySelectorAll('input[name="platformMode"]').forEach(e=>{e.addEventListener("change",()=>this._changed())})}_changed(){let s=n=>this._root.querySelector(`[data-field="${n}"]`)?.value??"",e=n=>this._root.querySelector(`[data-field="${n}"]`)?.checked??!1,r=this._root.querySelector('input[name="platformMode"]:checked')?.value??"default",i=de({title:s("title"),platformMode:r,platformsText:s("platformsText"),hideUnavailable:e("hideUnavailable"),entitiesText:s("entitiesText"),excludeText:s("excludeText")});this._config=i,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:i},bubbles:!0,composed:!0}))}_escape(s){return s.replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]??e)}};customElements.get(he)||customElements.define(he,C)});var fe=["sonos","music_assistant"];var E=null;async function N(t,s=!1){if(!s&&E&&Date.now()-E.fetchedAt<6e4)return E.registry;try{let[e,r]=await Promise.all([t.callWS({type:"config/entity_registry/list"}),t.callWS({type:"config/device_registry/list"})]),i={entities:new Map(e.map(n=>[n.entity_id,n])),devices:new Map(r.map(n=>[n.id,n]))};return E={registry:i,fetchedAt:Date.now()},i}catch(e){console.warn("sonos-mass-card: registry load failed, using empty registry",e);let r={entities:new Map,devices:new Map};return E={registry:r,fetchedAt:Date.now()},r}}function be(t,s){return t.entities.get(s)?.platform??"unknown"}function U(t,s){let e=t.entities.get(s)?.device_id;return e?t.devices.get(e):void 0}function B(t,s){let e=t.entities.get(s)?.device_id;return e?[...t.entities.values()].filter(r=>r.device_id===e&&!r.disabled_by):[]}function G(t,s){return t.states[s]?.attributes?.friendly_name??s}function $(t){let s=t.split(/\s+/).filter(Boolean),e=new Set,r=[];for(let i of s){let n=i.toLowerCase();e.has(n)||(e.add(n),r.push(i))}return r.join(" ")||t}function ye(t,s,e,r){let i=r.names?.[e];if(i)return i;let n=U(s,e),a=[];n?.name_by_user&&a.push(n.name_by_user),n?.name&&a.push(n.name),a.push(G(t,e));let o=a.map($).filter(d=>d.length>0),p=o[0]??e;for(let d of o)d.length<p.length&&(p=d);return p}function ve(t){let s=t?.attributes?.group_members;return Array.isArray(s)?s:[]}function F(t,s,e){let r=e.entities.size>0,i=s.platforms??fe,n=new Set(s.exclude??[]),a=s.entities,o;a&&a.length>0?o=a.filter(d=>t.states[d]&&d.startsWith("media_player.")):o=Object.keys(t.states).filter(d=>d.startsWith("media_player."));let p=[];for(let d of o){if(n.has(d))continue;let m=t.states[d];if(!m||s.hide_unavailable!==!1&&m.state==="unavailable")continue;let b=be(e,d);if(r&&i.length>0&&!i.includes(b))continue;let y=U(e,d);p.push({entity_id:d,name:ye(t,e,d,s),fullName:G(t,d),state:m.state,platform:b,deviceId:y?.id,deviceName:y?.name_by_user??y?.name??void 0,model:y?.model??void 0,groupMembers:ve(m)})}return p}function T(t,s,e){return!!t.services?.[s]?.[e]}function z(t){switch(t){case"playing":return"var(--smc-playing, #03a9f4)";case"paused":return"var(--smc-paused, #ffb300)";case"idle":return"var(--smc-idle, #9e9e9e)";case"off":return"var(--smc-off, #616161)";case"unavailable":return"var(--smc-unavailable, #e53935)";default:return"var(--smc-idle, #9e9e9e)"}}function V(t){switch(t){case"sonos":return"Sonos";case"music_assistant":return"MA";case"unknown":return"";default:return t}}var D=`
  :host { display: block; overflow-anchor: none; }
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
  .players {
    display: flex; gap: 8px; overflow-x: auto; padding: 2px 0 10px;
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
  .seek-row.seek-disabled { opacity: 0.35; }
  .seek-row.seek-disabled input { cursor: default; }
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
`;var g={PAUSE:1,SEEK:2,VOLUME_SET:4,VOLUME_MUTE:8,PREVIOUS_TRACK:16,NEXT_TRACK:32,TURN_ON:128,TURN_OFF:256,PLAY_MEDIA:512,VOLUME_STEP:1024,SELECT_SOURCE:2048,STOP:4096,PLAY:16384,SHUFFLE_SET:32768,SELECT_SOUND_MODE:65536,BROWSE_MEDIA:131072,REPEAT_SET:262144,GROUPING:524288};function f(t,s){return t?((t.attributes?.supported_features??0)&s)!==0:!1}function M(t,s=Date.now()){if(!t)return 0;let e=t.attributes?.media_position;if(typeof e!="number")return 0;if(t.state!=="playing")return e;let r=Date.parse(t.attributes?.media_position_updated_at??"");return Number.isNaN(r)?e:e+Math.max(0,(s-r)/1e3)}function K(t){let s=t?.attributes?.media_duration;return typeof s=="number"?s:0}function _(t){(!Number.isFinite(t)||t<0)&&(t=0);let s=Math.floor(t%60),e=Math.floor(t/60%60),r=Math.floor(t/3600),i=r>0?String(e).padStart(2,"0"):String(e);return r>0?`${r}:${i}:${String(s).padStart(2,"0")}`:`${i}:${String(s).padStart(2,"0")}`}function W(t){switch(t){case"off":return"all";case"all":return"one";default:return"off"}}function q(t){let s=t?.attributes?.entity_picture;return typeof s=="string"&&s.length>0?s:void 0}var u=(t,s="0 0 24 24")=>`<svg viewBox="${s}" preserveAspectRatio="xMidYMid meet"><path d="${t}"/></svg>`,l={play:u("M8 5v14l11-7z"),pause:u("M6 19h4V5H6v14zm8-14v14h4V5h-4z"),stop:u("M6 6h12v12H6z"),next:u("M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"),previous:u("M6 6h2v12H6zm3.5 6l8.5 6V6z"),volume:u("M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"),mute:u("M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"),shuffle:u("M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"),repeat:u("M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"),repeatOne:u("M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"),group:u("M12 12.75c1.63 0 3.07.39 4.24.9l1.08.52c.9.43 1.68 1.08 1.68 2.33V18H5v-1.5c0-1.25.78-1.9 1.68-2.33l1.08-.52c1.17-.51 2.61-.9 4.24-.9zM12 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm7 1.5c1.11 0 2.35.31 3.24.74.7.34 1.26.83 1.26 1.76V16h-3v-1.5c0-.83-.33-1.58-.87-2.15-.39-.4-.9-.72-1.63-.85zM19 8c1.11 0 2-.89 2-2s-.89-2-2-2-2 .89-2 2 .89 2 2 2zm-14 3.5c-.73.13-1.24.45-1.63.85C2.33 12.92 2 13.67 2 14.5V16h3v-1.5c0-.93.56-1.42 1.26-1.76.89-.43 2.13-.74 3.24-.74-.73-.13-1.24-.45-1.63-.85zM5 8c1.11 0 2-.89 2-2s-.89-2-2-2-2 .89-2 2 .89 2 2 2z"),speaker:u("M12 3L9.5 6H5v12h4.5L12 21V3zm-2 9c0 1.1.9 2 2 2s2-.9 2-2-.9-2-2-2-2 .9-2 2z"),music:u("M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"),chevronRight:u("M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"),chevronLeft:u("M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"),close:u("M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"),playlist:u("M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z"),tuner:u("M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H5V9h6v4zm8 0h-6V9h6v4z"),settings:u("M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"),power:u("M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42C17.99 7.86 19 9.81 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.19 1.01-4.14 2.58-5.42L6.17 5.17C4.23 6.82 3 9.26 3 12c0 4.97 4.03 9 9 9s9-4.03 9-9c0-2.74-1.23-5.18-3.17-6.83z"),folder:u("M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"),album:u("M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"),microphone:u("M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"),radio:u("M3.24 6.15C2.51 6.43 2 7.17 2 8v12c0 1.1.89 2 2 2h16c1.11 0 2-.9 2-2V8c0-.83-.51-1.57-1.24-1.85l-7.19-2.8c-.57-.22-1.18-.22-1.75 0l-7.58 2.8zM12 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm6 8h-3V9h3v3zm-8 0H7V9h3v3zm8 4h-3v-3h3v3zm-8 0H7v-3h3v3z"),moon:u("M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.82.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z")};function c(t){return t.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]??s)}function Y(t,s,e=!1,r=!1){let i=f(s,g.TURN_ON)||f(s,g.TURN_OFF),n=s?.state==="off";return`
    <div class="header">
      <div class="title">${c(t)}</div>
      <div class="actions">
        ${r?`
          <button type="button" class="icon-btn" data-action="extras" title="Ger\xE4te-Extras (Nachtmodus, Surround, ...)">${l.tuner}</button>`:""}
        ${e?`
          <button type="button" class="icon-btn" data-action="group" title="Lautsprecher-Gruppen">${l.group}</button>`:""}
        ${f(s,g.BROWSE_MEDIA)?`
          <button type="button" class="icon-btn" data-action="browse" title="Quellen durchsuchen">${l.playlist}</button>`:""}
        ${i?`
          <button type="button" class="icon-btn" data-action="power" title="${n?"Einschalten":"Ausschalten"}">
            ${l.power}
          </button>`:""}
      </div>
    </div>`}function J(t,s){if(t.length===0)return`<div class="empty">Keine Media-Player gefunden.<br>
      <span class="muted">Pr\xFCfe die Filter in der Karten-Konfiguration.</span></div>`;let e=t.map(r=>{let i=r.entity_id===s,n=V(r.platform),a=r.platform==="music_assistant"?"ma":r.platform==="sonos"?"":"other",o=r.groupMembers.length>1;return`
      <button type="button" class="player-chip ${i?"selected":""}" data-action="select-player"
              data-entity="${c(r.entity_id)}" title="${c(r.fullName)}&#10;${c(r.entity_id)}">
        <span class="dot" style="background: ${z(r.state)}"></span>
        <span>${c(r.name)}</span>
        ${o?`<span class="group-icon">${l.group}</span>`:""}
        ${n?`<span class="badge ${a}">${c(n)}</span>`:""}
      </button>`}).join("");return`<div class="players-wrap">
    <button type="button" class="players-nav" data-action="players-scroll" data-dir="-1" title="Weitere Player" hidden>${l.chevronLeft}</button>
    <div class="players" data-scroll="players">${e}</div>
    <button type="button" class="players-nav" data-action="players-scroll" data-dir="1" title="Weitere Player" hidden>${l.chevronRight}</button>
  </div>`}function x(t,s,e,r={}){return`<button type="button" class="${["icon-btn",r.big?"play-btn":"",r.active?"active":""].join(" ").trim()}" data-action="${t}" ${e?"":"disabled"}
            title="${c(r.title??t)}">${s}</button>`}function Q(t){if(!t)return"";let s=t.attributes??{},e=t.state,r=s.media_title??(e==="off"?"Ausgeschaltet":e==="idle"?"Bereit":""),i=s.media_artist??"",n=s.media_album_name??"",a=s.app_name??s.source??"",o=q(t),p=K(t),d=Math.min(M(t),p||1/0),m=f(t,g.SEEK)&&p>0,b=e==="playing",y=b?f(t,g.PAUSE):f(t,g.PLAY),h=typeof s.volume_level=="number"?s.volume_level:0,w=s.is_volume_muted===!0||h===0,k=f(t,g.VOLUME_SET),O=f(t,g.VOLUME_MUTE),ge=s.shuffle===!0,S=typeof s.repeat=="string"?s.repeat:"off";return`
    <div class="np">
      <div class="np-main">
        ${o?`<img class="artwork" src="${c(o)}" alt="Album Art" />`:`<div class="artwork artwork-placeholder">${l.music}</div>`}
        <div class="np-meta">
          <div class="np-title" title="${c(r)}">${c(r)}</div>
          ${i?`<div class="np-artist">${c(i)}</div>`:""}
          ${n?`<div class="np-album muted">${c(n)}</div>`:""}
          ${a?`<div class="np-source muted">${c(a)}</div>`:""}
        </div>
      </div>

      <div class="seek-row ${m?"":"seek-disabled"}">
        <span class="time" id="smc-pos">${_(d)}</span>
        <input type="range" id="smc-seek" data-action="seek" min="0" max="${Math.max(1,Math.round(p))}"
               value="${Math.round(d)}" step="1" aria-label="Position" ${m?"":"disabled"} />
        <span class="time">${_(p)}</span>
      </div>

      <div class="controls">
        ${x("shuffle",l.shuffle,f(t,g.SHUFFLE_SET),{active:ge,title:"Zufall"})}
        ${x("previous",l.previous,f(t,g.PREVIOUS_TRACK),{title:"Zur\xFCck"})}
        ${x("play-pause",b?l.pause:l.play,y,{big:!0,title:b?"Pause":"Play"})}
        ${x("next",l.next,f(t,g.NEXT_TRACK),{title:"Weiter"})}
        ${x("repeat",S==="one"?l.repeatOne:l.repeat,f(t,g.REPEAT_SET),{active:S!=="off",title:"Wiederholen: "+S})}
      </div>

      ${k||O?`
      <div class="volume-row">
        ${O?x("mute",w?l.mute:l.volume,!0,{title:w?"Stummschaltung aufheben":"Stummschalten"}):""}
        ${k?`
          <input type="range" id="smc-vol" data-action="volume" min="0" max="100" step="1"
                 value="${Math.round(h*100)}" aria-label="Lautst\xE4rke" />
          <span class="time" id="smc-vol-label">${Math.round(h*100)}%</span>`:""}
      </div>`:""}
    </div>`}var _e={album:l.album,track:l.music,song:l.music,music:l.music,artist:l.microphone,playlist:l.playlist,directory:l.folder,genre:l.tuner,radio:l.radio,radio_station:l.radio,app:l.speaker,source:l.tuner};function xe(t){return _e[t.media_class??""]??l.music}function X(t){let s=[`<span class="crumb" data-action="browse-crumb" data-depth="-1">${c(t.rootTitle)}</span>`,...t.path.map((r,i)=>`<span class="crumb-sep">\u203A</span><span class="crumb" data-action="browse-crumb" data-depth="${i}">${c(r.title)}</span>`)].join(""),e;return t.loading?e='<div class="browse-loading"><span class="spinner"></span> Lade \u2026</div>':t.error?e=`<div class="browse-loading">Fehler: ${c(t.error)}</div>`:t.items.length===0?e='<div class="browse-loading muted">Keine Inhalte auf dieser Ebene.</div>':e=t.items.map((r,i)=>`
      <div class="browse-item" data-action="browse-open" data-idx="${i}">
        ${r.thumbnail?`<img class="browse-thumb" src="${c(r.thumbnail)}" alt="" loading="lazy" />`:`<div class="browse-thumb">${xe(r)}</div>`}
        <div class="browse-item-text">
          <div class="browse-item-title">${c(r.title)}</div>
          ${r.media_class?`<div class="browse-item-sub">${c(r.media_class)}</div>`:""}
        </div>
        ${r.can_play?`
          <button type="button" class="icon-btn" data-action="browse-play" data-idx="${i}" title="Abspielen">${l.play}</button>`:r.can_expand?`<span class="icon-btn">${l.chevronRight}</span>`:""}
      </div>`).join(""),`
    <div class="browser">
      <div class="browser-header">
        <button type="button" class="icon-btn" data-action="browse-back" ${t.path.length===0?"disabled":""} title="Zur\xFCck">
          ${l.chevronLeft}
        </button>
        <div class="browser-title">Quellen</div>
        <button type="button" class="icon-btn" data-action="browse-close" title="Schlie\xDFen">${l.close}</button>
      </div>
      <div class="crumbs" data-scroll="crumbs">${s}</div>
      <div class="browse-list" data-scroll="browse-list">${e}</div>
    </div>`}function Z(t){let s=n=>`<span class="dot" style="background: ${z(n)}"></span>`,e=t.currentGroup.length>0?`
    <div class="group-section">
      <div class="group-section-title">Aktuelle Gruppe</div>
      ${t.currentGroup.map(n=>`
        <div class="group-row">
          ${s(n.state)}
          <span class="group-name">${c(n.name)}</span>
          ${t.canUnjoin&&!t.busy?`
            <button type="button" class="icon-btn" data-action="group-unjoin" data-entity="${c(n.entityId)}"
                    title="Aus Gruppe l\xF6sen">${l.close}</button>`:""}
        </div>`).join("")}
    </div>`:"",r=t.canJoin&&t.candidates.length>0?`
    <div class="group-section">
      <div class="group-section-title">Player hinzuf\xFCgen</div>
      <div class="group-leader-row">
        <span>Leader:</span>
        ${t.leaders.length>1?`
          <select data-action="group-leader">
            ${t.leaders.map(n=>`
              <option value="${c(n.entityId)}" ${n.entityId===t.leader?"selected":""}>
                ${c(n.name)}
              </option>`).join("")}
          </select>`:`<b>${c(t.leaders[0]?.name??"")}</b>`}
      </div>
      ${t.candidates.map(n=>`
        <div class="group-row" data-action="group-toggle" data-entity="${c(n.entityId)}">
          <input type="checkbox" class="group-check" ${n.checked?"checked":""} tabindex="-1" />
          ${s(n.state)}
          <span class="group-name">${c(n.name)}</span>
        </div>`).join("")}
    </div>`:"",i=t.candidates.filter(n=>n.checked).length;return`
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
    </div>`}function ee(t){let s=t.map(e=>{let r=`<span class="extra-icon">${e.icon}</span>`,i=`<span class="extra-label" title="${c(e.label)}">${c(e.label)}</span>`;return e.domain==="switch"?`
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
          ${(e.options??[]).map(n=>`
            <option value="${c(n)}" ${n===e.current?"selected":""}>${c(n)}</option>`).join("")}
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
    </div>`}var we={night_sound:"Nachtmodus",speech_enhancement:"Sprachverbesserung",surround_enabled:"Surround",subwoofer_enabled:"Subwoofer",loudness:"Loudness",crossfade:"Crossfade",tv_autoplay:"TV-Autoplay",ungroup_on_autoplay:"Ungruppieren bei Autoplay",surround_music_full_volume:"Surround: volle Lautst\xE4rke",bass:"Bass",treble:"H\xF6hen",balance:"Balance",audio_delay:"Audio-Verz\xF6gerung",sub_gain:"Subwoofer-Pegel",surround_level:"Surround-Pegel",music_surround_level:"Musik-Surround-Pegel"},Ee={night_sound:l.moon,speech_enhancement:l.microphone,surround_enabled:l.speaker,subwoofer_enabled:l.speaker,loudness:l.volume,crossfade:l.shuffle,tv_autoplay:l.power,ungroup_on_autoplay:l.group},te={switch:0,select:1,number:2};function ke(t){if(!t)return"";let s=t.replace(/_/g," ");return s.charAt(0).toUpperCase()+s.slice(1)}function Me(t,s,e){let r=t.entities.get(e),i=r?.translation_key??"";return we[i]||r?.original_name||r?.name||(i?ke(i):"")||s.states[e]?.attributes?.friendly_name||e}function Se(t,s){return Ee[s]??(t==="number"?l.tuner:t==="select"?l.playlist:l.settings)}function re(t,s,e){let r=[];for(let i of B(s,e)){let n=i.entity_id;if(n===e)continue;let a=n.split(".")[0];if(a!=="switch"&&a!=="number"&&a!=="select")continue;let o=t.states[n];if(!o||o.state==="unavailable")continue;let p=i.translation_key??"",d={entityId:n,domain:a,label:Me(s,t,n),icon:Se(a,p)};if(a==="switch")r.push({...d,on:o.state==="on"});else if(a==="number"){let m=Number(o.state);r.push({...d,value:Number.isFinite(m)?m:0,min:typeof o.attributes.min=="number"?o.attributes.min:0,max:typeof o.attributes.max=="number"?o.attributes.max:100,step:typeof o.attributes.step=="number"?o.attributes.step:1,unit:typeof o.attributes.unit_of_measurement=="string"?o.attributes.unit_of_measurement:void 0})}else{let m=Array.isArray(o.attributes.options)?o.attributes.options:[];if(m.length===0)continue;r.push({...d,options:m,current:o.state})}}return r.sort((i,n)=>te[i.domain]-te[n.domain]||i.label.localeCompare(n.label))}function v(){return{open:!1,loading:!1,rootTitle:"Quellen",path:[],items:[]}}async function se(t,s,e){let r={type:"media_player/browse_media",entity_id:s};return e&&(r.media_content_id=e.id,r.media_content_type=e.type),t.callWS(r)}function ie(t){let s=new Map,e=new Set,r=a=>{let o=a;for(;s.has(o);)o=s.get(o);let p=a;for(;s.has(p);){let d=s.get(p);s.set(p,o),p=d}return o};for(let[a,o]of t){e.add(a);for(let p of o){if(p===a)continue;e.add(p);let d=r(a),m=r(p);d!==m&&s.set(d,m)}}let i=new Map;for(let a of e){let o=r(a),p=i.get(o)??[];p.push(a),i.set(o,p)}let n=new Map;for(let a of i.values())a.length>1&&(a.sort(),n.set(a[0],a));return n}function ne(t,s){for(let e of t.values())if(e.includes(s))return e}function oe(t){let s=new Map;for(let[e,r]of Object.entries(t)){if(!e.startsWith("media_player."))continue;let i=r.attributes?.group_members;Array.isArray(i)&&i.length>0&&s.set(e,i.filter(n=>typeof n=="string"))}return s}function P(t,s){return T(t,"media_player","join")&&f(s,g.GROUPING)}function H(t,s){return T(t,"media_player","unjoin")&&f(s,g.GROUPING)}async function ae(t,s,e){await t.callService("media_player","join",{group_members:e},{entity_id:s})}async function L(t,s){await t.callService("media_player","unjoin",{},{entity_id:s})}function le(t){if(!t)return null;let s=t.attributes??{};return{state:t.state,supportedFeatures:s.supported_features??0,mediaTitle:s.media_title,mediaArtist:s.media_artist,mediaAlbum:s.media_album_name,source:s.app_name??s.source,picture:s.entity_picture,volume:s.volume_level,muted:s.is_volume_muted,shuffle:s.shuffle,repeat:s.repeat,duration:s.media_duration,groupMembers:Array.isArray(s.group_members)?s.group_members.join(","):void 0,position:t.state==="playing"?void 0:s.media_position}}function ce(t){return JSON.stringify(t)}var I="sonos-mass-card",ze="1.1.1",A=class extends HTMLElement{constructor(){super();this._players=[];this._loading=!1;this._interacting=!1;this._scrollPositions=new Map;this._browser=v();this._groups=new Map;this._group={open:!1,busy:!1,error:void 0,checked:new Set,leader:void 0};this._extrasOpen=!1;this._lastKey="";this._renderScheduled=!1;this._currentExtras=[];this._sectionHtml={};this._root=this.attachShadow({mode:"open"}),this._root.addEventListener("click",e=>void this._onClick(e)),this._root.addEventListener("input",e=>this._onSliderInput(e)),this._root.addEventListener("change",e=>void this._onChange(e)),this._root.addEventListener("wheel",e=>this._onWheel(e),{passive:!1})}connectedCallback(){this._tickTimer=window.setInterval(()=>this._tick(),1e3)}disconnectedCallback(){this._tickTimer!==void 0&&window.clearInterval(this._tickTimer)}set hass(e){this._hass=e,this._interacting||this._update()}setConfig(e){if(!e)throw new Error("Invalid configuration");this._config=e,this._selectedEntity=void 0,this._lastKey="",this._update()}getCardSize(){return 5}static async getConfigElement(){return await Promise.resolve().then(()=>(me(),Te)),document.createElement("sonos-mass-card-editor")}static getStubConfig(){return{type:"custom:sonos-mass-card",title:"Musik"}}get _selected(){return this._players.find(e=>e.entity_id===this._selectedEntity)}get _selectedState(){return this._selectedEntity?this._hass?.states[this._selectedEntity]:void 0}async _update(){if(!(!this._hass||!this._config||this._loading)){this._loading=!0;try{this._registry=await N(this._hass),this._players=F(this._hass,this._config,this._registry),this._groups=ie(oe(this._hass.states)),(!this._selectedEntity||!this._players.some(e=>e.entity_id===this._selectedEntity))&&(this._selectedEntity=this._players[0]?.entity_id)}finally{this._loading=!1}this._refresh()}}_saveScroll(){this._root.querySelectorAll("[data-scroll]").forEach(e=>{this._scrollPositions.set(e.dataset.scroll??"",{left:e.scrollLeft,top:e.scrollTop})})}_restoreScroll(){this._root.querySelectorAll("[data-scroll]").forEach(e=>{let r=this._scrollPositions.get(e.dataset.scroll??"");r&&(e.scrollLeft=r.left,e.scrollTop=r.top)})}_refresh(e=!1){if(!this._hass||!this._config)return;let r=this._selectedState;this._currentExtras=this._selectedEntity&&this._registry?re(this._hass,this._registry,this._selectedEntity):[];let i=this._group.open&&this._selectedEntity?this._groupModel():null,n=ce({title:this._config.title??"Musik",selected:this._selectedEntity,players:this._players.map(o=>[o.entity_id,o.name,o.state,o.platform,o.groupMembers.join(",")]),entity:le(r),browser:this._browser.open?{loading:this._browser.loading,error:this._browser.error,rootTitle:this._browser.rootTitle,path:this._browser.path.map(o=>o.id),items:this._browser.items.map(o=>[o.media_content_id,o.title,o.thumbnail,o.can_play,o.can_expand,o.media_class])}:null,group:i?{busy:i.busy,error:i.error,currentGroup:i.currentGroup.map(o=>[o.entityId,o.name,o.state]),candidates:i.candidates.map(o=>[o.entityId,o.name,o.state,o.checked]),leaders:i.leaders.map(o=>[o.entityId,o.name]),leader:i.leader,canJoin:i.canJoin,canUnjoin:i.canUnjoin}:null,extrasOpen:this._extrasOpen,extras:this._extrasOpen?this._currentExtras.map(o=>[o.entityId,o.domain,o.label,o.on,o.value,o.current]):null});if(!e&&n===this._lastKey||(this._lastKey=n,this._renderScheduled))return;this._renderScheduled=!0,(typeof requestAnimationFrame=="function"?o=>requestAnimationFrame(o):o=>setTimeout(o,16))(()=>{this._renderScheduled=!1,this._renderNow()})}_renderNow(){if(!this._config||!this._hass)return;this._ensureSkeleton(),this._saveScroll();let e=this._captureFocus(),r=window.scrollY,i=this._config.title??"Musik",n=this._selectedState,a=n?.attributes?.entity_picture,o=this._players.length>1&&(P(this._hass,n)||H(this._hass,n)),p=this._currentExtras,d=this._root.getElementById("smc-backdrop");if(d){let m=a?`url("${a.replace(/["\\]/g,"\\$&")}")`:"none";d.style.backgroundImage!==m&&(d.style.backgroundImage=m)}this._setSection("smc-header",Y(i,n,o,p.length>0)),this._setSection("smc-players",J(this._players,this._selectedEntity)),this._setSection("smc-np",Q(n)),this._setSection("smc-panel",this._browser.open?X(this._browser):this._group.open?Z(this._groupModel()):this._extrasOpen?ee(p):""),this._restoreScroll(),this._restoreFocus(e),this._updatePlayersNav(),window.scrollY!==r&&window.scrollTo(0,r)}_ensureSkeleton(){this._root.getElementById("smc-header")||(this._root.innerHTML=`
      <style>${D}</style>
      <ha-card>
        <div class="backdrop" id="smc-backdrop"></div>
        <div class="card-content">
          <div id="smc-header"></div>
          <div id="smc-players"></div>
          <div id="smc-np"></div>
        </div>
        <div id="smc-panel"></div>
      </ha-card>`,this._sectionHtml={})}_setSection(e,r){if(this._sectionHtml[e]===r)return;this._sectionHtml[e]=r;let i=this._root.getElementById(e);i&&(i.innerHTML=r)}_updatePlayersNav(){let e=this._root.querySelector(".players");if(!e)return;let r=e.scrollWidth-e.clientWidth>4;this._root.querySelectorAll(".players-nav").forEach(i=>{i.hidden=!r})}_captureFocus(){let e=this._root.activeElement;return!e||!e.dataset||!e.dataset.action?null:{action:e.dataset.action,entity:e.dataset.entity,idx:e.dataset.idx}}_restoreFocus(e){if(!e)return;let r=`[data-action="${e.action}"]`;e.entity&&(r+=`[data-entity="${CSS.escape(e.entity)}"]`),e.idx!==void 0&&(r+=`[data-idx="${CSS.escape(e.idx)}"]`);let i=this._root.querySelector(r);i&&typeof i.focus=="function"&&i.focus({preventScroll:!0})}_onWheel(e){let i=e.target.closest?.('[data-scroll="players"], [data-scroll="crumbs"]');if(!i||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;let n=i.scrollWidth-i.clientWidth;if(n<=0)return;let a=i.scrollLeft+e.deltaY;a<=0&&e.deltaY<0||a>=n&&e.deltaY>0||(e.preventDefault(),i.scrollLeft=a)}_groupModel(){let e=this._hass,r=this._selectedEntity,i=this._selectedState,n=h=>{let w=this._players.find(k=>k.entity_id===h);return w?w.name:$(e.states[h]?.attributes?.friendly_name??h)},a=h=>e.states[h]?.state??"unknown",o=ne(this._groups,r)??[],p=new Set(o),d=o.map(h=>({entityId:h,name:n(h),state:a(h)})),m=this._players.filter(h=>h.entity_id!==r&&!p.has(h.entity_id)).map(h=>({entityId:h.entity_id,name:h.name,state:h.state,checked:this._group.checked.has(h.entity_id)})),b=o.length>1?d:[{entityId:r,name:n(r),state:a(r)}],y=this._group.leader&&b.some(h=>h.entityId===this._group.leader)?this._group.leader:r;return{busy:this._group.busy,error:this._group.error,currentGroup:d,candidates:m,leaders:b,leader:y,canJoin:P(e,i),canUnjoin:H(e,i)}}_tick(){let e=this._selectedState;if(!e||e.state!=="playing"||this._interacting)return;let r=M(e),i=this._root.getElementById("smc-pos");i&&(i.textContent=_(r));let n=this._root.getElementById("smc-seek");n&&this._root.activeElement!==n&&(n.value=String(Math.round(r)))}async _call(e,r,i={},n){let a=n??this._selectedEntity;if(!(!this._hass||!a))try{await this._hass.callService(e,r,i,{entity_id:a})}catch(o){console.error(`sonos-mass-card: ${e}.${r} failed`,o)}}async _onClick(e){let r=e.target.closest("[data-action]");if(!r||r.hasAttribute("disabled"))return;let i=r.dataset.action,n=this._selectedState;if(i==="select-player"){this._selectedEntity=r.dataset.entity,this._browser=v(),this._group.open=!1,this._extrasOpen=!1,this._refresh(!0);return}if(i==="players-scroll"){let a=this._root.querySelector(".players");a&&a.scrollBy({left:Number(r.dataset.dir)*Math.max(150,a.clientWidth*.7),behavior:"smooth"});return}if(n)switch(i){case"play-pause":await this._call("media_player",n.state==="playing"?"media_pause":"media_play");break;case"next":await this._call("media_player","media_next_track");break;case"previous":await this._call("media_player","media_previous_track");break;case"stop":await this._call("media_player","media_stop");break;case"mute":await this._call("media_player","volume_mute",{is_volume_muted:n.attributes.is_volume_muted!==!0});break;case"shuffle":await this._call("media_player","shuffle_set",{shuffle:n.attributes.shuffle!==!0});break;case"repeat":await this._call("media_player","repeat_set",{repeat:W(n.attributes.repeat)});break;case"power":await this._call("media_player",n.state==="off"?"turn_on":"turn_off");break;case"browse":this._group.open=!1,this._extrasOpen=!1,this._browser={...v(),open:!0,loading:!0},this._refresh(!0),await this._browseFetch();break;case"browse-close":this._browser=v(),this._refresh(!0);break;case"browse-back":await this._browseGoTo(this._browser.path.length-2);break;case"browse-crumb":await this._browseGoTo(Number(r.dataset.depth));break;case"browse-open":{let a=this._browser.items[Number(r.dataset.idx)];if(!a)break;a.can_expand?await this._browseExpand(a):a.can_play&&await this._browsePlay(a);break}case"browse-play":{let a=this._browser.items[Number(r.dataset.idx)];a&&await this._browsePlay(a);break}case"group":this._browser=v(),this._extrasOpen=!1,this._group={open:!0,busy:!1,error:void 0,checked:new Set,leader:void 0},this._refresh(!0);break;case"group-close":this._group.open=!1,this._refresh(!0);break;case"group-toggle":{let a=r.dataset.entity;this._group.checked.has(a)?this._group.checked.delete(a):this._group.checked.add(a),this._refresh(!0);break}case"group-join":await this._groupJoin();break;case"group-unjoin":await this._groupUnjoin(r.dataset.entity);break;case"group-unjoin-all":await this._groupUnjoinAll();break;case"extras":this._browser=v(),this._group.open=!1,this._extrasOpen=!0,this._refresh(!0);break;case"extras-close":this._extrasOpen=!1,this._refresh(!0);break;case"extra-switch":{let a=r.dataset.entity,o=this._hass?.states[a]?.state==="on";await this._call("switch",o?"turn_off":"turn_on",{},a);break}}}async _groupJoin(){if(!this._hass)return;let e=this._groupModel(),r=[...this._group.checked];if(r.length!==0){this._group.busy=!0,this._group.error=void 0,this._refresh(!0);try{await ae(this._hass,e.leader,r),this._group.checked.clear()}catch(i){this._group.error=i instanceof Error?i.message:String(i)}this._group.busy=!1,this._refresh(!0)}}async _groupUnjoin(e){if(this._hass){this._group.busy=!0,this._group.error=void 0,this._refresh(!0);try{await L(this._hass,e),this._group.checked.delete(e)}catch(r){this._group.error=r instanceof Error?r.message:String(r)}this._group.busy=!1,this._refresh(!0)}}async _groupUnjoinAll(){if(!this._hass)return;let e=this._groupModel().currentGroup.map(n=>n.entityId);this._group.busy=!0,this._group.error=void 0,this._refresh(!0);let i=(await Promise.allSettled(e.map(n=>L(this._hass,n)))).find(n=>n.status==="rejected");i&&(this._group.error=i.status==="rejected"?String(i.reason):"Unjoin fehlgeschlagen"),this._group.busy=!1,this._refresh(!0)}async _browseFetch(e){if(!(!this._hass||!this._selectedEntity)){this._browser.loading=!0,this._browser.error=void 0,this._refresh(!0);try{let r=await se(this._hass,this._selectedEntity,e);e||(this._browser.rootTitle=r.title||"Quellen"),this._browser.items=r.children??[]}catch(r){this._browser.error=r instanceof Error?r.message:String(r),this._browser.items=[]}this._browser.loading=!1,this._refresh(!0)}}async _browseGoTo(e){if(e<-1||e>=this._browser.path.length)return;let r=e>=0?this._browser.path[e]:void 0;this._browser.path=e>=0?this._browser.path.slice(0,e+1):[],this._scrollPositions.delete("browse-list"),await this._browseFetch(r)}async _browseExpand(e){let r={id:e.media_content_id,type:e.media_content_type,title:e.title};this._browser.path.push(r),this._scrollPositions.delete("browse-list"),await this._browseFetch(r)}async _browsePlay(e){await this._call("media_player","play_media",{media_content_id:e.media_content_id,media_content_type:e.media_content_type}),this._browser=v(),this._refresh(!0)}_onSliderInput(e){let r=e.target,i=r.dataset?.action;if(!(i!=="seek"&&i!=="volume"&&i!=="extra-number"))if(this._interacting=!0,i==="seek"){let n=this._root.getElementById("smc-pos");n&&(n.textContent=_(Number(r.value)))}else if(i==="volume"){let n=this._root.getElementById("smc-vol-label");n&&(n.textContent=`${r.value}%`)}else{let a=r.closest(".extra-row")?.querySelector(".extra-value");a&&(a.textContent=`${r.value}${r.dataset.unit??""}`)}}async _onChange(e){let r=e.target,i=r.dataset?.action;if(i==="group-leader"){this._group.leader=r.value,this._refresh(!0);return}if(i==="extra-select"){await this._call("select","select_option",{option:r.value},r.dataset.entity);return}i!=="seek"&&i!=="volume"&&i!=="extra-number"||(this._interacting=!1,i==="seek"?await this._call("media_player","media_seek",{seek_position:Number(r.value)}):i==="volume"?await this._call("media_player","volume_set",{volume_level:Number(r.value)/100}):await this._call("number","set_value",{value:Number(r.value)},r.dataset.entity))}};customElements.get(I)||customElements.define(I,A);window.customCards=window.customCards||[];window.customCards.push({type:I,name:"Sonos / Music Assistant Card",description:"Lightweight card for Sonos and Music Assistant with source browser, grouping and context-aware speaker options.",preview:!0,documentationURL:"https://github.com/ptc/hasoncon"});console.info(`%c SONOS-MASS-CARD %c v${ze} `,"color: white; background: #039be5; font-weight: bold;","color: #039be5; background: white; font-weight: bold;");})();
