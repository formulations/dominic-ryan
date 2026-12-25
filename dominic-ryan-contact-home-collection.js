/* =========================================================
   DOMINIC RYAN — CONTACT FORM
   Self-contained CSS, HTML, and JavaScript

   Cloudflare Worker:
   https://dr-contact.dominic-ryan.workers.dev/

   Designed for Dominic Ryan | Formulations

   Includes:
   - Custom exit confirmation
   - Protection against accidentally discarding a message
   - Rich-text message formatting
   - Mobile keyboard-aware scrolling
   - Background scroll preservation
   - Resend submission via Cloudflare
   - Submission success confirmation

   Automatic draft saving has been removed.
   ========================================================= */

(() => {
  "use strict";

  const CONTACT_URL = "https://dr-contact.dominic-ryan.workers.dev/";


  // Enable only after Apple approval and verification of approved artwork.
  const APPLE_MESSAGES_ENABLED = true;
  const appleMessagesDevice = /iPhone|iPad|iPod|Macintosh|Mac OS X/i.test(navigator.userAgent || '') || /^(Mac|iPhone|iPad|iPod)/i.test(navigator.platform || '');
  const showAppleMessages = APPLE_MESSAGES_ENABLED && appleMessagesDevice && !/Android|Windows Phone/i.test(navigator.userAgent || '');

  /* Prevent duplicate initialization. */

  if (document.getElementById("dr-contact-overlay")) {
    return;
  }

  /* =========================================================
     SVG ICONS
     ========================================================= */

  const icons = {
    person: `
      <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round"
        aria-hidden="true">
        <circle cx="12" cy="7.5" r="3.5"/>
        <path d="M4.5 20v-1.5a7.5 7.5 0 0 1 15 0V20H4.5Z"/>
      </svg>
    `,

    envelope: `
      <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round"
        aria-hidden="true">
        <rect x="2.5" y="5" width="19" height="14" rx="1"/>
        <path d="m3 6 9 7 9-7"/>
      </svg>
    `,

    tag: `
      <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round"
        aria-hidden="true">
        <path d="M20.5 12.5 12 21 3 12l8.5-8.5H20.5v9Z"/>
        <circle cx="16.5" cy="7.5" r="1.25"/>
      </svg>
    `,

    pencil: `
      <svg viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round"
        aria-hidden="true">
        <path d="m4 20 4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 20Z"/>
        <path d="m14.5 7.5 3 3"/>
      </svg>
    `
  };

  /* =========================================================
     CONTACT FORM STYLING
     ========================================================= */

  const styles = `

    /* APPLE MESSAGES — staged correspondence option */
    @font-face { font-family: "DR Correspondence Didot"; src: url('/DidotBold.woff2') format('woff2'); font-weight: 700; font-display: swap; }
    .dr-amb-module { margin: -7px 0 13px; }
    .dr-amb-card { display:flex; align-items:center; gap:12px; width:90%; box-sizing:border-box; margin-inline:auto; padding:12px 14px; background:#f1ece4; border:1px solid #d4c9bd; border-radius:8px; }
    .dr-amb-icon { width:42px; height:42px; flex:none; display:block; }
    .dr-amb-identity { flex:1; min-width:0; }
    .dr-amb-wordmark { font-family:"DR Correspondence Didot",Didot,"Bodoni 72",Georgia,serif; font-weight:700; font-size:17px; letter-spacing:.055em; line-height:1.2; color:#81786e; }
    .dr-amb-heart { color:#9d8873; font-family:Georgia,serif; font-size:.8em; margin-left:.24em; }
    .dr-amb-description { font:11px/1.4 -apple-system,BlinkMacSystemFont,"Avenir Next",Arial,sans-serif; color:#756c62; margin-top:4px; }
    .dr-amb-button { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:44px; padding:0 13px; border-radius:8px; background:#111; color:#fff !important; text-decoration:none !important; white-space:nowrap; font:600 13px/1 -apple-system,BlinkMacSystemFont,Arial,sans-serif; }
    .dr-amb-button svg { width:17px; height:20px; flex:none; }
    .dr-amb-button:focus-visible { outline:2px solid #9d8873; outline-offset:3px; }
    .dr-amb-or { display:flex; align-items:center; gap:12px; margin:12px 0; font:10px/1.2 "Avenir Next",Arial,sans-serif; letter-spacing:.18em; color:#81786e; }
    .dr-amb-or::before,.dr-amb-or::after { content:""; flex:1; height:1px; background:#d0c6bc; }
    @media(max-width:520px) { .dr-amb-card { width:96%; flex-wrap:wrap; gap:10px; padding:12px; } .dr-amb-wordmark { font-size:16px; } .dr-amb-button { width:100%; box-sizing:border-box; } .dr-amb-icon { width:38px; height:38px; } .dr-amb-module { margin-top:0; } }


    /* =====================================================
       HEADER
       ===================================================== */

    .dr-contact-header {
      display: flex;
      align-items: center;
      gap: 18px;
    }

    .dr-contact-header .location {
      padding-top: 0;
      margin: 0;
      line-height: 1.4;
    }

    /* =====================================================
       ENVELOPE BUTTON — DESKTOP AND MOBILE
       ===================================================== */

    .dr-contact-trigger {
      position: relative;

      display: inline-flex;
      align-items: center;
      justify-content: center;

      width: 44px;
      height: 44px;

      min-width: 44px;
      min-height: 44px;

      padding: 0;
      gap: 0;

      overflow: hidden;
      isolation: isolate;

      background: #9d8873;

      border: 1px solid rgba(255,255,255,.32);
      border-radius: 8px;

      color: #fbf8f2;

      cursor: pointer;

      box-shadow:
        0 2px 7px rgba(70,57,47,.07);

      transition:
        background-color .7s ease,
        border-color .7s ease,
        box-shadow .8s ease;
    }

    .dr-contact-trigger::before {
      content: "";

      position: absolute;
      inset: -35%;

      z-index: -1;
      pointer-events: none;

      background:
        radial-gradient(
          ellipse at 35% 40%,
          rgba(255,255,255,.30) 0%,
          rgba(255,255,255,.13) 35%,
          transparent 72%
        );

      filter: blur(17px);
      opacity: 0;

      transition:
        opacity .75s
        cubic-bezier(.22,.61,.36,1);
    }

    .dr-contact-trigger::after {
      content: "";

      position: absolute;

      top: 0;
      right: 0;

      width: 9px;
      height: 9px;

      background:
        linear-gradient(
          225deg,
          rgba(251,248,242,.42) 0%,
          rgba(251,248,242,.12) 48%,
          transparent 50%
        );

      pointer-events: none;
    }

    @media (hover: hover) and (pointer: fine) {

      .dr-contact-trigger:hover {
        background: #aa9583;

        border-color:
          rgba(255,255,255,.48);

        box-shadow:
          0 0 17px rgba(157,136,117,.19),
          0 3px 12px rgba(70,57,47,.07);
      }

      .dr-contact-trigger:hover::before {
        opacity: 1;
      }

    }

    .dr-contact-trigger:active {
      background: #8b7766;

      box-shadow:
        0 0 12px rgba(157,136,117,.16);
    }

    .dr-contact-mail {
      display: inline-flex;
      align-items: center;
      justify-content: center;

      width: 20px;
      height: 20px;

      flex: none;
    }

    .dr-contact-mail svg {
      display: block;
      width: 20px;
      height: 20px;
    }

    /* =====================================================
       ACCESSIBILITY
       ===================================================== */

    .dr-contact-trigger:focus-visible,
    .dr-contact-close:focus-visible,
    .dr-contact-submit:focus-visible,
    .dr-contact-toolbar button:focus-visible,
    .dr-contact-keep:focus-visible,
    .dr-contact-discard:focus-visible {
      outline: 2px solid #9d8873;
      outline-offset: 3px;
    }

    /* =====================================================
       MODAL OVERLAY
       ===================================================== */

    .dr-contact-overlay {
      position: fixed;
      inset: 0;

      z-index: 20000;

      display: flex;
      align-items: center;
      justify-content: center;

      box-sizing: border-box;

      padding: 24px;

      background: rgba(44,38,34,.43);

      backdrop-filter: blur(7px);
      -webkit-backdrop-filter: blur(7px);

      opacity: 0;
      visibility: hidden;
      pointer-events: none;

      transition:
        opacity .65s ease,
        visibility .65s ease;
    }

    .dr-contact-overlay.is-open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    /* =====================================================
       MODAL PANEL
       ===================================================== */

    .dr-contact-dialog {
      position: relative;

      box-sizing: border-box;

      width: min(100%, 636px);

      max-height:
        min(
          920px,
          calc(100dvh - 48px)
        );

      overflow-x: hidden;
      overflow-y: auto;

      overscroll-behavior: contain;

      padding:
        43px
        43px
        31px;

      background: #fbf8f2;
      color: #51463e;

      border-radius: 3px;

      box-shadow:
        0 26px 75px rgba(35,28,24,.23);

      opacity: 0;

      transform:
        translateY(12px);

      transition:
        opacity .38s ease,
        transform .4s
        cubic-bezier(.22,.61,.36,1);

      scrollbar-width: thin;
    }

    .dr-contact-overlay.is-open .dr-contact-dialog {
      opacity: 1;

      transform:
        translateY(0);
    }

    /* CLOSE BUTTON */

    .dr-contact-close {
      position: absolute;

      top: 18px;
      right: 19px;

      border: 0;
      background: transparent;

      color: #51463e;

      font-family: Arial, sans-serif;
      font-size: 33px;
      font-weight: 200;
      line-height: 1;

      cursor: pointer;

      padding: 3px 7px;
    }

    /* =====================================================
       HEADING
       ===================================================== */

    .dr-contact-eyebrow {
      margin: 0 0 12px;

      font-family:
        "Avenir Next",
        Arial,
        sans-serif;

      font-size: 10px;
      letter-spacing: .24em;

      color: #51463e;
    }

    .dr-contact-title {
      display: flex;
      align-items: baseline;
      gap: 15px;

      margin: 0 0 8px;

      font-family:
        Didot,
        "Bodoni 72",
        Georgia,
        serif;

      font-size:
        clamp(
          39px,
          5vw,
          53px
        );

      line-height: 1.1;

      font-weight: 400;
      letter-spacing: -.035em;

      color: #9d8873;
    }

    .dr-contact-ornament {
      font-family: Georgia, serif;
      font-size: .66em;
      line-height: 1;
      font-weight: 400;
      color: #9d8873;
    }

    .dr-contact-intro {
      margin: 0 0 25px;

      max-width: 490px;

      font-family: Georgia, serif;

      font-size: 17px;
      line-height: 1.48;

      color: #625b55;
    }

    /* =====================================================
       FORM FIELDS
       ===================================================== */

    .dr-contact-field {
      position: relative;

      display: flex;
      align-items: center;

      height: 59px;

      margin-bottom: 11px;

      border: 1px solid #d0c6bc;
      border-radius: 6px;

      background: rgba(255,255,255,.18);

      transition:
        border-color .2s ease;
    }

    .dr-contact-field:focus-within {
      border-color: #8b786b;
    }

    .dr-contact-field-icon {
      display: flex;
      align-items: center;
      justify-content: center;

      flex: 0 0 59px;

      color: #51463e;
    }

    .dr-contact-field-icon svg {
      display: block;

      width: 23px;
      height: 23px;
    }

    .dr-contact-field input {
      box-sizing: border-box;

      width: 100%;
      min-width: 0;
      height: 100%;

      border: 0;
      outline: 0;

      background: transparent;

      padding: 0 14px 0 0;

      font-family:
        "Avenir Next",
        "Helvetica Neue",
        Arial,
        sans-serif;

      font-size: 15px;
      font-weight: 400;
      line-height: 1.56;
      letter-spacing: .01em;

      color: #5c524b;

      -webkit-text-fill-color: #5c524b;
    }

    .dr-contact-field input:-webkit-autofill,
    .dr-contact-field input:-webkit-autofill:hover,
    .dr-contact-field input:-webkit-autofill:focus {
      -webkit-text-fill-color: #5c524b;

      -webkit-box-shadow:
        0 0 0 1000px #fbf8f2 inset;

      box-shadow:
        0 0 0 1000px #fbf8f2 inset;

      transition:
        background-color 9999s ease-out;
    }

    .dr-contact-field input::placeholder {
      color: #746c65;
      opacity: 1;
    }

    /* DIVIDER */

    .dr-contact-divider {
      width: 200px;
      height: 1px;

      margin:
        18px
        auto
        18px;

      background: #9d8e83;
    }

    /* =====================================================
       MESSAGE EDITOR
       ===================================================== */

    .dr-contact-editor {
      box-sizing: border-box;

      width: 100%;
      min-width: 0;

      border: 1px solid #d0c6bc;
      border-radius: 6px;

      overflow: hidden;

      background: rgba(255,255,255,.18);
    }

    .dr-contact-editor:focus-within {
      border-color: #8b786b;
    }

    /* TOOLBAR */

    .dr-contact-toolbar {
      display: flex;
      align-items: center;

      gap: 3px;

      min-height: 53px;

      padding: 5px 11px;

      background: rgba(135,115,100,.07);

      border-bottom: 1px solid #ded7d0;

      flex-wrap: wrap;
    }

    .dr-contact-toolbar button {
      min-width: 42px;
      height: 36px;

      border: 0;
      border-radius: 3px;

      background: transparent;

      color: #493a30;

      cursor: pointer;

      font-family: Georgia, serif;
      font-size: 19px;
    }

    .dr-contact-toolbar button:hover {
      background: rgba(135,115,100,.12);
    }

    .dr-contact-toolbar button svg {
      display: block;
      width: 19px;
      height: 19px;
      margin: 0 auto;
      color: #493a30;
    }

    .dr-contact-toolbar-separator {
      width: 1px;
      height: 24px;

      margin: 0 7px;

      background: #d8cec4;
    }

    /* MESSAGE AREA */

    .dr-contact-message-wrap {
      position: relative;

      display: flex;
      align-items: flex-start;

      box-sizing: border-box;

      width: 100%;
      min-width: 0;

      min-height: 235px;

      padding:
        19px
        19px
        20px;

      gap: 15px;
    }

    .dr-contact-pencil {
      display: inline-flex;
      align-items: center;
      justify-content: center;

      flex: none;

      color: #51463e;
    }

    .dr-contact-pencil svg {
      display: block;

      width: 23px;
      height: 23px;
    }

    /* =====================================================
       MESSAGE TYPOGRAPHY
       ===================================================== */

    .dr-contact-message {
      display: block;

      flex: 1 1 auto;

      min-width: 0;
      min-height: 195px;

      outline: 0;
      overflow-wrap: anywhere;

      font-family:
        "Avenir Next",
        "Helvetica Neue",
        Arial,
        sans-serif;

      font-size: 15px;
      font-weight: 400;
      line-height: 1.56;
      letter-spacing: normal;

      color: #9d8873;
    }

    .dr-contact-message:empty::before {
      content: attr(data-placeholder);

      color: #746c65;

      pointer-events: none;
    }

    .dr-contact-message a {
      color: #766052;
      text-decoration: underline;
    }

    .dr-contact-message ul,
    .dr-contact-message ol {
      padding-left: 22px;
    }

    /* =====================================================
       FORM FOOTER
       ===================================================== */

    .dr-contact-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;

      gap: 20px;

      margin-top: 29px;
    }

    .dr-contact-monogram {
      display: block;

      width: 67px;
      height: auto;

      opacity: .8;
    }

    /* SEND BUTTON */

    .dr-contact-submit {
      min-width: 275px;
      min-height: 54px;

      display: inline-flex;
      align-items: center;
      justify-content: center;

      gap: 28px;

      padding: 12px 22px;

      background: #8b786b;

      border: 0;

      color: #fffaf5;

      font-family:
        "Avenir Next",
        Arial,
        sans-serif;

      font-size: 11px;
      font-weight: 500;

      letter-spacing: .17em;

      cursor: pointer;

      transition:
        background .2s ease;
    }

    .dr-contact-submit:hover {
      background: #746256;
    }

    .dr-contact-submit:disabled {
      opacity: .6;
      cursor: wait;
    }

    .dr-contact-arrow {
      font-size: 25px;
      line-height: .8;
      font-weight: 300;
    }

    /* =====================================================
       STATUS / SUCCESS
       ===================================================== */

    .dr-contact-status {
      margin-top: 15px;
      min-height: 20px;

      font-family:
        "Avenir Next",
        Arial,
        sans-serif;

      font-size: 12px;
      line-height: 1.5;

      color: #655d56;
    }

    .dr-contact-status.is-error {
      color: #9a3d34;
    }

    .dr-contact-success {
      display: none;

      padding:
        45px
        0
        20px;

      text-align: left;
    }

    .dr-contact-success h3 {
      font-family:
        Didot,
        "Bodoni 72",
        Georgia,
        serif;

      font-size: 40px;
      font-weight: 400;

      margin: 0 0 15px;

      color: #51463e;
    }

    .dr-contact-success p {
      font-family: Georgia, serif;

      font-size: 17px;
      line-height: 1.6;

      color: #625b55;
    }

    .dr-contact-dialog.is-success
    .dr-contact-form-content {
      display: none;
    }

    .dr-contact-dialog.is-success
    .dr-contact-success {
      display: block;
    }

    /* =====================================================
       DISCARD MESSAGE CONFIRMATION
       ===================================================== */

    .dr-contact-confirmation {
      display: none;

      padding:
        43px
        0
        25px;

      text-align: left;
    }

    .dr-contact-confirmation h3 {
      margin: 0 0 15px;

      font-family:
        Didot,
        "Bodoni 72",
        Georgia,
        serif;

      font-size:
        clamp(
          34px,
          5vw,
          43px
        );

      font-weight: 400;
      line-height: 1.15;
      letter-spacing: -.025em;

      color: #9d8873;
    }

    .dr-contact-confirmation p {
      max-width: 450px;

      margin: 0 0 32px;

      font-family: Georgia, serif;

      font-size: 17px;
      line-height: 1.55;

      color: #625b55;
    }

    .dr-contact-confirmation-actions {
      display: flex;
      align-items: center;

      gap: 12px;
    }

    .dr-contact-keep,
    .dr-contact-discard {
      min-height: 51px;

      padding: 12px 21px;

      font-family:
        "Avenir Next",
        Arial,
        sans-serif;

      font-size: 10px;
      font-weight: 500;
      letter-spacing: .13em;

      cursor: pointer;

      transition:
        background-color .25s ease,
        border-color .25s ease;
    }

    .dr-contact-keep {
      background: #8b786b;

      border: 1px solid #8b786b;

      color: #fffaf5;
    }

    .dr-contact-keep:hover {
      background: #746256;
    }

    .dr-contact-discard {
      background: transparent;

      border: 1px solid #d0c6bc;

      color: #51463e;
    }

    .dr-contact-discard:hover {
      background: rgba(135,115,100,.07);
    }

    .dr-contact-dialog.is-confirming
    .dr-contact-form-content {
      display: none;
    }

    .dr-contact-dialog.is-confirming
    .dr-contact-success {
      display: none;
    }

    .dr-contact-dialog.is-confirming
    .dr-contact-confirmation {
      display: block;
    }

    /* =====================================================
       SHORT DESKTOP / LAPTOP VIEWPORTS
       ===================================================== */

    @media (min-width: 761px) and (max-height: 850px) {

      .dr-contact-overlay {
        padding-top: 14px;
        padding-bottom: 14px;
      }

      .dr-contact-dialog {
        max-height: calc(100dvh - 28px);

        padding:
          31px
          43px
          22px;
      }

      .dr-contact-close {
        top: 13px;
        right: 17px;
      }

      .dr-contact-eyebrow {
        margin-bottom: 7px;
      }

      .dr-contact-title {
        font-size: 45px;
        margin-bottom: 5px;
      }

      .dr-contact-intro {
        font-size: 15.5px;
        line-height: 1.4;
        margin-bottom: 17px;
      }

      .dr-contact-field {
        height: 49px;
        margin-bottom: 8px;
      }

      .dr-contact-field-icon {
        flex-basis: 52px;
      }

      .dr-contact-field-icon svg {
        width: 21px;
        height: 21px;
      }

      .dr-contact-divider {
        margin-top: 13px;
        margin-bottom: 13px;
      }

      .dr-contact-toolbar {
        min-height: 43px;
        padding-top: 3px;
        padding-bottom: 3px;
      }

      .dr-contact-toolbar button {
        height: 32px;
      }

      .dr-contact-message-wrap {
        min-height: 168px;

        padding:
          15px
          18px
          15px;
      }

      .dr-contact-message {
        min-height: 138px;
      }

      .dr-contact-footer {
        margin-top: 18px;
      }

      .dr-contact-monogram {
        width: 58px;
      }

      .dr-contact-submit {
        min-height: 48px;
      }

      .dr-contact-status {
        margin-top: 9px;
        min-height: 16px;
      }

    }

    /* =====================================================
       EXTRA-SHORT DESKTOP VIEWPORTS
       ===================================================== */

    @media (min-width: 761px) and (max-height: 720px) {

      .dr-contact-overlay {
        padding-top: 10px;
        padding-bottom: 10px;
      }

      .dr-contact-dialog {
        max-height: calc(100dvh - 20px);

        padding:
          25px
          39px
          17px;
      }

      .dr-contact-close {
        top: 9px;
      }

      .dr-contact-eyebrow {
        margin-bottom: 5px;
      }

      .dr-contact-title {
        font-size: 40px;
        margin-bottom: 3px;
      }

      .dr-contact-intro {
        font-size: 14px;
        line-height: 1.35;
        margin-bottom: 12px;
      }

      .dr-contact-field {
        height: 44px;
        margin-bottom: 6px;
      }

      .dr-contact-divider {
        margin-top: 9px;
        margin-bottom: 9px;
      }

      .dr-contact-toolbar {
        min-height: 39px;
        padding-top: 2px;
        padding-bottom: 2px;
      }

      .dr-contact-toolbar button {
        height: 30px;
      }

      .dr-contact-message-wrap {
        min-height: 125px;

        padding:
          12px
          17px
          12px;
      }

      .dr-contact-message {
        min-height: 101px;
      }

      .dr-contact-footer {
        margin-top: 13px;
      }

      .dr-contact-monogram {
        width: 51px;
      }

      .dr-contact-submit {
        min-height: 44px;
      }

      .dr-contact-status {
        margin-top: 6px;
        min-height: 14px;
      }

    }

    /* =====================================================
       MOBILE
       ===================================================== */

    @media (max-width: 760px) {

      .header {
        gap: 12px;
      }

      .brand {
        min-width: 0;
        flex: 1 1 auto;
      }

      .dr-contact-header {
        display: flex;
        align-items: flex-start;
        justify-content: flex-end;

        flex: 0 0 auto;
        gap: 0;
      }

      .dr-contact-header .location {
        display: none;
      }

      /* MOBILE MODAL — KEYBOARD-AWARE VIEWPORT */

      .dr-contact-overlay {
        position: fixed;

        top: var(--dr-viewport-top, 0px);
        left: var(--dr-viewport-left, 0px);

        right: auto;
        bottom: auto;

        width: var(--dr-viewport-width, 100%);
        height: var(--dr-viewport-height, 100dvh);

        max-width: none;

        box-sizing: border-box;

        padding: 12px;

        display: flex;

        align-items: flex-start;
        justify-content: center;

        overflow: hidden;
      }

      .dr-contact-dialog {
        box-sizing: border-box;

        width: 100%;
        max-width: 100%;
        min-width: 0;

        max-height: 100%;

        overflow-x: hidden;
        overflow-y: auto;

        -webkit-overflow-scrolling: touch;

        overscroll-behavior-y: contain;

        scroll-padding-top: 18px;
        scroll-padding-bottom: 24px;

        padding:
          39px
          23px
          23px;

        transform: none !important;

        opacity: 0;

        transition:
          opacity 1.1s
          cubic-bezier(.22,.61,.36,1) !important;
      }

      .dr-contact-overlay.is-open .dr-contact-dialog {
        transform: none !important;
      }

      .dr-contact-title {
        font-size:
          clamp(
            34px,
            9vw,
            45px
          );
      }

      .dr-contact-intro {
        font-size: 15px;
      }

      /* MOBILE INPUTS — IOS FOCUS ZOOM */

      .dr-contact-field {
        height: 53px;
      }

      .dr-contact-field input,
      .dr-contact-field input:focus {
        font-size: 16px !important;

        -webkit-text-size-adjust: 100%;
        text-size-adjust: 100%;
      }

      .dr-contact-field-icon {
        flex-basis: 51px;
      }

      .dr-contact-field-icon svg {
        width: 21px;
        height: 21px;
      }

      /* MOBILE MESSAGE EDITOR */

      .dr-contact-editor,
      .dr-contact-message-wrap {
        box-sizing: border-box;

        width: 100%;
        min-width: 0;
        max-width: 100%;
      }

      .dr-contact-message-wrap {
        min-height: 215px;
      }

      .dr-contact-message {
        display: block;

        flex: 1 1 auto;

        min-width: 0;
        min-height: 175px;

        font-family:
          "Avenir Next",
          "Helvetica Neue",
          Arial,
          sans-serif;

        font-size: 17px !important;
        font-weight: 400;
        line-height: 1.56;

        color: #9d8873;

        -webkit-text-size-adjust: 100%;
        text-size-adjust: 100%;

        outline: none;

        overflow-wrap: anywhere;
        word-break: normal;
      }

      .dr-contact-message:focus {
        font-size: 17px !important;
      }

      .dr-contact-message * {
        font-size: inherit !important;
      }

      /* TOOLBAR */

      .dr-contact-toolbar {
        gap: 0;
        padding: 5px;
      }

      .dr-contact-toolbar button {
        min-width: 35px;
      }

      .dr-contact-toolbar-separator {
        margin: 0 3px;
      }

      /* FORM FOOTER */

      .dr-contact-submit {
        min-width: 0;
        flex: 1;

        min-height: 49px;

        gap: 13px;

        padding: 10px 12px;

        font-size: 9px;
      }

      .dr-contact-monogram {
        width: 54px;
      }

      /* DISCARD CONFIRMATION */

      .dr-contact-confirmation {
        padding:
          32px
          0
          20px;
      }

      .dr-contact-confirmation-actions {
        flex-direction: column;
        align-items: stretch;
      }

      .dr-contact-keep,
      .dr-contact-discard {
        width: 100%;
      }

    }

    /* =====================================================
       VERY NARROW MOBILE
       ===================================================== */

    @media (max-width: 390px) {

      .dr-contact-dialog {
        padding-left: 18px;
        padding-right: 18px;
      }

    }
        /* =====================================================
       HIDE X DURING DISCARD CONFIRMATION
       ===================================================== */

    .dr-contact-dialog.is-confirming .dr-contact-close {
      display: none;
    }

    /* =====================================================
       UNIVERSAL TYPOGRAPHY — SELF-HOSTED FONTS
       ===================================================== */

    /* GFS DIDOT — HEADINGS */

    .dr-contact-title,
    .dr-contact-success h3,
    .dr-contact-confirmation h3 {
      font-family:
        "DR Didot",
        Didot,
        "Bodoni 72",
        Georgia,
        serif;
    }

    /* AVENIR NEXT — FORM TEXT */

    .dr-contact-eyebrow,
    .dr-contact-field input,
    .dr-contact-message,
    .dr-contact-submit,
    .dr-contact-status,
    .dr-contact-keep,
    .dr-contact-discard {
      font-family:
        "DR Avenir Next",
        "Avenir Next",
        "Helvetica Neue",
        Arial,
        sans-serif;
    }

    /* AVENIR NEXT — MOBILE MESSAGE EDITOR */

    @media (max-width: 760px) {

      .dr-contact-message {
        font-family:
          "DR Avenir Next",
          "Avenir Next",
          "Helvetica Neue",
          Arial,
          sans-serif;
      }

    }


    /* Unified correspondence composition window */
    .dr-contact-dialog { --dr-compose-taupe: #8b786b; min-height:0; max-height:min(920px,calc(100vh - 48px)); max-height:min(920px,calc(100dvh - 48px)); }
    .dr-contact-submit { background:var(--dr-compose-taupe); }
    .dr-amb-module { margin:0 0 14px; }
    .dr-amb-card { width:90%; padding:10px 12px; }
    .dr-amb-or { margin:14px 0 0; }
    .dr-compose-window { box-sizing:border-box; width:100%; border:1px solid #d0c6bc; border-radius:6px; overflow:hidden; background:rgba(255,255,255,.18); }
    .dr-compose-heading { display:flex; align-items:center; gap:10px; padding:9px 15px; min-height:38px; box-sizing:border-box; background:var(--dr-compose-taupe); color:#fffaf5; font:500 10px/1.4 "DR Avenir Next","Avenir Next",Arial,sans-serif; letter-spacing:.15em; }
    .dr-compose-heading svg { flex:none; width:24px; height:24px; }
    .dr-compose-window .dr-contact-field { height:49px; margin:0; border:0; border-radius:0; border-bottom:1px solid #ded7d0; box-sizing:border-box; background:transparent; }
    .dr-compose-window .dr-contact-field:focus-within { box-shadow:inset 3px 0 #8b786b; background:rgba(157,136,115,.045); }
    .dr-compose-window .dr-contact-editor { border:0; border-radius:0; background:transparent; }
    .dr-compose-window .dr-contact-editor:focus-within { box-shadow:inset 0 0 0 1px #8b786b; }
    .dr-compose-window .dr-contact-toolbar { min-height:40px; padding:3px 10px; box-sizing:border-box; }
    .dr-compose-window .dr-contact-message-wrap { min-height:clamp(116px,21dvh,205px); padding:14px 17px; }
    .dr-compose-window .dr-contact-message { min-height:clamp(86px,calc(21dvh - 30px),175px); }
    .dr-contact-footer { margin-top:18px; }
    .dr-contact-status:empty { min-height:0; margin:0; }
    @media(min-width:761px) and (max-height:850px) {
      .dr-contact-dialog { padding-top:27px; padding-bottom:20px; max-height:calc(100dvh - 28px); }
      .dr-contact-intro { margin-bottom:18px; }
      .dr-compose-window .dr-contact-message-wrap { min-height:clamp(96px,17dvh,140px); }
      .dr-compose-window .dr-contact-message { min-height:clamp(66px,calc(17dvh - 30px),110px); }
      .dr-compose-window .dr-contact-field { height:44px; }
      .dr-contact-footer { margin-top:14px; }
    }
    @media(max-width:760px) {
      .dr-contact-overlay { padding: max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left)); }
      .dr-contact-dialog { max-height:100%; padding:29px 17px 17px; scroll-padding-bottom:24px; }
      .dr-contact-close { top:9px; right:10px; }
      .dr-contact-eyebrow { margin-bottom:7px; }
      .dr-contact-title { margin-bottom:7px; }
      .dr-contact-intro { font-size:14px; line-height:1.4; margin-bottom:17px; }
      .dr-amb-card { width:96%; gap:8px; padding:9px 10px; flex-wrap:wrap; }
      .dr-amb-icon { width:36px; height:36px; }
      .dr-amb-wordmark { font-size:15px; }
      .dr-amb-description { margin-top:2px; font-size:11px; }
      .dr-amb-button { width:auto; flex:none; min-height:44px; padding:0 10px; font-size:12px; }
      .dr-amb-or { margin-top:12px; }
      .dr-amb-module { margin-bottom:12px; }
      .dr-compose-heading { min-height:36px; padding:6px 12px; font-size:10px; }
      .dr-compose-window .dr-contact-field { height:45px; }
      .dr-compose-window .dr-contact-field-icon { flex-basis:43px; }
      .dr-compose-window .dr-contact-toolbar { padding:2px 5px; }
      .dr-compose-window .dr-contact-message-wrap { min-height:clamp(95px,17dvh,150px); padding:12px; gap:10px; }
      .dr-compose-window .dr-contact-message { min-height:clamp(70px,calc(17dvh - 24px),126px); }
      .dr-contact-footer { margin-top:13px; }
      .dr-contact-monogram { width:49px; }
      .dr-contact-submit { min-height:44px; }
    }
    @media(max-width:760px) {
:where(.dr-contact-overlay.dr-contact-short) .dr-contact-dialog { padding-top:24px; }
:where(.dr-contact-overlay.dr-contact-short) .dr-contact-intro { margin-bottom:12px; }
:where(.dr-contact-overlay.dr-contact-short) .dr-amb-card { padding:7px 9px; gap:5px 8px; }
:where(.dr-contact-overlay.dr-contact-short) .dr-amb-module { margin-bottom:9px; }
:where(.dr-contact-overlay.dr-contact-short) .dr-amb-or { margin-top:9px; }
:where(.dr-contact-overlay.dr-contact-short) .dr-compose-window .dr-contact-message-wrap { min-height:94px; }
:where(.dr-contact-overlay.dr-contact-short) .dr-compose-window .dr-contact-message { min-height:70px; } 
}


    /* Final correspondence spacing and elevation */
    .dr-amb-card { box-shadow:0 2px 4px rgba(81,70,62,.05),0 8px 20px rgba(81,70,62,.08); }
    .dr-amb-module { margin:0 0 15px; }
    .dr-amb-or { width:100%; margin:15px 0 0; }
    .dr-contact-dialog:has(.dr-amb-module) .dr-contact-intro { margin-bottom:22px; }
    @media(max-width:760px) {
      .dr-contact-dialog:has(.dr-amb-module) .dr-contact-intro { margin-bottom:18px; }
      .dr-amb-module { margin-bottom:12px; }
      .dr-amb-or { margin-top:12px; }
      .dr-contact-dialog { min-height:0; overflow-y:auto; }
      .dr-amb-button { box-sizing:border-box; }
    }
    @media(min-width:761px) and (max-height:740px) {
      .dr-contact-dialog:has(.dr-amb-module) .dr-contact-intro { margin-bottom:12px; }
      .dr-amb-module { margin-bottom:9px; }
      .dr-amb-or { margin-top:9px; }
    }
@media(max-width:760px) {
:where(.dr-contact-overlay.dr-contact-short) .dr-contact-dialog:has(.dr-amb-module) .dr-contact-intro { margin-bottom:12px; }
:where(.dr-contact-overlay.dr-contact-short) .dr-amb-module { margin-bottom:9px; }
:where(.dr-contact-overlay.dr-contact-short) .dr-amb-or { margin-top:9px; }
    
}

  
    /* Refined type hierarchy and empty-field affordance */
    .dr-contact-dialog .dr-contact-title { font-size:clamp(36px,4.5vw,49px); line-height:1.12; }
    .dr-contact-dialog .dr-contact-intro { font-size:16px; line-height:1.48; }
    .dr-compose-window .dr-contact-field input::placeholder { color:#8b8177; -webkit-text-fill-color:#8b8177; opacity:1; }
    .dr-compose-window .dr-contact-message:empty::before { color:#8b8177; opacity:1; }
    .dr-compose-window .dr-contact-message { color:#5c524b; }
    .dr-compose-window .dr-contact-field input:focus::placeholder { color:#978b80; -webkit-text-fill-color:#978b80; }
    .dr-amb-wordmark { letter-spacing:.045em; }
    @media(max-width:760px) {
      .dr-contact-dialog .dr-contact-title { font-size:clamp(32px,8.4vw,41px); gap:11px; }
      .dr-contact-dialog .dr-contact-eyebrow { font-size:9px; letter-spacing:.22em; }
      .dr-contact-dialog .dr-contact-intro { font-size:14px; line-height:1.48; }
      .dr-compose-window .dr-contact-message,.dr-compose-window .dr-contact-message:focus { font-size:16px !important; }
      .dr-compose-heading { letter-spacing:.13em; }
      .dr-amb-description { font-size:11px; }
      .dr-amb-wordmark { font-size:14px; }
    }
    @media(max-width:760px) {
:where(.dr-contact-overlay.dr-contact-short) .dr-contact-dialog .dr-contact-title { font-size:clamp(30px,7.8vw,37px); }
:where(.dr-contact-overlay.dr-contact-short) .dr-contact-dialog .dr-contact-intro { font-size:13.5px; }
    
}


    /* Final typography and width-aware correspondence layout */
    .dr-amb-module { container-type:inline-size; margin-bottom:17px; }
    .dr-amb-card { display:flex; flex-wrap:wrap; justify-content:center; gap:9px 12px; }
    .dr-amb-brand { display:flex; align-items:center; gap:10px; flex:1 1 182px; min-width:0; }
    .dr-amb-identity { flex:0 1 auto; min-width:0; }
    .dr-amb-button { flex:0 0 auto; width:auto; max-width:100%; min-height:44px; box-sizing:border-box; padding:0 14px; }
    .dr-amb-or { margin-top:17px; }
    .dr-compose-heading { font-size:10px; letter-spacing:.14em; }
    .dr-compose-window .dr-contact-field input::placeholder,
    .dr-compose-window .dr-contact-field input:focus::placeholder { color:#8a7e74; -webkit-text-fill-color:#8a7e74; opacity:1; }
    .dr-compose-window .dr-contact-message:empty::before { color:#8a7e74; opacity:1; }
    .dr-compose-window .dr-contact-field input, .dr-compose-window .dr-contact-message { color:#51463e; -webkit-text-fill-color:#51463e; }
    .dr-compose-window .dr-contact-message:empty::before { -webkit-text-fill-color:#8a7e74; }
    .dr-compose-window .dr-contact-field-icon svg, .dr-compose-window .dr-contact-message-icon svg { opacity:.9; }
    @media(max-width:760px) {
      .dr-contact-dialog .dr-contact-title { font-size:clamp(30px,8vw,39px); }
      .dr-contact-dialog .dr-contact-intro { font-size:14px; line-height:1.5; }
      .dr-amb-brand { flex-basis:176px; gap:8px; }
      .dr-amb-button { font-size:12px; padding:0 12px; }
      .dr-amb-card { width:96%; gap:9px; }
      .dr-amb-wordmark { font-size:14px; letter-spacing:.04em; }
      .dr-amb-description { font-size:10.5px; }
      .dr-amb-module { margin-bottom:14px; }
      .dr-amb-or { margin-top:14px; }
      .dr-compose-heading { font-size:9.5px; letter-spacing:.13em; }
      .dr-compose-window .dr-contact-field input, .dr-compose-window .dr-contact-message { font-size:16px !important; }
    }
    @media(min-width:761px) and (max-height:740px) {
      .dr-amb-or { margin-top:11px; }
      .dr-amb-module { margin-bottom:11px; }
    }
@media(max-width:760px) {
:where(.dr-contact-overlay.dr-contact-short) .dr-amb-or { margin-top:11px; }
:where(.dr-contact-overlay.dr-contact-short) .dr-amb-module { margin-bottom:11px; }
    
}


    /* Final placeholder hierarchy: preserve 16px editable text on iOS. */
    .dr-contact-dialog .dr-compose-window .dr-contact-field input::placeholder,
    .dr-contact-dialog .dr-compose-window .dr-contact-message:empty::before {
      color:#8e8983 !important; -webkit-text-fill-color:#8e8983 !important;
      opacity:1 !important; font-size:14px !important; font-weight:400; font-style:normal !important;
    }
    .dr-contact-dialog .dr-compose-window .dr-contact-field input:focus::placeholder {
      color:#8e8983 !important; -webkit-text-fill-color:#8e8983 !important;
    }
    .dr-contact-dialog .dr-compose-window .dr-contact-field-icon svg,
    .dr-contact-dialog .dr-compose-window .dr-contact-message-wrap > svg {
      width:18px; height:18px; opacity:.78;
    }
    .dr-contact-dialog .dr-compose-window .dr-contact-toolbar button { font-size:17px; }
    .dr-contact-dialog .dr-compose-window .dr-contact-toolbar button svg { width:17px; height:17px; }
    .dr-contact-dialog .dr-compose-heading { font-size:9px; letter-spacing:.14em; }
    @media(max-width:760px) {
      .dr-contact-dialog .dr-contact-intro { font-size:13px; line-height:1.5; }
      .dr-contact-dialog .dr-compose-window .dr-contact-field input,
      .dr-contact-dialog .dr-compose-window .dr-contact-message { font-size:16px !important; }
    }

    /* Cross-engine normalization: scoped to correspondence, never the rest of the site. */
    @font-face { font-family:"DR Contact Avenir"; src:url('/AvenirNext-Regular.woff2') format('woff2'); font-style:normal; font-weight:400; font-display:swap; }
    @font-face { font-family:"DR Contact Didot"; src:url('/Didot.woff2') format('woff2'); font-style:normal; font-weight:400; font-display:swap; }
    .dr-contact-overlay, .dr-contact-overlay * { -webkit-text-size-adjust:100%; text-size-adjust:100%; }
    .dr-contact-dialog .dr-contact-title { font-family:"DR Contact Didot",Didot,Georgia,serif; }
    .dr-contact-dialog .dr-contact-eyebrow,
    .dr-contact-dialog .dr-compose-heading,
    .dr-contact-dialog .dr-contact-field input,
    .dr-contact-dialog .dr-contact-message,
    .dr-contact-dialog .dr-contact-submit,
    .dr-contact-dialog .dr-amb-or { font-family:"DR Contact Avenir","Avenir Next",Arial,sans-serif; }
    .dr-contact-dialog .dr-compose-window .dr-contact-field input,
    .dr-contact-dialog .dr-compose-window .dr-contact-message { font-size:16px !important; line-height:1.45; font-weight:400; letter-spacing:normal; }
    .dr-contact-dialog .dr-compose-window .dr-contact-field input::placeholder,
    .dr-contact-dialog .dr-compose-window .dr-contact-message:empty::before { font-family:inherit; font-size:14px !important; line-height:1.45; font-weight:400; font-style:normal; letter-spacing:normal; color:#8e8983 !important; -webkit-text-fill-color:#8e8983 !important; opacity:1; }
    .dr-contact-dialog .dr-compose-window .dr-contact-pencil svg { width:18px; height:18px; opacity:.78; }
    /* One deterministic layout; no implicit flex wrap before the breakpoint. */
    .dr-contact-dialog .dr-amb-module { container-name:dr-correspondence; container-type:inline-size; }
    .dr-contact-dialog .dr-amb-card { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:9px 12px; }
    .dr-contact-dialog .dr-amb-brand { min-width:0; justify-content:flex-start; }
    .dr-contact-dialog .dr-amb-identity { min-width:0; }
    .dr-contact-dialog .dr-amb-button { width:auto; min-width:0; max-width:100%; justify-self:end; min-height:44px; }
    .dr-contact-dialog .dr-amb-wordmark { white-space:normal; overflow-wrap:normal; }
    @media(max-width:440px) {
      .dr-contact-dialog .dr-amb-card { grid-template-columns:minmax(0,1fr); }
      .dr-contact-dialog .dr-amb-brand { justify-content:center; }
      .dr-contact-dialog .dr-amb-button { width:70%; min-width:min(150px,100%); justify-self:center; }
    }
    @supports (container-type:inline-size) {
      .dr-contact-dialog .dr-amb-card { grid-template-columns:minmax(0,1fr) auto; }
      .dr-contact-dialog .dr-amb-brand { justify-content:flex-start; }
      .dr-contact-dialog .dr-amb-button { width:auto; min-width:0; justify-self:end; }
      @container dr-correspondence (max-width:400px) {
        .dr-contact-dialog .dr-amb-card { grid-template-columns:minmax(0,1fr); }
        .dr-contact-dialog .dr-amb-brand { justify-content:center; }
        .dr-contact-dialog .dr-amb-button { width:70%; min-width:min(150px,100%); justify-self:center; }
      }
    }
    @media(max-width:760px) {
      .dr-contact-dialog .dr-contact-title { font-size:clamp(30px,8vw,39px); line-height:1.12; }
      .dr-contact-dialog .dr-contact-intro { font-size:13px; line-height:1.5; }
      .dr-contact-dialog .dr-compose-window .dr-contact-field { height:44px; }
      .dr-contact-dialog .dr-compose-heading { font-size:9px; }
      .dr-contact-dialog .dr-contact-footer { margin-bottom:2px; }
      .dr-contact-dialog { padding-bottom:17px; }
    }
    @media(max-width:760px) {
:where(.dr-contact-overlay.dr-contact-short) .dr-contact-dialog .dr-compose-window .dr-contact-message-wrap { min-height:90px; }
:where(.dr-contact-overlay.dr-contact-short) .dr-contact-dialog .dr-compose-window .dr-contact-message { min-height:64px; }
    
}


    /* Keyboard-safe shell: the backdrop stays full-screen; only the form content scrolls. */
    .dr-contact-scroll { display:contents; }
    .dr-contact-dialog .dr-compose-window .dr-contact-field input,
    .dr-contact-dialog .dr-compose-window .dr-contact-message { caret-color:#8b786b; }
    @media (max-width:760px), (hover:none) and (pointer:coarse) {
      .dr-contact-overlay { position:fixed; inset:0; width:100%; height:100%; max-width:none; padding:0; overflow:hidden; display:block; }
      .dr-contact-overlay .dr-contact-dialog {
        position:absolute; top:calc(var(--dr-viewport-top, 0px) + 8px);
        left:calc(var(--dr-viewport-left, 0px) + (var(--dr-viewport-width, 100vw) - min(636px, calc(var(--dr-viewport-width, 100vw) - 16px))) / 2);
        width:min(636px, calc(var(--dr-viewport-width, 100vw) - 16px));
        max-width:min(636px, calc(var(--dr-viewport-width, 100vw) - 16px));
        max-height:calc(var(--dr-viewport-height, 100vh) - 16px);
        display:flex; flex-direction:column; min-height:0; padding:0;
        overflow:hidden; overscroll-behavior:contain;
      }
      .dr-contact-scroll { display:block; flex:0 1 auto; min-height:0; min-width:0; overflow-x:hidden; overflow-y:auto; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; padding:29px 17px 19px; box-sizing:border-box; scroll-padding:44px 0 22px; }
      .dr-contact-dialog .dr-contact-close { z-index:5; top:5px; right:6px; width:44px; height:44px; padding:0; display:grid; place-items:center; border-radius:4px; background:#fbf8f2; }
      .dr-contact-dialog.is-confirming .dr-contact-close { display:none; }
      .dr-contact-dialog .dr-compose-window .dr-contact-field input::placeholder,
      .dr-contact-dialog .dr-compose-window .dr-contact-field input:focus::placeholder,
      .dr-contact-dialog .dr-compose-window .dr-contact-message:empty::before { font-size:13px !important; font-style:normal !important; font-weight:400; }
      .dr-contact-dialog .dr-compose-window .dr-contact-field input,
      .dr-contact-dialog .dr-compose-window .dr-contact-field input:focus,
      .dr-contact-dialog .dr-compose-window .dr-contact-message,
      .dr-contact-dialog .dr-compose-window .dr-contact-message:focus { font-size:16px !important; }

      .dr-contact-dialog .dr-contact-message { -webkit-text-size-adjust:100%; text-size-adjust:100%; }

    }

    /* Private Clientele identity — scoped, decorative seal (not an Apple certification). */
    .dr-contact-dialog .dr-amb-wordmark { display:flex; align-items:center; gap:.28em; width:max-content; max-width:100%; font-size:16px; letter-spacing:.04em; line-height:1.2; white-space:nowrap; }
    .dr-contact-dialog .dr-amb-heart { flex:none; margin:0; font-size:.86em; line-height:1; }
    .dr-contact-dialog .dr-amb-name { white-space:nowrap; }
    .dr-contact-dialog .dr-amb-seal { display:block; width:13px; height:13px; flex:none; color:#9d8873; }
    .dr-contact-dialog .dr-amb-description { font-size:11px; line-height:1.35; margin-top:3px; overflow-wrap:normal; }
    @media(max-width:760px) {
      .dr-contact-dialog .dr-amb-wordmark { font-size:14px; letter-spacing:.035em; }
      .dr-contact-dialog .dr-amb-seal { width:12px; height:12px; }
      .dr-contact-dialog .dr-amb-description { font-size:10.5px; }
    }
    /* The longer subtitle needs adequate space before the horizontal layout is used. */
    @media(max-width:520px) {
      .dr-contact-dialog .dr-amb-card { grid-template-columns:minmax(0,1fr); }
      .dr-contact-dialog .dr-amb-brand { justify-content:center; }
      .dr-contact-dialog .dr-amb-button { width:70%; min-width:min(150px,100%); justify-self:center; }
    }
    @supports (container-type:inline-size) {
      @container dr-correspondence (max-width:465px) {
        .dr-contact-dialog .dr-amb-card { grid-template-columns:minmax(0,1fr); }
        .dr-contact-dialog .dr-amb-brand { justify-content:center; }
        .dr-contact-dialog .dr-amb-button { width:70%; min-width:min(150px,100%); justify-self:center; }
      }
    }

    /* One native link across the entire card; no nested interactive elements. */
    .dr-contact-dialog a.dr-amb-card { color:inherit; text-decoration:none !important; cursor:pointer; -webkit-tap-highlight-color:rgba(157,136,115,.14); }
    .dr-contact-dialog a.dr-amb-card:focus-visible { outline:2px solid #9d8873; outline-offset:3px; }
    .dr-contact-dialog .dr-amb-card .dr-amb-button { pointer-events:none; }
    .dr-contact-dialog .dr-amb-description { white-space:normal; overflow-wrap:break-word; }
    @media(max-width:360px) {
      .dr-contact-dialog .dr-amb-brand { flex-wrap:wrap; justify-content:center; text-align:center; }
      .dr-contact-dialog .dr-amb-wordmark { font-size:13px; justify-content:center; margin-inline:auto; }
    }

    /* Approved correspondence appearance — no runtime changes. */
.dr-contact-dialog{--dr-compose-taupe:#142638}.dr-contact-dialog .dr-contact-title,.dr-contact-dialog .dr-contact-ornament{color:#9d8875!important;background:none!important;-webkit-text-fill-color:#9d8875!important}.dr-contact-dialog .dr-compose-window{border:1px solid #c6ac83}.dr-contact-dialog .dr-compose-heading{background:#142638;color:#fffefa;border-bottom:1px solid #c6ac83}.dr-contact-dialog .dr-compose-heading svg{color:#c6ac83}.dr-contact-dialog .dr-contact-submit{background:#142638;color:#fffefa;border:1px solid #c6ac83}.dr-contact-dialog .dr-contact-submit:hover{background:#213345}.dr-contact-dialog .dr-contact-arrow{color:#c6ac83}.dr-contact-dialog .dr-contact-monogram{opacity:1}.dr-contact-dialog .dr-compose-window .dr-contact-field:focus-within{box-shadow:inset 2px 0 #c6ac83}.dr-contact-dialog .dr-compose-window .dr-contact-editor:focus-within{box-shadow:inset 0 0 0 1px #c6ac83}
/* Approved badge refinement */
.dr-contact-dialog .dr-amb-button { background:#9d8875; gap:9px; min-height:48px; padding:5px 13px; border-radius:8px; color:#fbf8f2 !important; }
.dr-contact-dialog .dr-amb-button svg { width:29px; height:33px; flex:none; }
.dr-amb-badge-label { display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:1px; font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif; }
.dr-amb-badge-open { font-size:10px; font-weight:400; line-height:1.05; }
.dr-amb-badge-messages { font-size:18px; font-weight:500; letter-spacing:-.035em; line-height:1.08; }

/* Apple badge typography only: native San Francisco on Apple devices. */
.dr-amb-badge-label { font-family: "SF Pro", -apple-system, BlinkMacSystemFont, system-ui, sans-serif !important; font-synthesis: none; }
.dr-amb-badge-open { font-family: "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif !important; font-weight: 400; letter-spacing: 0; }
.dr-amb-badge-messages { font-family: "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif !important; font-weight: 500; letter-spacing: -.025em; }

/* Subtle external elevation. */
.dr-contact-dialog .dr-amb-button {
  background: #9d8875;
  border: 1px solid #9d8875;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.13);
  color: #fbf8f2 !important;
}

/* Badge alignment: slightly inset the badge on horizontal cards only. */
@media (min-width:521px) {
  .dr-contact-dialog .dr-amb-button { margin-inline-end: 12px; }
}
@supports (container-type:inline-size) {
  .dr-contact-dialog .dr-amb-button { margin-inline-end: 0; }
  @container dr-correspondence (min-width:466px) {
    .dr-contact-dialog .dr-amb-button { margin-inline-end: 12px; }
  }
}

/* Only the decorative seal is black; original brand lettering is unchanged. */
.dr-contact-dialog .dr-amb-seal { color:#000000 !important; -webkit-text-fill-color:#000000 !important; }
.dr-contact-dialog .dr-amb-seal path:first-child { fill:#000000 !important; }
.dr-contact-dialog .dr-amb-seal path:last-child { stroke:#FFFFFF !important; }

/* Canonical shared-header wordmark color */
.dr-contact-dialog .dr-amb-name { color:#4E443D; font-weight:400; }
.dr-contact-dialog .dr-amb-description { color:#6C6161; }

.dr-contact-dialog .dr-amb-heart { color:#9d8875; }
.dr-contact-dialog .dr-amb-name { font-family:"DR Contact Didot",Didot,Georgia,serif; }
.dr-contact-dialog .dr-amb-description { font-family:"DR Contact Avenir","Avenir Next",Avenir,"Helvetica Neue",Arial,sans-serif; }



/* Stable correspondence composition — approved preview proportions. */

@media (min-width:761px) {
 .dr-contact-dialog .dr-amb-button { margin-inline-end:24px; }
}
@media (max-width:760px) {
 .dr-contact-overlay .dr-contact-dialog { top:8px; left:0; right:0; margin-inline:auto; width:min(636px,calc(var(--dr-viewport-width, 100%) - 16px)); max-width:none; transform:none !important; max-height:calc(var(--dr-viewport-height, 100vh) - 16px); max-height:calc(var(--dr-viewport-height, 100svh) - 16px); }
 .dr-contact-overlay .dr-contact-scroll { overflow-y:auto; flex:0 1 auto; overflow-anchor:none; }
 .dr-contact-dialog .dr-amb-card { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; width:100%; max-width:100%; padding:11px 12px; gap:9px; border-radius:7px; box-shadow:inset 0 1px 0 #ffffffaa,0 2px 4px #51463e18,0 7px 16px #51463e1c; }
 .dr-contact-dialog .dr-amb-brand { display:flex; flex-wrap:nowrap; justify-content:flex-start; text-align:left; gap:7px; min-width:0; }
 .dr-contact-dialog .dr-amb-icon { width:30px; height:30px; flex:none; }
 .dr-contact-dialog .dr-amb-wordmark { font-size:12px; letter-spacing:.015em; justify-content:flex-start; margin:0; gap:3px; white-space:normal; width:auto; }
 .dr-contact-dialog .dr-amb-name { white-space:normal; overflow-wrap:normal; }
 .dr-contact-dialog .dr-amb-seal { width:11px; height:11px; }
 .dr-contact-dialog .dr-amb-description { font-size:11px; line-height:1.28; margin-top:3px; }
 .dr-contact-dialog .dr-amb-button { width:auto; min-width:0; min-height:48px; padding:5px 10px; gap:6px; justify-self:end; margin:0 3px 0 0; box-shadow:0 2px 4px #00000025,0 4px 9px #00000012; }
 .dr-contact-dialog .dr-amb-button svg { width:25px; height:29px; }
 .dr-contact-dialog .dr-amb-badge-open { font-size:10px; }
 .dr-contact-dialog .dr-amb-badge-messages { font-size:16px; }
 .dr-contact-dialog .dr-compose-window .dr-contact-field input, .dr-contact-dialog .dr-compose-window .dr-contact-message { font-size:16px !important; }
}
@media(max-width:370px) {
 .dr-contact-dialog .dr-amb-card { padding:9px 8px; gap:6px; }
 .dr-contact-dialog .dr-amb-icon { width:24px; height:24px; }
 .dr-contact-dialog .dr-amb-brand { gap:4px; }
 .dr-contact-dialog .dr-amb-wordmark { font-size:11px; gap:2px; }
 .dr-contact-dialog .dr-amb-description { font-size:10px; }
 .dr-contact-dialog .dr-amb-button { padding:5px 7px; gap:5px; margin-right:1px; }
 .dr-contact-dialog .dr-amb-button svg { width:20px; height:25px; }
 .dr-contact-dialog .dr-amb-badge-messages { font-size:13px; }
}

@media (max-width:760px), (hover:none) and (pointer:coarse) {
 .dr-contact-overlay { height:100%; height:100svh; }
 .dr-contact-dialog .dr-compose-window .dr-contact-message-wrap { min-height:var(--dr-stable-wrap-height, clamp(95px,17svh,150px)); }
 .dr-contact-dialog .dr-compose-window .dr-contact-message { min-height:var(--dr-stable-message-height, clamp(70px,calc(17svh - 24px),126px)); }
 .dr-contact-dialog .dr-contact-scroll { overflow-anchor:none; }
 .dr-contact-dialog .dr-compose-window .dr-contact-field input, .dr-contact-dialog .dr-compose-window .dr-contact-message { font-size:16px !important; }
}


/* Final agreed alignment: the brand occupies its own intrinsic column;
   the badge is centered in the remaining space, not pinned to an edge. */
.dr-contact-dialog .dr-amb-card { grid-template-columns:minmax(0,max-content) minmax(max-content,1fr); }
.dr-contact-dialog .dr-amb-card .dr-amb-button { justify-self:center; align-self:center; margin-inline:0; width:auto; min-width:0; }
.dr-contact-dialog .dr-amb-card .dr-amb-brand { justify-content:flex-start; }
@media (max-width:760px), (hover:none) and (pointer:coarse) {
 .dr-contact-overlay .dr-contact-dialog { top:8px; left:0; right:0; margin-inline:auto; width:min(636px,calc(var(--dr-viewport-width,100%) - 16px)); max-width:none; transform:none !important; }
 .dr-contact-overlay .dr-contact-scroll { min-width:0; overflow-x:hidden; overflow-y:auto; }
 .dr-contact-dialog .dr-amb-card { grid-template-columns:minmax(0,52%) minmax(max-content,1fr); }
 .dr-contact-dialog .dr-amb-card .dr-amb-brand { flex-wrap:nowrap; text-align:left; }
 .dr-contact-dialog .dr-amb-card .dr-amb-wordmark { justify-content:flex-start; margin-inline:0; }
 .dr-contact-dialog .dr-amb-card .dr-amb-name { min-width:0; white-space:normal; overflow-wrap:normal; }
 .dr-contact-dialog .dr-compose-window .dr-contact-field input,
 .dr-contact-dialog .dr-compose-window .dr-contact-field input:focus,
 .dr-contact-dialog .dr-compose-window .dr-contact-message,
 .dr-contact-dialog .dr-compose-window .dr-contact-message:focus { font-size:16px !important; }
}


/* Final mobile composition: one centered group, no flexible spacer between identity and badge. */
@media (max-width:760px), (hover:none) and (pointer:coarse) {
 .dr-contact-dialog .dr-amb-card { grid-template-columns:max-content minmax(0,1fr); justify-content:stretch; column-gap:.75rem; padding-inline:10px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-brand { min-width:0; gap:6px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-icon { width:32px; height:32px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-wordmark { font-size:13px; white-space:nowrap; letter-spacing:.015em; }
 .dr-contact-dialog .dr-amb-card .dr-amb-name { white-space:nowrap; }
 .dr-contact-dialog .dr-amb-card .dr-amb-description { font-size:11px; line-height:1.2; white-space:nowrap; }
 .dr-contact-dialog .dr-amb-card .dr-amb-description .dr-amb-clientele { display:block; white-space:nowrap; }
 .dr-contact-dialog .dr-amb-card .dr-amb-button { margin:0; justify-self:center; width:94%; max-width:10rem; min-width:0; box-sizing:border-box; justify-content:center; }
 .dr-contact-overlay .dr-contact-dialog { max-height:calc(var(--dr-viewport-height,100svh) - 16px); -webkit-text-size-adjust:100%; text-size-adjust:100%; }
 /* Keyboard reduces the visible scrollport, never the horizontal layout. */
 .dr-contact-overlay .dr-contact-dialog { max-height:calc(var(--dr-keyboard-visible-height,var(--dr-viewport-height,100svh)) - 16px); }
 .dr-contact-overlay .dr-contact-scroll { max-height:none; min-height:0; overflow-x:hidden; overflow-y:auto; scroll-padding:12px 0 24px; overscroll-behavior-x:none; touch-action:pan-y pinch-zoom; }
 .dr-contact-overlay .dr-contact-scroll::after { content:none; }
 .dr-contact-overlay { overscroll-behavior-x:none; }
 .dr-contact-dialog .dr-compose-window .dr-contact-field input,
 .dr-contact-dialog .dr-compose-window .dr-contact-field input:focus,
 .dr-contact-dialog .dr-compose-window .dr-contact-message,
 .dr-contact-dialog .dr-compose-window .dr-contact-message:focus { font-size:17px !important; -webkit-text-size-adjust:100%; text-size-adjust:100%; }
}
@media (max-width:380px) {
 .dr-contact-dialog .dr-amb-card { column-gap:.625rem; padding-inline:7px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-icon { width:24px; height:24px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-brand { gap:4px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-wordmark { font-size:11px; gap:2px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-description { font-size:10px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-button { padding-inline:7px; gap:5px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-button svg { width:20px; height:25px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-badge-messages { font-size:13px; }
}
@media (max-width:340px) {
 .dr-contact-dialog .dr-amb-card { column-gap:.375rem; padding-inline:5px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-icon { width:22px; height:22px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-wordmark { font-size:10px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-description { font-size:9px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-button { padding-inline:5px; gap:3px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-button svg { width:18px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-badge-messages { font-size:12px; }
}


/* Mobile only — centered signature, stacked identity and compact action. */
@media (max-width:760px), (hover:none) and (pointer:coarse) {
 .dr-contact-dialog .dr-amb-card { grid-template-columns:minmax(0,1fr); justify-items:center; row-gap:.65rem; column-gap:0; padding:.8rem .65rem; width:min(92%,19rem); max-width:100%; box-sizing:border-box; margin-inline:auto; }
 .dr-contact-dialog .dr-amb-card .dr-amb-brand { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.5rem; text-align:center; width:100%; }
 .dr-contact-dialog .dr-amb-card .dr-amb-icon { width:2.25rem; height:2.25rem; }
 .dr-contact-dialog .dr-amb-card .dr-amb-identity { flex:none; width:100%; min-width:0; }
 .dr-contact-dialog .dr-amb-card .dr-amb-wordmark { width:max-content; max-width:100%; justify-content:center; margin-inline:auto; font-size:1.125rem; letter-spacing:.035em; gap:.28em; }
 .dr-contact-dialog .dr-amb-card .dr-amb-seal { width:.8rem; height:.8rem; }
 .dr-contact-dialog .dr-amb-card .dr-amb-description { font-size:.75rem; line-height:1.35; white-space:normal; text-align:center; margin-top:.25rem; }
 .dr-contact-dialog .dr-amb-card .dr-amb-description .dr-amb-clientele { display:inline; white-space:nowrap; }
 .dr-contact-dialog .dr-amb-card .dr-amb-button { width:10rem; max-width:100%; min-width:0; min-height:48px; padding:.3rem .8rem; gap:.5rem; justify-self:center; margin:0; }
 .dr-contact-dialog .dr-amb-card .dr-amb-button svg { width:29px; height:33px; }
 .dr-contact-dialog .dr-amb-card .dr-amb-badge-messages { font-size:18px; }
}

/* Keep both badge lines left-aligned and indivisible. */
.dr-contact-dialog .dr-amb-badge-label {flex:none;align-items:flex-start;text-align:left;white-space:nowrap;}
.dr-contact-dialog .dr-amb-badge-open,.dr-contact-dialog .dr-amb-badge-messages {display:block;white-space:nowrap;overflow-wrap:normal;word-break:normal;text-align:left;}


/* Mobile correspondence: resize the single scrollport, not the website or its
   artwork. Maintain native touch gestures, including manual pinch zoom. */
@media (max-width:760px), (hover:none) and (pointer:coarse) {
 .dr-contact-overlay { height:var(--dr-viewport-shell-height,100%); }
 .dr-contact-overlay .dr-contact-dialog {
   top:calc(var(--dr-viewport-top,0px) + 8px);
   max-height:calc(var(--dr-viewport-height,100vh) - 16px);
   max-height:calc(var(--dr-viewport-height,100svh) - 16px);
 }
 .dr-contact-overlay .dr-contact-scroll {
   display:block; flex:0 1 auto; min-height:0;
   overflow-x:hidden; overflow-y:auto;
   scroll-padding:46px 0 24px; touch-action:auto;
 }
 .dr-contact-dialog .dr-compose-window .dr-contact-message * { font-size:inherit !important; }
 /* Avoid creating hidden secondary scrollports around editable content. */
 @supports (overflow:clip) {
   .dr-contact-overlay,
   .dr-contact-overlay .dr-contact-dialog,
   .dr-contact-overlay .dr-compose-window,
   .dr-contact-overlay .dr-contact-editor { overflow:clip; }
 }
}
  `;

  const styleElement =
    document.createElement("style");

  styleElement.textContent = styles;

  document.head.appendChild(styleElement);

  /* =========================================================
     HEADER — ENVELOPE BUTTON
     ========================================================= */

  const header =
    document.querySelector(".header");

  const location =
    document.querySelector(".header .location");

  // The editorial pages now provide the exact original control in HTML.
  // Retain this legacy creation path for any older page without that markup.
  if (header && location && !header.querySelector(".dr-contact-trigger")) {

    const headerGroup =
      document.createElement("div");

    headerGroup.className =
      "dr-contact-header";

    const headerButton =
      document.createElement("button");

    headerButton.type = "button";

    headerButton.className =
      "dr-contact-trigger";

    headerButton.setAttribute(
      "aria-label",
      "Get in touch"
    );

    headerButton.setAttribute(
      "data-dr-contact-open",
      ""
    );

    headerButton.setAttribute(
      "aria-haspopup",
      "dialog"
    );

    headerButton.innerHTML = `
      <span class="dr-contact-mail" aria-hidden="true">
        ${icons.envelope}
      </span>
    `;

    location.parentNode.insertBefore(
      headerGroup,
      location
    );

    headerGroup.appendChild(headerButton);
    headerGroup.appendChild(location);

  }

  /* =========================================================
     MODAL HTML
     ========================================================= */

  const overlay =
    document.createElement("div");

  overlay.className =
    "dr-contact-overlay";

  overlay.id =
    "dr-contact-overlay";

  overlay.setAttribute(
    "aria-hidden",
    "true"
  );

  overlay.innerHTML = `

    <section
      class="dr-contact-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dr-contact-title"
      tabindex="-1"
    >

      <button
        class="dr-contact-close"
        type="button"
        aria-label="Close contact form"
      >
        &times;
      </button>

      <div class="dr-contact-scroll">
      <div class="dr-contact-form-content">

        <div class="dr-contact-eyebrow">
          A MESSAGE TO DOMINIC
        </div>

        <h2
          class="dr-contact-title"
          id="dr-contact-title"
        >
          Get in Touch

          <span
            class="dr-contact-ornament"
            aria-hidden="true"
          >❧</span>
        </h2>

        <p class="dr-contact-intro">
          Whether it’s a question, a project, a recommendation,
          or simply a message to share — I’d love to hear from you.
        </p>


        ${showAppleMessages ? `
        <div class="dr-amb-module">
          <a class="dr-amb-card" href="/message/" aria-label="An Interactive Experience via Apple Messages — DOMINIC RYAN">
            <!-- Illustrative artwork for private preview; replace with approved Apple assets before activation. -->
            <div class="dr-amb-brand"><img class="dr-amb-icon" src="/messages-logo.png" alt="" aria-hidden="true" width="600" height="600">
            <div class="dr-amb-identity"><div class="dr-amb-wordmark"><span class="dr-amb-heart" aria-hidden="true">❧</span><span class="dr-amb-name">DOMINIC RYAN</span><svg class="dr-amb-seal" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 1.5 15.1 4l4-.1.9 3.9 2.5 3.2-2.5 3.2-.9 3.9-4-.1L12 20.5 8.9 18l-4 .1-.9-3.9L1.5 11 4 7.8l.9-3.9 4 .1Z"/><path d="m7.7 11 2.8 2.8 5.8-5.7" fill="none" stroke="#fbf8f2" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="dr-amb-description">An Interactive Experience <span class="dr-amb-clientele">via Apple Messages</span></div></div></div>
            <span class="dr-amb-button" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.05 12.54c.03 3.15 2.76 4.2 2.79 4.21-.02.07-.44 1.5-1.45 2.97-.87 1.27-1.78 2.54-3.2 2.57-1.4.03-1.85-.83-3.45-.83-1.59 0-2.09.8-3.42.86-1.37.05-2.42-1.38-3.3-2.65C3.22 17.08 1.84 12.2 3.7 9c.92-1.59 2.56-2.6 4.34-2.63 1.35-.03 2.63.91 3.45.91.82 0 2.36-1.13 3.98-.97.68.03 2.58.27 3.8 2.05-.1.06-2.27 1.32-2.24 4.18zM14.42 4.6c.73-.88 1.22-2.1 1.09-3.32-1.05.04-2.32.7-3.08 1.58-.68.78-1.28 2.03-1.12 3.23 1.17.09 2.38-.6 3.11-1.49z"/></svg><span class="dr-amb-badge-label"><span class="dr-amb-badge-open">Open in</span><span class="dr-amb-badge-messages">Messages</span></span></span>
          </a>
          <div class="dr-amb-or">OR</div>
        </div>` : ""}

        <form
          id="dr-contact-form"
          autocomplete="off"
          novalidate
        >

          <div class="dr-compose-window" role="group" aria-labelledby="dr-compose-title">
            <div class="dr-compose-heading" id="dr-compose-title"><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 28C11 19 18 12 28 3" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><path d="M10 21C7 15 12 7 28 3c-2 8-6 16-15 19l-3-1Z" fill="currentColor"/><path d="M11 21L26 5M14 17l-2-5m5 2-1-6m4 3 1-5m-7 12 6-1m-3-3 7-2" stroke="#142638" stroke-width="1.1" stroke-linecap="round"/><path d="M5 28l4-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span>WRITTEN CORRESPONDENCE</span></div>

          <!-- NAME -->

          <label class="dr-contact-field">

            <span
              class="dr-contact-field-icon"
              aria-hidden="true"
            >
              ${icons.person}
            </span>

            <input
              name="name"
              type="text"
              placeholder="Name"
              aria-label="Name"
              autocomplete="off"
              required
              maxlength="100"
            >

          </label>

          <!-- EMAIL -->

          <label class="dr-contact-field">

            <span
              class="dr-contact-field-icon"
              aria-hidden="true"
            >
              ${icons.envelope}
            </span>

            <input
              name="email"
              type="email"
              placeholder="Email"
              aria-label="Email"
              autocomplete="off"
              required
              maxlength="254"
            >

          </label>

          <!-- SUBJECT -->

          <label class="dr-contact-field">

            <span
              class="dr-contact-field-icon"
              aria-hidden="true"
            >
              ${icons.tag}
            </span>

            <input
              name="subject"
              type="text"
              placeholder="Subject"
              aria-label="Subject"
              autocomplete="off"
              required
              maxlength="200"
            >

          </label>



          <!-- MESSAGE EDITOR -->

          <div class="dr-contact-editor">

            <div
              class="dr-contact-toolbar"
              role="toolbar"
              aria-label="Message formatting"
            >

              <button
                type="button"
                data-format="bold"
                aria-label="Bold"
              >
                <strong>B</strong>
              </button>

              <button
                type="button"
                data-format="italic"
                aria-label="Italic"
              >
                <em>I</em>
              </button>

              <button
                type="button"
                data-format="underline"
                aria-label="Underline"
              >
                <u>U</u>
              </button>

              <span
                class="dr-contact-toolbar-separator"
                aria-hidden="true"
              ></span>

              <button
                type="button"
                data-format="list"
                aria-label="Bulleted list"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="19"
                  height="19"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/>
                  <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/>
                  <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/>

                  <path d="M9 6h11"/>
                  <path d="M9 12h11"/>
                  <path d="M9 18h11"/>
                </svg>
              </button>

              <button
                type="button"
                data-format="link"
                aria-label="Insert link"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="19"
                  height="19"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M10 13.5a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.9 5.53"/>
                  <path d="M14 10.5a5 5 0 0 0-7.07 0L4.81 12.62a5 5 0 0 0 7.07 7.07l1.22-1.22"/>
                </svg>
              </button>

            </div>

            <div class="dr-contact-message-wrap">

              <span
                class="dr-contact-pencil"
                aria-hidden="true"
              >
                ${icons.pencil}
              </span>

              <div
                id="dr-contact-message"
                class="dr-contact-message"
                contenteditable="true"
                role="textbox"
                aria-label="Your message"
                aria-multiline="true"
                data-placeholder="Write your message…"
                spellcheck="true"
              ></div>

            </div>

          </div>

          </div><!-- /.dr-compose-window -->

          <!-- FOOTER -->

          <div class="dr-contact-footer">

            <img
              class="dr-contact-monogram"
              src="/dr-reveals-removebg-preview.png"
              alt=""
              aria-hidden="true"
            >

            <button
              class="dr-contact-submit"
              type="submit"
            >

              <span>
                SEND MESSAGE
              </span>

              <span
                class="dr-contact-arrow"
                aria-hidden="true"
              >
                →
              </span>

            </button>

          </div>

          <div
            class="dr-contact-status"
            id="dr-contact-status"
            role="status"
            aria-live="polite"
          ></div>

        </form>

      </div>

      <!-- SUCCESS MESSAGE -->

      <div
        class="dr-contact-success"
        role="status"
      >

        <h3>
          Message Sent ❧
        </h3>

        <p>
          Thank you for reaching out.
          Your message has been received,
          and I look forward to connecting with you.
        </p>

      </div>

      <!-- DISCARD MESSAGE CONFIRMATION -->

      <div
        class="dr-contact-confirmation"
        role="group"
        aria-labelledby="dr-contact-confirm-title"
        aria-describedby="dr-contact-confirm-description"
      >

        <h3 id="dr-contact-confirm-title">
          Discard your message?
        </h3>

        <p id="dr-contact-confirm-description">
          Are you sure you want to leave?
          Your message hasn't been sent,
          and your changes will be lost.
        </p>

        <div class="dr-contact-confirmation-actions">

          <button
            class="dr-contact-keep"
            type="button"
          >
            KEEP WRITING
          </button>

          <button
            class="dr-contact-discard"
            type="button"
          >
            DISCARD MESSAGE
          </button>

        </div>

      </div>

      </div><!-- dr-contact-scroll -->
    </section>

  `;

  document.body.appendChild(overlay);

  /* =========================================================
     ELEMENT REFERENCES
     ========================================================= */

  const dialog =
    overlay.querySelector(".dr-contact-dialog");

  const closeButton =
    overlay.querySelector(".dr-contact-close");

  const form =
    overlay.querySelector("#dr-contact-form");

  const editor =
    overlay.querySelector("#dr-contact-message");

  const status =
    overlay.querySelector("#dr-contact-status");

  const submitButton =
    overlay.querySelector(".dr-contact-submit");

  const toolbar =
    overlay.querySelector(".dr-contact-toolbar");

  // Keep normal Tab navigation in the form; Alt+F10 enters the toolbar.
  const formatButtons = Array.from(toolbar.querySelectorAll("button[data-format]"));
  formatButtons.forEach(button => { button.tabIndex = -1; });
  editor.setAttribute("aria-keyshortcuts", "Alt+F10 Meta+B Control+B Meta+I Control+I Meta+U Control+U Meta+K Control+K");
  let toolbarRange = null;

  function returnToEditor() {
    editor.focus({preventScroll: true});
    if (toolbarRange && editor.contains(toolbarRange.commonAncestorContainer)) {
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(toolbarRange);
      }
    }
    toolbarRange = null;
  }

  const confirmation =
    overlay.querySelector(".dr-contact-confirmation");

  const keepWritingButton =
    overlay.querySelector(".dr-contact-keep");

  const discardMessageButton =
    overlay.querySelector(".dr-contact-discard");

  const formContent =
    overlay.querySelector(".dr-contact-form-content");

  const successContent =
    overlay.querySelector(".dr-contact-success");

  /* =========================================================
     AUTOCOMPLETE SUPPRESSION
     ========================================================= */

  form.setAttribute(
    "autocomplete",
    "off"
  );

  form
    .querySelectorAll("input")
    .forEach(input => {

      input.setAttribute(
        "autocomplete",
        "off"
      );

    });

  /* =========================================================
     STATE
     ========================================================= */

  let previousFocus = null;
  let previousFormFocus = null;

  let fieldScrollTimer = null;
  let fieldScrollFrame = null;

  let modalOpen = false;
  let confirmationOpen = false;
  let submissionSucceeded = false;

  let closeTimer = null;

  let savedScrollX = 0;
  let savedScrollY = 0;

  let previousBodyStyles = null;
  let previousHtmlOverflow = "";

  let previousDialogScroll = 0;

  /* =========================================================
     DETECT UNFINISHED MESSAGE
     ========================================================= */

  function hasUnfinishedMessage() {

    const name =
      form.elements.name.value.trim();

    const email =
      form.elements.email.value.trim();

    const subject =
      form.elements.subject.value.trim();

    const message =
      editor.textContent.trim();

    return Boolean(
      name ||
      email ||
      subject ||
      message
    );

  }

  /* =========================================================
     RESET CONTACT FORM
     ========================================================= */

  function resetContactForm() {

    form.reset();

    editor.innerHTML = "";

    status.textContent = "";

    status.classList.remove(
      "is-error"
    );

    submissionSucceeded = false;

  }

  /* =========================================================
     MOBILE — VIEWPORT MANAGEMENT
     ========================================================= */

  function isMobileContact() {
    return window.matchMedia("(max-width: 760px), (hover: none) and (pointer: coarse)").matches;
  }
  function getContactScrollPanel() {
    return isMobileContact() ? dialog.querySelector(".dr-contact-scroll") : dialog;
  }
  function getActiveContactField() {

    const active =
      document.activeElement;

    if (active === editor) {
      return editor;
    }

    if (
      active &&
      active.matches &&
      active.matches(
        ".dr-contact-field input"
      )
    ) {
      return active;
    }

    return null;

  }

  const contactViewport = window.createDRContactViewport({
    overlay, dialog, editor, isOpen: () => modalOpen,
    isConfirming: () => confirmationOpen, activeField: getActiveContactField,
    scrollPanel: getContactScrollPanel
  });
  function syncContactViewport() { contactViewport.sync(); }

  /* =========================================================
     PAGE SCROLL LOCK
     ========================================================= */

  function lockBackgroundScroll() {

    savedScrollX =
      window.scrollX ||
      window.pageXOffset ||
      0;

    savedScrollY =
      window.scrollY ||
      window.pageYOffset ||
      0;

    previousBodyStyles = {
      position:
        document.body.style.position,

      top:
        document.body.style.top,

      left:
        document.body.style.left,

      right:
        document.body.style.right,

      width:
        document.body.style.width,

      overflow:
        document.body.style.overflow
    };

    previousHtmlOverflow =
      document.documentElement.style.overflow;

    document.body.style.position =
      "fixed";

    document.body.style.top =
      `-${savedScrollY}px`;

    document.body.style.left =
      `-${savedScrollX}px`;

    document.body.style.right =
      "0";

    document.body.style.width =
      "100%";

    document.body.style.overflow =
      "hidden";

    document.documentElement.style.overflow =
      "hidden";

  }

  function restoreBackgroundScroll() {

    if (!previousBodyStyles) {
      return;
    }

    document.body.style.position =
      previousBodyStyles.position;

    document.body.style.top =
      previousBodyStyles.top;

    document.body.style.left =
      previousBodyStyles.left;

    document.body.style.right =
      previousBodyStyles.right;

    document.body.style.width =
      previousBodyStyles.width;

    document.body.style.overflow =
      previousBodyStyles.overflow;

    document.documentElement.style.overflow =
      previousHtmlOverflow;

    window.scrollTo({
      left: savedScrollX,
      top: savedScrollY,
      behavior: "instant"
    });

    previousBodyStyles = null;

  }

  /* =========================================================
     OPEN CONTACT MODAL
     ========================================================= */

  function openContact(event) {

    if (event) {
      event.preventDefault();
    }

    if (modalOpen) {
      return;
    }

    if (closeTimer !== null) {

      clearTimeout(
        closeTimer
      );

      closeTimer = null;

      /*
        If the previous close was interrupted,
        restore the previous scroll lock first.
      */

      restoreBackgroundScroll();

    }

    modalOpen = true;
    contactViewport.reset();
    // Warm the API without issuing or consuming a token.
    loadTurnstile().catch(() => {});

    previousFocus =
      document.activeElement;

    confirmationOpen = false;

    /*
      Every newly opened contact form begins
      with a blank message.
    */

    resetContactForm();

    dialog.classList.remove(
      "is-success",
      "is-confirming"
    );

    getContactScrollPanel().scrollTop = 0;

    lockBackgroundScroll();

    syncContactViewport();

    overlay.setAttribute(
      "aria-hidden",
      "false"
    );

    /*
      Force the hidden state to render before adding
      is-open. This keeps the entrance transition clean
      and independent from keyboard viewport changes.
    */

    void overlay.offsetWidth;

    requestAnimationFrame(() => {

      requestAnimationFrame(() => {

        if (modalOpen) {

          overlay.classList.add(
            "is-open"
          );

        }

      });

    });

    requestAnimationFrame(
      () => {

        if (modalOpen) {

          closeButton.focus({
            preventScroll: true
          });

        }

      }
    );

  }

  /* =========================================================
     SHOW DISCARD CONFIRMATION
     ========================================================= */

  function showDiscardConfirmation() {

    if (
      !modalOpen ||
      confirmationOpen ||
      submissionSucceeded
    ) {
      return;
    }

    confirmationOpen = true;

    previousFormFocus =
      document.activeElement;

    previousDialogScroll =
      getContactScrollPanel().scrollTop;

    /*
      Close the mobile keyboard before displaying
      the confirmation.
    */

    if (
      previousFormFocus &&
      overlay.contains(previousFormFocus) &&
      typeof previousFormFocus.blur === "function"
    ) {

      previousFormFocus.blur();

    }

    /*
      Temporarily hide the form without removing it.

      This preserves every field value and all
      rich-text formatting.
    */

    dialog.classList.add(
      "is-confirming"
    );

    formContent.setAttribute(
      "aria-hidden",
      "true"
    );

    confirmation.setAttribute(
      "role",
      "alertdialog"
    );

    getContactScrollPanel().scrollTop = 0;

    syncContactViewport();

    keepWritingButton.focus({
      preventScroll: true
    });

  }

  /* =========================================================
     KEEP WRITING
     ========================================================= */

  function keepWriting() {

    if (!confirmationOpen) {
      return;
    }

    confirmationOpen = false;

    dialog.classList.remove(
      "is-confirming"
    );

    formContent.removeAttribute(
      "aria-hidden"
    );

    confirmation.setAttribute(
      "role",
      "group"
    );

    /*
      Restore the form's previous scroll position.
    */

    getContactScrollPanel().scrollTop =
      previousDialogScroll;

    syncContactViewport();

    /*
      Return focus to the previous field.

      No form values or formatting are changed.
    */

    requestAnimationFrame(() => {

      if (
        !modalOpen ||
        confirmationOpen
      ) {
        return;
      }

      if (
        previousFormFocus &&
        previousFormFocus.isConnected &&
        typeof previousFormFocus.focus === "function"
      ) {

        previousFormFocus.focus({
          preventScroll: true
        });

      } else {

        closeButton.focus({
          preventScroll: true
        });

      }

    });

  }

  /* =========================================================
     DISCARD MESSAGE
     ========================================================= */

  function discardMessage() {

    if (!confirmationOpen) {
      return;
    }

    confirmationOpen = false;

    dialog.classList.remove(
      "is-confirming"
    );

    formContent.removeAttribute(
      "aria-hidden"
    );

    confirmation.setAttribute(
      "role",
      "group"
    );

    /*
      The visitor has explicitly chosen to
      discard their unfinished message.
    */

    resetContactForm();

    closeContact();

  }

  /* =========================================================
     REQUEST TO CLOSE CONTACT FORM
     ========================================================= */

  function requestContactClose() {

    if (!modalOpen) {
      return;
    }

    /*
      Do not dismiss the confirmation accidentally.
    */

    if (confirmationOpen) {
      return;
    }

    /*
      A successfully submitted message can
      close immediately.
    */

    if (submissionSucceeded) {

      closeContact();

      return;

    }

    /*
      Ask for confirmation whenever any field
      contains unsent information.
    */

    if (hasUnfinishedMessage()) {

      showDiscardConfirmation();

      return;

    }

    /*
      Empty forms close without interruption.
    */

    closeContact();

  }

  /* =========================================================
     CLOSE CONTACT MODAL
     ========================================================= */

  function closeContact() {

    if (!modalOpen) {
      return;
    }

    modalOpen = false;

    confirmationOpen = false;

    if (
      fieldScrollTimer !== null
    ) {

      clearTimeout(
        fieldScrollTimer
      );

      fieldScrollTimer = null;

    }

    if (
      fieldScrollFrame !== null
    ) {

      cancelAnimationFrame(
        fieldScrollFrame
      );

      fieldScrollFrame = null;

    }

    /*
      Blur any active form field first so the iPhone
      keyboard begins closing before the underlying page
      is restored.
    */

    const active =
      document.activeElement;

    if (
      active &&
      overlay.contains(active) &&
      typeof active.blur === "function"
    ) {

      active.blur();

    }

    overlay.classList.remove(
      "is-open"
    );

    overlay.setAttribute(
      "aria-hidden",
      "true"
    );

    /*
      Keep the page fixed until the closing transition
      finishes. Restoring the body too early is what can
      cause the underlying page to visibly jump.
    */

    closeTimer =
      window.setTimeout(
        () => {

          closeTimer = null;

          dialog.classList.remove(
            "is-confirming",
            "is-success"
          );

          formContent.removeAttribute(
            "aria-hidden"
          );

          confirmation.setAttribute(
            "role",
            "group"
          );

          /*
            Clear the closed form.

            There is no automatic draft storage.
          */

          resetContactForm();

          contactViewport.reset();
          restoreBackgroundScroll();

          if (
            previousFocus &&
            typeof previousFocus.focus === "function"
          ) {

            previousFocus.focus({
              preventScroll: true
            });

          }

          /*
            Safari can perform a late scroll adjustment
            when focus returns. Reassert the original
            coordinates on the next paint.
          */

          requestAnimationFrame(
            () => {

              window.scrollTo({
                left: savedScrollX,
                top: savedScrollY,
                behavior: "instant"
              });

            }
          );

        },
        400
      );

  }

  /* =========================================================
     OPEN BUTTONS
     ========================================================= */

  document
    .querySelectorAll(
      "[data-dr-contact-open]"
    )
    .forEach(
      trigger => {

        trigger.addEventListener(
          "click",
          openContact
        );

      }
    );

  /* =========================================================
     CLOSE BUTTON
     ========================================================= */

  closeButton.addEventListener(
    "click",
    requestContactClose
  );

  /* =========================================================
     BACKGROUND CLICK — CLOSE CONTACT FORM
     ========================================================= */

  overlay.addEventListener(
    "click",
    event => {

      /*
        Only respond when the visitor clicks directly
        on the blurred background.

        Clicks inside the contact form must not
        trigger the closing behavior.
      */

      if (event.target !== overlay) {
        return;
      }

      /*
        Do not allow background clicks to dismiss
        the discard confirmation.

        The visitor must explicitly choose
        KEEP WRITING or DISCARD MESSAGE.
      */

      if (confirmationOpen) {
        return;
      }

      /*
        Use the existing close-request function.

        This automatically handles:

        1. Empty form:
           Close immediately.

        2. Unfinished message:
           Display discard confirmation.

        3. Successfully submitted message:
           Close immediately.
      */

      requestContactClose();

    }
  );

  /* =========================================================
     CONFIRMATION BUTTONS
     ========================================================= */



  /* =========================================================
     CONFIRMATION BUTTONS
     ========================================================= */

  keepWritingButton.addEventListener(
    "click",
    keepWriting
  );

  discardMessageButton.addEventListener(
    "click",
    discardMessage
  );

 

  /* =========================================================
     KEYBOARD SUPPORT
     ========================================================= */

  document.addEventListener(
    "keydown",
    event => {

      if (!modalOpen) {
        return;
      }

      // Use the same formatting actions as the toolbar, only in the editor.
      if (!confirmationOpen && document.activeElement === editor &&
          (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey &&
          !event.isComposing) {
        const format = { b: "bold", i: "italic", u: "underline", k: "link" }[event.key.toLowerCase()];
        if (typeof format === "string") {
          event.preventDefault();
          if (!event.repeat) {
            const selection = window.getSelection();
            toolbarRange = selection && selection.rangeCount && editor.contains(selection.getRangeAt(0).commonAncestorContainer)
              ? selection.getRangeAt(0).cloneRange() : null;
            formatButtons.find(button => button.dataset.format === format)?.click();
          }
          return;
        }
      }

      if (event.altKey && event.key === "F10" && document.activeElement === editor && !confirmationOpen) {
        event.preventDefault();
        const selection = window.getSelection();
        toolbarRange = selection && selection.rangeCount && editor.contains(selection.getRangeAt(0).commonAncestorContainer)
          ? selection.getRangeAt(0).cloneRange() : null;
        formatButtons[0]?.focus({preventScroll: true});
        return;
      }
      if (toolbar.contains(document.activeElement) && !confirmationOpen) {
        const index = formatButtons.indexOf(document.activeElement);
        const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
        if (keys.includes(event.key)) {
          event.preventDefault();
          const next = event.key === "Home" ? 0 : event.key === "End" ? formatButtons.length - 1
            : (index + (event.key === "ArrowLeft" ? -1 : 1) + formatButtons.length) % formatButtons.length;
          formatButtons[next]?.focus({preventScroll: true});
          return;
        }
        if (event.key === "Escape" || event.key === "Tab") {
          event.preventDefault();
          returnToEditor();
          if (event.key === "Tab" && event.shiftKey) form.elements.subject.focus();
          return;
        }
      }

      /* ESCAPE */

      if (
        event.key === "Escape"
      ) {

        event.preventDefault();

        if (confirmationOpen) {

          /*
            Escape from the confirmation returns
            to the unfinished message.
          */

          keepWriting();

        } else {

          requestContactClose();

        }

        return;

      }

      /* TAB FOCUS MANAGEMENT */

      if (
        event.key === "Tab"
      ) {

        /*
          During confirmation, focus stays between
          Keep Writing and Discard Message.
        */

        if (!confirmationOpen && !dialog.classList.contains("is-success")) {
          const active = document.activeElement;
          const next = active === form.elements.subject && !event.shiftKey ? editor
            : active === editor && event.shiftKey ? form.elements.subject
            : active === editor && !event.shiftKey && !submitButton.disabled ? submitButton
            : active === submitButton && event.shiftKey ? editor : null;
          if (next) {
            event.preventDefault();
            next.focus();
            return;
          }
        }

        const selector = confirmationOpen
          ? ".dr-contact-confirmation button:not([disabled])"
          : 'button:not([disabled]), input:not([disabled]), [contenteditable="true"], a[href]';

        const focusable =
          Array.from(
            dialog.querySelectorAll(
              selector
            )
          ).filter(
            element =>
              element.getClientRects().length && element.tabIndex >= 0
          );

        if (
          !focusable.length
        ) {
          return;
        }

        const first =
          focusable[0];

        const last =
          focusable[
            focusable.length - 1
          ];

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {

          event.preventDefault();

          last.focus();

        }

        else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {

          event.preventDefault();

          first.focus();

        }

      }

    }
  );

  /* =========================================================
     RICH TEXT FORMATTING
     ========================================================= */

  toolbar.addEventListener(
    "mousedown",
    event => {

      if (
        event.target.closest(
          "button"
        )
      ) {

        event.preventDefault();

      }

    }
  );

  toolbar.addEventListener(
    "click",
    event => {

      const button =
        event.target.closest(
          "button[data-format]"
        );

      if (!button) {
        return;
      }

      const format =
        button.dataset.format;

      returnToEditor();

      if (
        format === "bold"
      ) {

        document.execCommand(
          "bold",
          false,
          null
        );

      }

      if (
        format === "italic"
      ) {

        document.execCommand(
          "italic",
          false,
          null
        );

      }

      if (
        format === "underline"
      ) {

        document.execCommand(
          "underline",
          false,
          null
        );

      }

      if (
        format === "list"
      ) {

        document.execCommand(
          "insertUnorderedList",
          false,
          null
        );

      }

      if (
        format === "link"
      ) {

        const url =
          window.prompt(
            "Enter a link beginning with https://"
          );

        if (url) {

          try {

            const parsed =
              new URL(
                url.trim()
              );

            if (
              parsed.protocol === "https:" ||
              parsed.protocol === "http:"
            ) {

              document.execCommand(
                "createLink",
                false,
                parsed.href
              );

            }

          }

          catch (_) {

            /* Invalid links are ignored. */

          }

        }

      }

    }
  );

  /* =========================================================
     SECURE CONTACT SUBMISSION
     ========================================================= */

  // Send a restricted formatting tree, never raw HTML.
  function contactRichText() {
    const allowed = new Set(["b", "strong", "i", "em", "u", "ul", "ol", "li", "p", "div", "br", "a"]);
    function visit(node, depth = 0) {
      if (node.nodeType === Node.TEXT_NODE) return [node.nodeValue || ""];
      if (node.nodeType !== Node.ELEMENT_NODE) return [];
      if (depth > 30) throw new Error("Message formatting is too complex.");
      const tag = node.localName.toLowerCase();
      if (["script", "style", "iframe", "object", "svg", "template"].includes(tag)) return [];
      let children = Array.from(node.childNodes).flatMap(child => visit(child, depth + 1));
      if (tag === "br") return [{t: "br"}];
      if (tag === "a") {
        children = [{t: "a", href: node.getAttribute("href") || "", c: children}];
      } else if (allowed.has(tag)) {
        children = [{t: tag, c: children}];
      }
      // Chromium and Safari can express editor formatting using inline spans.
      const style = node.style;
      if (style) {
        if (/^(bold|[6-9]00)$/.test(style.fontWeight)) children = [{t: "strong", c: children}];
        if (/^(italic|oblique)$/.test(style.fontStyle)) children = [{t: "em", c: children}];
        if (/\bunderline\b/.test(style.textDecorationLine || style.textDecoration)) children = [{t: "u", c: children}];
      }
      return children;
    }
    return Array.from(editor.childNodes).flatMap(node => visit(node));
  }

  // Preload verification when the form opens; obtain a fresh token on submit.
  const TURNSTILE_SITE_KEY = "0x4AAAAAAGjMj8SOlI5b0yDA";
  let turnstileLoading;
  let turnstileLoadAttempt = 0;

  function loadTurnstile() {
    if (turnstileLoading) return turnstileLoading;
    turnstileLoading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const callbackName = "drContactTurnstileLoaded" + (++turnstileLoadAttempt);
      let settled = false;
      const timer = setTimeout(fail, 15000);
      function cleanup() {
        clearTimeout(timer);
        delete window[callbackName];
        script.onerror = null;
      }
      function fail() {
        if (settled) return;
        settled = true;
        cleanup();
        script.remove();
        reject(new Error("Verification unavailable."));
      }
      window[callbackName] = () => {
        if (settled) return;
        const api = window.turnstile;
        if (!api || typeof api.render !== "function") return fail();
        settled = true;
        cleanup();
        resolve(api);
      };
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=" + callbackName;
      script.async = true;
      script.onerror = fail;
      document.head.appendChild(script);
    }).catch(error => {
      turnstileLoading = undefined;
      throw error;
    });
    return turnstileLoading;
  }

  async function getContactToken() {
    const api = await loadTurnstile();
    const container = document.createElement("div");
    form.appendChild(container);
    let widgetId;
    let timer;
    try {
      return await new Promise((resolve, reject) => {
        const fail = () => reject(new Error("Verification failed."));
        timer = setTimeout(fail, 30000);
        widgetId = api.render(container, {
          sitekey: TURNSTILE_SITE_KEY,
          execution: "execute",
          "response-field": false,
          retry: "auto",
          "retry-interval": 1000,
          callback: resolve,
          "error-callback": () => true,
          "expired-callback": fail,
          "timeout-callback": fail,
          "unsupported-callback": fail
        });
        api.execute(widgetId);
      });
    } finally {
      clearTimeout(timer);
      try {
        if (widgetId != null) api.remove(widgetId);
      } finally {
        container.remove();
      }
    }
  }

  form.addEventListener(
    "submit",
    async event => {

      event.preventDefault();

      /*
        Prevent duplicate submissions while
        the current request is in progress.
      */

      if (submitButton.disabled) {
        return;
      }

      const name =
        form.elements.name.value.trim();

      const email =
        form.elements.email.value.trim();

      const subject =
        form.elements.subject.value.trim();

      const message =
        editor.innerText.trim();

      status.textContent = "";

      status.classList.remove(
        "is-error"
      );

      /* REQUIRED FIELDS */

      if (
        !name ||
        !email ||
        !subject ||
        !message
      ) {

        status.textContent =
          "Please complete all fields before sending.";

        status.classList.add(
          "is-error"
        );

        return;

      }

      /* EMAIL VALIDATION */

      if (
        !form.elements.email.checkValidity()
      ) {

        status.textContent =
          "Please enter a valid email address.";

        status.classList.add(
          "is-error"
        );

        return;

      }

      /* MESSAGE LENGTH */

      if (
        message.length > 10000
      ) {

        status.textContent =
          "Please shorten your message before sending.";

        status.classList.add(
          "is-error"
        );

        return;

      }

      submitButton.disabled = true;

      status.textContent =
        "Sending your message…";

      const payload = {
        name,
        email,
        subject,
        message
      };

      try {

        payload.richMessage = contactRichText();
        payload.turnstileToken = await getContactToken();
        if (new TextEncoder().encode(JSON.stringify(payload)).byteLength > 65536) {
          status.textContent = "Please shorten your message or simplify its formatting before sending.";
          status.classList.add("is-error");
          return;
        }

        const response =
          await fetch(
            CONTACT_URL,
            {

              method: "POST",

              headers: {

                "Content-Type":
                  "application/json",

                "Accept":
                  "application/json"

              },

              signal: AbortSignal.timeout(35000),

              body:
                JSON.stringify(
                  payload
                )

            }
          );

        const result = await response.json();

        if (
          !response.ok || result.success !== true
        ) {

          throw new Error(
            "Form submission failed."
          );

        }

        /*
          The contact Worker has confirmed successful submission.
        */

        submissionSucceeded = true;

        /*
          Close the software keyboard before showing the
          success state on mobile.
        */

        const active =
          document.activeElement;

        if (
          active &&
          overlay.contains(active) &&
          typeof active.blur === "function"
        ) {

          active.blur();

        }

        /*
          Clear the submitted fields.

          The success message is shown immediately.
          A new blank form appears the next time
          the visitor opens the contact modal.
        */

        form.reset();

        editor.innerHTML = "";

        confirmationOpen = false;

        dialog.classList.remove(
          "is-confirming"
        );

        dialog.classList.add(
          "is-success"
        );

        getContactScrollPanel().scrollTop = 0;

        syncContactViewport();

      }

      catch (error) {

        /*
          Keep all form values intact when submission
          fails so the visitor can retry.
        */

        status.textContent =
          "Your message couldn't be sent. Please try again.";

        status.classList.add(
          "is-error"
        );

      }

      finally {

        submitButton.disabled = false;

      }

    }
  );


  // Direct contact entry on Home and Collection only; preserve the mobile invitation.
  function openContactFragment() {
    if (window.location.hash.toLowerCase() !== '#contact') return;
    if (document.documentElement.classList.contains('dr-envelope-pending')) return;
    openContact();
  }
  window.addEventListener('hashchange', openContactFragment);
  if (document.documentElement.classList.contains('dr-envelope-pending')) {
    const fragmentObserver = new MutationObserver(() => {
      if (document.documentElement.classList.contains('dr-envelope-pending')) return;
      fragmentObserver.disconnect();
      openContactFragment();
    });
    fragmentObserver.observe(document.documentElement, {attributes:true, attributeFilter:['class']});
  } else {
    openContactFragment();
  }

  // First-paint envelope handoff. Existing click/form logic remains unchanged.
  const firstPaintTrigger=header?.querySelector('.dr-contact-trigger[data-dr-contact-open]');
  if(firstPaintTrigger){
    firstPaintTrigger.dataset.drContactReady='true';
    const pending=firstPaintTrigger.dataset.drContactPending==='true';
    delete firstPaintTrigger.dataset.drContactPending;
    if(pending&&!document.documentElement.classList.contains('dr-envelope-pending')&&
       !document.body.classList.contains('dr-envelope-active')&&!document.getElementById('dr-envelope-experience')){
      openContact();
    }
  }
})();
