(() => {
  const initLightbox = root => {
    const slides = [
      {title: 'Alpine Dawn', theme: 'slide-dawn'},
      {title: 'Pacific Coast', theme: 'slide-coast'},
      {title: 'Desert Night', theme: 'slide-night'},
    ];
    let index = 0;
    const frame = root.querySelector('[data-slide-frame]');
    const title = root.querySelector('[data-slide-title]');
    const counter = root.querySelector('[data-slide-counter]');

    const render = () => {
      const slide = slides[index];
      frame.className = `lightbox-art ${slide.theme}`;
      title.textContent = slide.title;
      counter.textContent = `${index + 1} / ${slides.length}`;
    };

    root.querySelector('[data-slide-prev]').addEventListener('click', () => {
      index = (index - 1 + slides.length) % slides.length;
      render();
    });
    root.querySelector('[data-slide-next]').addEventListener('click', () => {
      index = (index + 1) % slides.length;
      render();
    });
    render();
  };

  const initChat = root => {
    const list = root.querySelector('[data-chat-messages]');
    const readout = root.querySelector('[data-inner-scroll]');
    const topBtn = root.querySelector('[data-chat-top]');
    const form = root.querySelector('[data-chat-form]');
    const input = root.querySelector('[data-chat-input]');

    const updateScroll = () => {
      const y = Math.round(list.scrollTop);
      readout.textContent = `${y} px`;
      topBtn.hidden = y < 40;
    };

    list.addEventListener('scroll', updateScroll, {passive: true});
    topBtn.addEventListener('click', () => {
      list.scrollTo({top: 0, behavior: 'smooth'});
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble out';
      const body = document.createElement('p');
      body.textContent = text;
      const meta = document.createElement('span');
      meta.className = 'chat-meta';
      meta.textContent = 'now';
      bubble.append(body, meta);
      list.appendChild(bubble);
      input.value = '';
      list.scrollTop = list.scrollHeight;
      updateScroll();
    });
    updateScroll();
  };

  const initMap = root => {
    const stage = root.querySelector('[data-map-stage]');
    const canvas = root.querySelector('[data-map-canvas]');
    const offsetEl = root.querySelector('[data-map-offset]');
    const modeBtn = root.querySelector('[data-map-mode]');
    const modeLabel = root.querySelector('[data-map-mode-label]');
    const touchTarget =
      document.querySelector('[data-touch-target]') || stage;

    const MAX_PAN = 420;
    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

    let x = 0;
    let y = 0;
    let zoom = 1;
    let usePreventDefault = false;
    let activePointerId = null;
    let lastX = 0;
    let lastY = 0;
    let touchDragging = false;

    const isControl = target => Boolean(target.closest('button, a'));

    const render = () => {
      canvas.style.transform =
        `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0) ` +
        `scale(${zoom.toFixed(2)})`;
      offsetEl.textContent =
        `(${Math.round(x)}, ${Math.round(y)}) \u00b7 ${zoom.toFixed(1)}x`;
    };

    const panBy = (dx, dy) => {
      x = clamp(x + dx, -MAX_PAN, MAX_PAN);
      y = clamp(y + dy, -MAX_PAN, MAX_PAN);
      render();
    };

    stage.addEventListener('pointerdown', event => {
      if (isControl(event.target)) return;
      if (usePreventDefault && event.pointerType === 'touch') return;
      activePointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      stage.setPointerCapture(event.pointerId);
    });

    stage.addEventListener('pointermove', event => {
      if (event.pointerId !== activePointerId) return;
      panBy(event.clientX - lastX, event.clientY - lastY);
      lastX = event.clientX;
      lastY = event.clientY;
    });

    const endPointer = event => {
      if (event.pointerId === activePointerId) {
        activePointerId = null;
      }
    };
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);

    stage.addEventListener(
      'touchstart',
      event => {
        if (!usePreventDefault || isControl(event.target)) return;
        const touch = event.touches[0];
        if (!touch) return;
        touchDragging = true;
        lastX = touch.clientX;
        lastY = touch.clientY;
        event.preventDefault();
      },
      {passive: false}
    );

    stage.addEventListener(
      'touchmove',
      event => {
        if (!usePreventDefault || !touchDragging) return;
        const touch = event.touches[0];
        if (!touch) return;
        event.preventDefault();
        panBy(touch.clientX - lastX, touch.clientY - lastY);
        lastX = touch.clientX;
        lastY = touch.clientY;
      },
      {passive: false}
    );

    const endTouch = () => {
      touchDragging = false;
    };
    stage.addEventListener('touchend', endTouch, {passive: true});
    stage.addEventListener('touchcancel', endTouch, {passive: true});

    root.querySelector('[data-map-zoom-in]').addEventListener('click', () => {
      zoom = clamp(zoom + 0.2, 0.8, 2.0);
      render();
    });
    root.querySelector('[data-map-zoom-out]').addEventListener('click', () => {
      zoom = clamp(zoom - 0.2, 0.8, 2.0);
      render();
    });
    root.querySelector('[data-map-reset]').addEventListener('click', () => {
      x = 0;
      y = 0;
      zoom = 1;
      render();
    });
    modeBtn.addEventListener('click', () => {
      usePreventDefault = !usePreventDefault;
      touchTarget.classList.toggle('touch-none', !usePreventDefault);
      modeLabel.textContent = usePreventDefault
        ? 'JS preventDefault()'
        : 'touch-action: none';
      modeBtn.textContent = usePreventDefault
        ? 'Use touch-action: none'
        : 'Use JS preventDefault';
    });
    render();
  };

  document.querySelectorAll('[data-lightbox]').forEach(initLightbox);
  document.querySelectorAll('[data-chat]').forEach(initChat);
  document.querySelectorAll('[data-map]').forEach(initMap);
})();
