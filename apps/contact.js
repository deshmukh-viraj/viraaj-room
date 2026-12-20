// Copy a local draft, then open LinkedIn. No messages leave the browser automatically.
import { h, setupRoot, menubar, toolbar, statusbar, msgbox, balloon } from './projects.kit.js';

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const MAX = 5000;

export default {
  id: 'contact',
  title: 'Contact Me',
  icon: 'contact',
  size: [600, 440],
  minSize: [360, 300],
  single: true,
  resizable: true,
  mount(root, ctx) {
    const bag = setupRoot(root);
    let settings = {};
    let sending = false;
    let lastField = null;

    const field = (id, label, input) => h('div', { class: 'ct-row' }, h('label', { class: 'ct-label', for: id, text: label }), input);
    const to = h('div', { class: 'ct-to xp-input', id: 'ct-to', role: 'textbox', 'aria-readonly': 'true', 'aria-label': 'To' },
      h('span', { class: 'ct-chip', text: 'Viraaj Deshmukh' }));
    const from = h('input', { class: 'xp-input', id: 'ct-from', type: 'email', name: 'from', placeholder: 'Reply email (optional)', autocomplete: 'email', inputmode: 'email', spellcheck: 'false', maxlength: '254' });
    const subject = h('input', { class: 'xp-input', id: 'ct-subject', type: 'text', name: 'subject', placeholder: 'Subject of your message', maxlength: '150' });
    const message = h('textarea', { class: 'xp-textarea ct-msg', id: 'ct-message', name: 'message', placeholder: 'Draft a note to Viraaj, then copy it and paste it into LinkedIn.', maxlength: String(MAX), 'aria-label': 'Message' });
    // honeypot: humans never see or fill this
    const honey = h('input', { class: 'ct-hp', type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true', value: '' });

    const fields = [from, subject, message];
    fields.forEach((f) => bag.on(f, 'focus', () => { lastField = f; }));

    const menus = menubar([
      { label: '&File', items: [
        { label: '&New Message', shortcut: 'Ctrl+N', action: () => newMessage() },
        { label: '&Copy for LinkedIn', shortcut: 'Ctrl+Enter', action: () => send(), disabled: () => sending },
        { sep: true },
        { label: '&Close', action: () => ctx.close() },
      ] },
      { label: '&Edit', items: [
        { label: 'Cu&t', shortcut: 'Ctrl+X', action: () => edit('cut') },
        { label: '&Copy', shortcut: 'Ctrl+C', action: () => edit('copy') },
        { label: '&Paste', shortcut: 'Ctrl+V', action: () => edit('paste') },
        { sep: true },
        { label: 'Select &All', shortcut: 'Ctrl+A', action: () => { (lastField || message).focus(); (lastField || message).select(); } },
      ] },
      { label: '&View', items: [
        { label: '&Status Bar', checked: () => !status.hidden, action: () => { status.hidden = !status.hidden; } },
      ] },
      { label: '&Tools', items: [
        { label: '&LinkedIn Profile', action: () => openLinkedIn(), disabled: () => !settings.linkedin },
        { label: 'View &GitHub', action: () => window.open(settings.github, '_blank', 'noopener') },
      ] },
      { label: '&Help', items: [
        { label: '&About Mail', action: () => msgbox(root, { title: 'About Mail', icon: 'info32', text: 'Mail, version 1.0\n\nDraft a note here. Copy it, then paste it into a LinkedIn message to Viraaj.' }) },
      ] },
    ]);
    const tools = toolbar([
      { id: 'send', icon: 'send', label: 'Copy for LinkedIn', action: () => send() },
      { id: 'new', icon: 'newmsg', label: 'New Message', action: () => newMessage() },
      '|',
      { id: 'cut', icon: 'cut', title: 'Cut', action: () => edit('cut') },
      { id: 'copy', icon: 'copy', title: 'Copy', action: () => edit('copy') },
      { id: 'paste', icon: 'paste', title: 'Paste', action: () => edit('paste') },
      '|',
      { id: 'linkedin', icon: 'linkedin', title: 'LinkedIn profile', action: () => openLinkedIn() },
    ]);
    // keep focus in the field when clicking cut/copy/paste
    ['cut', 'copy', 'paste'].forEach((k) => bag.on(tools.btns[k], 'pointerdown', (e) => e.preventDefault()));

    const form = h('form', { class: 'ct-form', novalidate: true, autocomplete: 'on' },
      field('ct-to', 'To:', to),
      field('ct-from', 'From:', from),
      field('ct-subject', 'Subject:', subject),
      h('div', { class: 'ct-body' }, message),
      honey);
    const status = statusbar([{ text: 'Copy your draft and send it on LinkedIn', flex: true }, { text: '', width: 120 }]);
    root.append(menus, tools, form, status);

    const count = () => status.set(1, message.value.length ? `${message.value.length.toLocaleString()} / ${MAX.toLocaleString()}` : '');
    bag.on(message, 'input', count);
    fields.forEach((f) => bag.on(f, 'input', () => { f.classList.remove('invalid'); root.querySelectorAll(':scope > .kx-balloon').forEach((b) => b.kill ? b.kill() : b.remove()); }));
    bag.on(form, 'submit', (e) => { e.preventDefault(); send(); });
    bag.on(root, 'keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); send(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n' && !e.shiftKey) { e.preventDefault(); newMessage(); }
    });

    function edit(cmd) {
      const f = lastField || message;
      f.focus();
      if (cmd === 'paste') {
        if (navigator.clipboard && navigator.clipboard.readText) {
          navigator.clipboard.readText().then((t) => {
            const s = f.selectionStart ?? f.value.length, e2 = f.selectionEnd ?? s;
            f.setRangeText(t, s, e2, 'end'); f.dispatchEvent(new Event('input'));
          }).catch(() => status.set(0, 'Use Ctrl+V to paste'));
        } else status.set(0, 'Use Ctrl+V to paste');
        return;
      }
      try { document.execCommand(cmd); } catch (_) { /* */ }
    }
    function openLinkedIn() { if (settings.linkedin) window.open(settings.linkedin, '_blank', 'noopener'); }

    function isDirty() { return !!(from.value || subject.value || message.value); }
    async function newMessage() {
      if (isDirty() && !sending) {
        const r = await msgbox(root, { title: 'Mail', icon: 'warn32', text: 'Discard this message and start a new one?', buttons: ['Discard', 'Cancel'], defaultIndex: 1 });
        if (r !== 0) return;
      }
      from.value = ''; subject.value = ''; message.value = '';
      fields.forEach((f) => f.classList.remove('invalid'));
      count(); status.set(0, 'Ready');
      from.focus();
    }

    function invalid(el, title, text) {
      el.classList.add('invalid');
      el.focus();
      balloon(root, el, { title, text, icon: 'warn32', timeout: 7000 });
      ctx.sound && ctx.sound('error');
    }
    async function send() {
      if (sending) return;
      const addr = from.value.trim();
      if (addr && !EMAIL_RE.test(addr)) return invalid(from, 'Check your email', 'Enter a valid reply email or leave this field blank.');
      if (!message.value.trim()) return invalid(message, 'Add a message', 'Write a note to copy to LinkedIn.');
      const draft = [subject.value.trim(), message.value.trim(), addr ? 'Reply to ' + addr : ''].filter(Boolean).join('\n\n');
      sending = true;
      try {
        await navigator.clipboard.writeText(draft);
        if (!alive) return;
        status.set(0,'Draft copied. Paste it into LinkedIn to send.');
        const result = await msgbox(root, {title:'Draft copied',icon:'info32',text:'Open Viraaj’s LinkedIn profile, choose Message and paste your draft. Nothing has been sent yet.',buttons:['Open LinkedIn','Close']});
        if (result === 0) openLinkedIn();
      } catch {
        message.focus(); message.select();
        status.set(0,'Copy the selected text, then open LinkedIn.');
        await msgbox(root,{title:'Copy your draft',text:'Use Ctrl+C or your device’s Copy command. Open LinkedIn from the toolbar, then paste your note into a message.',icon:'info32'});
      } finally { sending = false; }
    }


    let alive = true;
    ctx.site.then((site) => {
      if (!alive) return;
      settings = (site && site.settings) || {};
      const name = settings.displayName || 'Viraaj Deshmukh';
      to.firstChild.textContent = name;
      tools.btns.linkedin.hidden = !settings.linkedin;
    }).catch(() => {});

    if (ctx.args && ctx.args.subject) subject.value = String(ctx.args.subject).slice(0, 150);
    requestAnimationFrame(() => { if (!ctx.isMobile) from.focus({ preventScroll: true }); });

    return {
      unmount() { alive = false; bag.dispose(); },
      onFocus() {},
    };
  },
};
