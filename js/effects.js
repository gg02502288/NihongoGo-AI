// 輕量級互動動畫特效模組（背景微櫻花、慶祝彩帶粒子、觸控回饋）

export function initSakuraBackground() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (document.getElementById('sakura-layer')) return;

  const layer = document.createElement('div');
  layer.id = 'sakura-layer';
  layer.className = 'sakura-layer';
  layer.setAttribute('aria-hidden', 'true');

  // 建立 10 片柔和飄落的櫻花花瓣（數量精簡確保手機流暢不耗電）
  const petalCount = window.innerWidth < 640 ? 7 : 11;
  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement('span');
    petal.className = 'sakura-petal';
    const left = Math.random() * 100;
    const size = 10 + Math.random() * 8;
    const duration = 11 + Math.random() * 9;
    const delay = -Math.random() * 15;
    petal.style.left = `${left}%`;
    petal.style.width = `${size}px`;
    petal.style.height = `${Math.round(size * 0.72)}px`;
    petal.style.animationDuration = `${duration}s`;
    petal.style.animationDelay = `${delay}s`;
    layer.appendChild(petal);
  }

  document.body.prepend(layer);
}

// 慶祝粒子爆發（答對題目、標記熟練、口說成功時觸發）
export function spawnCelebration(originX, originY) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const x = originX ?? window.innerWidth / 2;
  const y = originY ?? window.innerHeight * 0.4;
  const colors = ['#d95d67', '#f4a261', '#3b8256', '#2b4c7e', '#f2b5c4', '#f6c945'];
  const symbols = ['🌸', '✨', '⭐', '●', '◆'];
  const count = 20;

  const container = document.createElement('div');
  container.className = 'confetti-container';
  container.setAttribute('aria-hidden', 'true');
  document.body.appendChild(container);

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const velocity = 55 + Math.random() * 95;
    const tx = Math.cos(angle) * velocity;
    const ty = Math.sin(angle) * velocity - 40;
    const rot = (Math.random() - 0.5) * 360;

    piece.textContent = symbols[i % symbols.length];
    piece.style.left = `${x}px`;
    piece.style.top = `${y}px`;
    piece.style.color = colors[i % colors.length];
    piece.style.fontSize = `${12 + Math.random() * 8}px`;
    piece.style.setProperty('--tx', `${tx}px`);
    piece.style.setProperty('--ty', `${ty}px`);
    piece.style.setProperty('--rot', `${rot}deg`);
    container.appendChild(piece);
  }

  setTimeout(() => {
    container.remove();
  }, 950);
}

// 讓指定元素觸發短暫動畫 class（例如答錯搖晃、大字彈跳）
export function triggerPulseClass(el, className, durationMs = 500) {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth; // force reflow
  el.classList.add(className);
  setTimeout(() => el.classList.remove(className), durationMs);
}
