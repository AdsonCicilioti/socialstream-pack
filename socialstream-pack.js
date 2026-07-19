(() => {
  'use strict';

  const CONFIG = {
    maxMessages: 8,
    hideAfterSeconds: 60, // 0 = nunca ocultar
    hideCommands: false,
    ignoredUsers: [],
    usePlatformColors: true,
    customNameColor: '#8FF52C',
    stripeColorOverride: '', // ex.: '#8FF52C'; vazio usa a cor do nome
    showPlatformIcon: true,
    showProfilePicture: false,
    animationDurationMs: 900
  };

  const PLATFORM_COLORS = {
    youtube: '#FF0033',
    twitch: '#9146FF',
    kick: '#53FC18',
    facebook: '#1877F2',
    tiktok: '#25F4EE',
    discord: '#5865F2'
  };

  const processed = new WeakSet();
  const removalTimers = new WeakMap();

  function escapeSelector(value) {
    if (window.CSS?.escape) return CSS.escape(value);
    return String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
  }

  function hashColor(input) {
    let hash = 0;
    for (let i = 0; i < input.length; i += 1) {
      hash = input.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue} 78% 62%)`;
  }

  function getUsername(nameElement, fallback = 'Usuário') {
    if (!nameElement) return fallback;
    const clone = nameElement.cloneNode(true);
    clone.querySelectorAll('img, svg').forEach((node) => node.remove());
    return clone.textContent.trim() || fallback;
  }

  function getMessageHtml(messageElement) {
    return messageElement?.innerHTML?.trim() || '';
  }

  function isCommand(messageElement) {
    return messageElement?.textContent?.trim().startsWith('!') || false;
  }

  function getNameColor(source, username) {
    if (!CONFIG.usePlatformColors) return CONFIG.customNameColor;
    return PLATFORM_COLORS[source] || hashColor(username);
  }

  function cloneBadges(nameElement) {
    const fragment = document.createDocumentFragment();
    nameElement?.querySelectorAll('.hl-badge').forEach((badge) => {
      const clone = badge.cloneNode(true);
      clone.classList.remove('hl-badge');
      clone.classList.add('badge');
      fragment.appendChild(clone);
    });
    return fragment;
  }

  function clonePlatformIcon(node) {
    if (!CONFIG.showPlatformIcon) return null;
    const sourceIcon = node.querySelector('.hl-source-type');
    if (!sourceIcon) return null;
    const clone = sourceIcon.cloneNode(true);
    clone.classList.remove('hl-source-type', 'icon');
    clone.classList.add('badge', 'platformBadge');
    clone.alt = node.dataset.sourceType || 'plataforma';
    return clone;
  }

  function cloneProfilePicture(node) {
    if (!CONFIG.showProfilePicture) return null;
    const profile = node.querySelector('.hl-profile-pic');
    if (!profile) return null;
    const clone = profile.cloneNode(true);
    clone.removeAttribute('id');
    clone.className = 'profilePicture';
    return clone;
  }

  function buildPackMarkup(node) {
    const source = (node.dataset.sourceType || 'unknown').toLowerCase();
    const originalName = node.querySelector('.hl-name');
    const originalMessage = node.querySelector('.hl-content');
    const username = getUsername(originalName, node.dataset.chatname || 'Usuário');
    const messageHtml = getMessageHtml(originalMessage);
    const color = getNameColor(source, username);
    const stripeColor = CONFIG.stripeColorOverride || color;

    const wrapper = document.createElement('div');
    wrapper.className = 'innerChat';

    const profile = cloneProfilePicture(node);
    if (profile) wrapper.appendChild(profile);

    const content = document.createElement('div');
    content.className = 'packContent';

    const topline = document.createElement('div');
    topline.className = 'topline';

    const meta = document.createElement('div');
    meta.className = 'meta onLeft';

    const name = document.createElement('span');
    name.className = 'name';
    name.style.color = color;
    name.textContent = username;
    meta.appendChild(name);

    const badgeHolder = document.createElement('div');
    badgeHolder.className = 'badgeHolder';
    const badges = document.createElement('span');
    badges.className = 'badges';

    const platformIcon = clonePlatformIcon(node);
    if (platformIcon) badges.appendChild(platformIcon);
    badges.appendChild(cloneBadges(originalName));
    badgeHolder.appendChild(badges);

    topline.append(meta, badgeHolder);

    const messageHolder = document.createElement('div');
    messageHolder.className = 'messageHolder';

    const stripes = document.createElement('div');
    stripes.className = 'stripes';
    stripes.style.setProperty('--stripe-color', stripeColor);

    const chatBg = document.createElement('div');
    chatBg.className = 'chatBg';

    const message = document.createElement('div');
    message.className = 'message';
    message.innerHTML = messageHtml;

    messageHolder.append(stripes, chatBg, message);
    content.append(topline, messageHolder);
    wrapper.appendChild(content);

    return wrapper;
  }

  function scheduleRemoval(node) {
    if (CONFIG.hideAfterSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      node.classList.add('pack-leave');
      window.setTimeout(() => node.remove(), 500);
    }, CONFIG.hideAfterSeconds * 1000);
    removalTimers.set(node, timer);
  }

  function enforceLimit(output) {
    const messages = [...output.querySelectorAll(':scope > .chatMsg')];
    while (messages.length > CONFIG.maxMessages) {
      const oldest = messages.shift();
      const timer = removalTimers.get(oldest);
      if (timer) clearTimeout(timer);
      oldest?.remove();
    }
  }

  function convertMessage(node) {
    if (!(node instanceof HTMLElement)) return;
    if (!node.classList.contains('highlight-chat')) return;
    if (processed.has(node) || node.dataset.packConverted === 'true') return;

    const name = node.dataset.chatname || getUsername(node.querySelector('.hl-name'));
    const message = node.querySelector('.hl-content');

    if (CONFIG.hideCommands && isCommand(message)) {
      node.remove();
      return;
    }

    if (CONFIG.ignoredUsers.some((user) => user.toLowerCase() === name.toLowerCase())) {
      node.remove();
      return;
    }

    processed.add(node);
    node.dataset.packConverted = 'true';
    node.classList.add('chatMsg', 'chatElement', 'pack-enter');
    node.classList.remove('odd');
    node.replaceChildren(buildPackMarkup(node));

    // Reinicia a animação mesmo quando o navegador recicla estilos.
    requestAnimationFrame(() => {
      node.classList.remove('pack-enter');
      node.classList.add('pack-visible');
    });

    scheduleRemoval(node);
    const output = node.parentElement;
    if (output) enforceLimit(output);
  }

  function processExisting(output) {
    output.querySelectorAll(':scope > .highlight-chat').forEach(convertMessage);
  }

  function start() {
    const output = document.querySelector('#output');
    if (!output) {
      setTimeout(start, 250);
      return;
    }

    output.classList.add('streamPackOutput');
    processExisting(output);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const added of mutation.addedNodes) {
          if (!(added instanceof HTMLElement)) continue;
          if (added.classList.contains('highlight-chat')) convertMessage(added);
          added.querySelectorAll?.('.highlight-chat').forEach(convertMessage);
        }
      }
    });

    observer.observe(output, { childList: true, subtree: true });
  }

  start();
})();
