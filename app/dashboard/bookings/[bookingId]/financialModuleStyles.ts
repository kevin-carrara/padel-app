export const fmCss = `
  /* ── Financial Module ── */
  @keyframes fm-modal-in {
    from { opacity: 0; transform: scale(.96) translateY(10px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }

  /* Modal */
  .fm-backdrop {
    position: fixed; inset: 0; z-index: 9000;
    background: rgba(2,8,16,0.75);
    backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center; padding: 1.25rem;
  }
  .fm-modal {
    width: 100%; max-width: 480px;
    background: rgba(10,26,42,0.97);
    border: 1px solid rgba(183,196,255,0.16);
    border-top-color: rgba(183,196,255,0.28);
    border-radius: 1.5rem; overflow: hidden;
    box-shadow: 0 32px 80px rgba(0,0,0,0.60);
    animation: fm-modal-in .22s cubic-bezier(.22,1,.36,1) both;
  }
  .fm-modal-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.5rem 1.75rem 1.25rem;
    border-bottom: 1px solid rgba(183,196,255,0.08);
  }
  .fm-modal-title {
    font-family: var(--font-montserrat), sans-serif; font-weight: 700;
    font-size: 1.0625rem; color: #d4e4fa; margin: 0;
  }
  .fm-close-btn {
    width: 32px; height: 32px; border-radius: .5rem; border: none;
    background: rgba(183,196,255,0.06); color: rgba(195,197,217,0.55);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: background .15s, color .15s;
  }
  .fm-close-btn:hover { background: rgba(183,196,255,0.12); color: #d4e4fa; }
  .fm-modal-body { padding: 1.5rem 1.75rem; display: flex; flex-direction: column; gap: 1.125rem; }
  .fm-field { display: flex; flex-direction: column; gap: .4rem; }
  .fm-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase;
    color: rgba(195,197,217,0.40);
  }
  .fm-input, .fm-select, .fm-textarea {
    background: rgba(39,54,71,0.50); border: 1px solid rgba(183,196,255,0.12);
    border-radius: .75rem; padding: .625rem .875rem;
    color: #d4e4fa; outline: none;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem;
    transition: border-color .15s, box-shadow .15s;
    width: 100%; box-sizing: border-box;
  }
  .fm-input:focus, .fm-select:focus, .fm-textarea:focus {
    border-color: rgba(0,82,255,0.45);
    box-shadow: 0 0 0 3px rgba(0,82,255,0.12);
  }
  .fm-input::placeholder, .fm-textarea::placeholder { color: rgba(195,197,217,0.25); }
  .fm-textarea { resize: vertical; min-height: 68px; }
  .fm-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: .875rem; }
  .fm-computed {
    padding: .5rem .875rem; border-radius: .625rem;
    background: rgba(0,82,255,0.08); border: 1px solid rgba(0,82,255,0.18);
    font-family: var(--font-montserrat), sans-serif; font-weight: 700;
    font-size: 1rem; color: #b7c4ff; letter-spacing: -.02em;
    display: flex; align-items: center; justify-content: space-between;
  }
  .fm-computed-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
    color: rgba(183,196,255,0.50);
  }
  .fm-modal-foot {
    display: flex; gap: .75rem; justify-content: flex-end;
    padding: 1.25rem 1.75rem 1.5rem;
    border-top: 1px solid rgba(183,196,255,0.07);
  }
  .fm-btn-ghost {
    padding: .5rem 1.125rem; border-radius: .75rem;
    background: transparent; border: 1px solid rgba(183,196,255,0.14);
    color: rgba(195,197,217,0.60);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-weight: 700; font-size: .75rem; cursor: pointer; transition: all .15s;
  }
  .fm-btn-ghost:hover { border-color: rgba(183,196,255,0.28); color: #d4e4fa; }
  .fm-btn-primary {
    padding: .5rem 1.25rem; border-radius: .75rem;
    background: #0052ff; border: none; color: #fff;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-weight: 700; font-size: .75rem; cursor: pointer;
    transition: opacity .15s, box-shadow .15s;
    box-shadow: 0 0 16px rgba(0,82,255,0.40);
  }
  .fm-btn-primary:hover { opacity: .88; }
  .fm-btn-primary:active { opacity: .75; }
  .fm-btn-primary:disabled { opacity: .40; cursor: not-allowed; }

  /* 3-card horizontal grid (desktop) */
  .fm-cards-grid {
    display: grid; grid-template-columns: 1fr; gap: 1.5rem;
  }
  @media (min-width: 900px) {
    .fm-cards-grid { grid-template-columns: repeat(3, 1fr); align-items: start; }
  }
  .fm-timeline-wrap { margin-top: 1.5rem; }

  /* Cards shared */
  .fm-card {
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.10);
    border-top-color: rgba(183,196,255,0.18); border-left-color: rgba(183,196,255,0.15);
    border-radius: 1.5rem; overflow: hidden; position: relative;
    box-shadow: 0 0 24px rgba(0,82,255,0.08);
  }
  .fm-card-inner { padding: 1.75rem; position: relative; z-index: 1; }
  .fm-card-glow {
    position: absolute; top: -80px; right: -80px;
    width: 200px; height: 200px; border-radius: 9999px;
    filter: blur(60px); pointer-events: none;
  }
  .fm-card-title {
    font-family: var(--font-montserrat), sans-serif; font-weight: 700;
    font-size: 1.0625rem; color: #d4e4fa; margin: 0 0 1.25rem;
    display: flex; align-items: center; gap: .625rem;
  }
  .fm-card-title-icon {
    width: 32px; height: 32px; border-radius: .625rem;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }

  /* Financial summary rows */
  .fm-fin-row {
    display: flex; justify-content: space-between; align-items: center;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; color: rgba(195,197,217,0.50); padding: .3rem 0;
  }
  .fm-fin-val { color: #d4e4fa; font-weight: 600; }
  .fm-fin-divider { height: 1px; background: rgba(183,196,255,0.07); margin: .875rem 0; }
  .fm-fin-total { display: flex; justify-content: space-between; align-items: flex-end; }
  .fm-fin-total-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase;
    color: rgba(195,197,217,0.45);
  }
  .fm-fin-total-amount {
    font-family: var(--font-montserrat), sans-serif; font-size: 2rem;
    font-weight: 800; color: #b7c4ff; letter-spacing: -.035em; line-height: 1;
  }

  /* Gasto items */
  .fm-gasto-list { display: flex; flex-direction: column; gap: .625rem; margin-bottom: 1rem; }
  .fm-gasto-item {
    display: flex; align-items: center; gap: .75rem; padding: .75rem 1rem;
    background: rgba(39,54,71,0.28); border: 1px solid rgba(183,196,255,0.06);
    border-radius: 1rem; transition: border-color .15s;
  }
  .fm-gasto-item:hover { border-color: rgba(183,196,255,0.14); }
  .fm-gasto-info { flex: 1; min-width: 0; }
  .fm-gasto-concepto {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 600; color: #d4e4fa;
    margin: 0 0 .125rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .fm-gasto-meta {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; color: rgba(195,197,217,0.40); margin: 0;
  }
  .fm-gasto-actions { display: flex; gap: .375rem; flex-shrink: 0; }
  .fm-icon-btn {
    width: 30px; height: 30px; border-radius: .5rem; border: none;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: background .15s, color .15s;
    background: transparent; color: rgba(195,197,217,0.35);
  }
  .fm-icon-btn:hover { background: rgba(183,196,255,0.08); color: #d4e4fa; }
  .fm-icon-btn-danger:hover { background: rgba(255,107,107,0.10); color: #ff6b6b; }
  .fm-add-gasto-btn {
    width: 100%; display: flex; align-items: center; justify-content: center; gap: .5rem;
    padding: .625rem; border-radius: 1rem;
    border: 1.5px dashed rgba(0,82,255,0.28); background: rgba(0,82,255,0.05);
    color: rgba(183,196,255,0.55);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; font-weight: 700; letter-spacing: .06em;
    cursor: pointer; transition: all .15s;
  }
  .fm-add-gasto-btn:hover { border-color: rgba(0,82,255,0.50); color: #b7c4ff; background: rgba(0,82,255,0.10); }
  .fm-empty-gastos {
    text-align: center; padding: 1.5rem 1rem;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; color: rgba(195,197,217,0.25);
  }

  /* Delete confirm */
  .fm-delete-confirm {
    display: flex; align-items: center; justify-content: space-between;
    padding: .625rem .875rem; border-radius: .75rem;
    background: rgba(255,107,107,0.07); border: 1px solid rgba(255,107,107,0.20);
    gap: .75rem; flex-wrap: wrap;
  }
  .fm-delete-confirm-text {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .75rem; color: rgba(255,107,107,0.80);
  }
  .fm-delete-confirm-actions { display: flex; gap: .5rem; }
  .fm-btn-cancel-sm {
    padding: .3rem .75rem; border-radius: .5rem;
    background: transparent; border: 1px solid rgba(183,196,255,0.14);
    color: rgba(195,197,217,0.55);
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 700; cursor: pointer; transition: all .15s;
  }
  .fm-btn-cancel-sm:hover { color: #d4e4fa; border-color: rgba(183,196,255,0.28); }
  .fm-btn-danger-sm {
    padding: .3rem .75rem; border-radius: .5rem;
    background: rgba(255,107,107,0.15); border: 1px solid rgba(255,107,107,0.30);
    color: #ff6b6b;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; font-weight: 700; cursor: pointer; transition: all .15s;
  }
  .fm-btn-danger-sm:hover { background: rgba(255,107,107,0.25); }

  /* Payment card */
  .fm-pay-status-badge {
    display: inline-flex; align-items: center; gap: .5rem;
    padding: .35rem 1rem; border-radius: 9999px; border: 1px solid;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5625rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase;
    margin-bottom: 1.25rem;
  }
  .fm-pay-dot { width: 7px; height: 7px; border-radius: 9999px; }
  .fm-pay-field { display: flex; flex-direction: column; gap: .4rem; margin-bottom: .875rem; }
  .fm-pay-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase;
    color: rgba(195,197,217,0.38);
  }
  .fm-pay-select {
    background: rgba(39,54,71,0.50); border: 1px solid rgba(183,196,255,0.12);
    border-radius: .75rem; padding: .625rem .875rem;
    color: #d4e4fa; outline: none;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .875rem; width: 100%; box-sizing: border-box; transition: border-color .15s;
  }
  .fm-pay-select:focus { border-color: rgba(0,82,255,0.45); box-shadow: 0 0 0 3px rgba(0,82,255,0.12); }
  .fm-pay-input {
    background: rgba(39,54,71,0.50); border: 1px solid rgba(183,196,255,0.12);
    border-radius: .75rem; padding: .625rem .875rem;
    color: #d4e4fa; outline: none;
    font-family: var(--font-montserrat), sans-serif; font-weight: 700; font-size: 1.125rem;
    width: 100%; box-sizing: border-box; transition: border-color .15s;
  }
  .fm-pay-input:focus { border-color: rgba(0,82,255,0.45); box-shadow: 0 0 0 3px rgba(0,82,255,0.12); }
  .fm-balance-row {
    display: flex; justify-content: space-between; align-items: center;
    padding: .75rem 1rem; border-radius: .875rem;
    background: rgba(39,54,71,0.30); border: 1px solid rgba(183,196,255,0.07);
    margin-bottom: 1.25rem;
  }
  .fm-balance-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .5rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
    color: rgba(195,197,217,0.40);
  }
  .fm-balance-val {
    font-family: var(--font-montserrat), sans-serif; font-weight: 800;
    font-size: 1.125rem; letter-spacing: -.025em;
  }
  .fm-mark-paid-btn {
    width: 100%; padding: .75rem; border-radius: 1rem;
    background: #0052ff; border: none; color: #fff;
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 700; letter-spacing: .06em;
    cursor: pointer; transition: opacity .15s, box-shadow .15s;
    box-shadow: 0 0 24px rgba(0,82,255,0.35);
    display: flex; align-items: center; justify-content: center; gap: .5rem;
  }
  .fm-mark-paid-btn:hover { opacity: .88; }
  .fm-mark-paid-btn:active { opacity: .75; }
  .fm-mark-paid-btn:disabled {
    background: rgba(195,197,217,0.12); border: 1px solid rgba(183,196,255,0.12);
    color: rgba(195,197,217,0.40); box-shadow: none; cursor: not-allowed; opacity: 1;
  }

  /* Timeline */
  .fm-timeline-card {
    background: rgba(5,20,36,0.40);
    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(183,196,255,0.09);
    border-top-color: rgba(183,196,255,0.16);
    border-radius: 1.5rem; padding: 1.5rem;
  }
  .fm-tl-title {
    font-family: var(--font-montserrat), sans-serif; font-weight: 700;
    font-size: .9375rem; color: #d4e4fa; margin: 0 0 1.25rem;
  }
  .fm-tl-list { display: flex; flex-direction: column; }
  .fm-tl-item { display: flex; gap: .875rem; position: relative; }
  .fm-tl-item:not(:last-child)::before {
    content: ''; position: absolute;
    left: 11px; top: 22px;
    width: 1px; height: calc(100% + 4px);
    background: rgba(183,196,255,0.08);
  }
  .fm-tl-dot {
    width: 24px; height: 24px; border-radius: 9999px; flex-shrink: 0;
    border: 2px solid; display: flex; align-items: center; justify-content: center;
    position: relative; z-index: 1; margin-top: 1px;
  }
  .fm-tl-body { flex: 1; padding-bottom: 1.25rem; }
  .fm-tl-label {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .8125rem; font-weight: 600; color: #d4e4fa; margin: 0 0 .125rem;
  }
  .fm-tl-time {
    font-family: var(--font-geist-sans), var(--font-inter), sans-serif;
    font-size: .6875rem; color: rgba(195,197,217,0.35); margin: 0;
  }
`
