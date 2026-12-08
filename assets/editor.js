(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const svg = $('campusMap');
  if (!svg || !window.renderZephyrMapContent) return;

  const STORAGE_KEY = 'zephyr-2026-campus-editor-v1';
  const NS = 'http://www.w3.org/2000/svg';
  let items = [];
  let selectedId = null;
  let mode = 'select';
  let draftPoints = [];
  let pendingImage = null;
  let drag = null;
  let sequence = 0;

  const clone = value => JSON.parse(JSON.stringify(value));
  const selected = () => items.find(item => item.id === selectedId) || null;
  const makeId = () => 'map-' + Date.now().toString(36) + '-' + (++sequence).toString(36);
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const cleanName = value => String(value || '').trim().slice(0, 100);

  let handlesLayer = svg.querySelector('#editorHandleLayer');
  if (!handlesLayer) {
    handlesLayer = document.createElementNS(NS, 'g');
    handlesLayer.setAttribute('id', 'editorHandleLayer');
    svg.appendChild(handlesLayer);
  }

  function status(message, bad = false) {
    $('editorStatus').textContent = message;
    $('editorStatus').classList.toggle('is-error', bad);
  }

  function saveLocal(showMessage = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, items }));
      if (showMessage) status('Draft saved in this browser. Export the JSON file to publish changes for everyone.');
    } catch (_) {
      status('Browser storage is full. Export your map-content.json file now to keep these changes.', true);
    }
  }

  function mapPoint(event) {
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const matrix = svg.getScreenCTM();
    if (!matrix) return [0, 0];
    const transformed = point.matrixTransform(matrix.inverse());
    return [clamp(transformed.x, 0, 1980), clamp(transformed.y, 0, 900)];
  }

  function makeHandle(x, y, attrs = {}) {
    const el = document.createElementNS(NS, 'circle');
    el.setAttribute('cx', x);
    el.setAttribute('cy', y);
    el.setAttribute('r', attrs.r || 10);
    el.setAttribute('class', attrs.className || 'editor-handle');
    if (attrs.vertex !== undefined) el.setAttribute('data-vertex-index', attrs.vertex);
    if (attrs.resize) el.setAttribute('data-image-resize', 'true');
    handlesLayer.appendChild(el);
  }

  function drawHandles() {
    handlesLayer.replaceChildren();
    const item = selected();
    if (!item) return;
    if (item.type === 'path') {
      item.points.forEach((point, index) => makeHandle(point[0], point[1], { vertex: index, r: 10 }));
    } else if (item.type === 'image') {
      const angle = (Number(item.rotation) || 0) * Math.PI / 180;
      const dx = Number(item.width) / 2, dy = Number(item.height) / 2;
      const x = Number(item.x) + dx * Math.cos(angle) - dy * Math.sin(angle);
      const y = Number(item.y) + dx * Math.sin(angle) + dy * Math.cos(angle);
      makeHandle(x, y, { resize: true, r: 11, className: 'editor-handle editor-resize-handle' });
    }
  }

  function updateProperties() {
    const item = selected();
    const enabled = !!item;
    ['itemName','itemColor','itemSize','itemWidth','itemHeight','itemRotation','itemShowLabel'].forEach(key => {
      $(key).disabled = !enabled;
    });
    $('noSelection').hidden = enabled;
    $('selectedProperties').hidden = !enabled;
    $('deleteItem').disabled = !enabled;
    $('duplicateItem').disabled = !enabled;
    if (!item) {
      $('selectedKind').textContent = 'Nothing selected';
      return;
    }
    $('selectedKind').textContent = item.type === 'path' ? 'Path' : item.type === 'image' ? 'Picture' : 'Item marker';
    if (document.activeElement !== $('itemName')) $('itemName').value = item.name || '';
    $('itemColor').value = item.color || '#16a34a';
    if (document.activeElement !== $('itemSize')) $('itemSize').value = item.type === 'path' ? (item.width || 9) : (item.size || 18);
    if (document.activeElement !== $('itemWidth')) $('itemWidth').value = item.width || 140;
    if (document.activeElement !== $('itemHeight')) $('itemHeight').value = item.height || 100;
    if (document.activeElement !== $('itemRotation')) $('itemRotation').value = item.rotation || 0;
    $('itemShowLabel').checked = item.showLabel !== false;
    $('itemSizeRow').hidden = item.type === 'image';
    $('itemDimensions').hidden = item.type !== 'image';
    $('itemRotationRow').hidden = item.type !== 'image';
  }

  function render(persist = true) {
    const drawItems = items.slice();
    if (mode === 'path' && draftPoints.length) {
      drawItems.push({
        id: '__draft-path__', type: 'path', name: $('newItemName').value || 'New path',
        points: draftPoints, color: $('newColor').value, width: Number($('newSize').value) || 9
      });
    }
    window.renderZephyrMapContent({ version: 1, items: drawItems });
    drawHandles();
    updateProperties();
    saveLocal();
    $('itemCount').textContent = items.length + (items.length === 1 ? ' item' : ' items');
  }

  function setTool(next) {
    mode = next;
    document.querySelectorAll('[data-tool]').forEach(button => {
      button.classList.toggle('is-active', button.dataset.tool === mode);
    });
    svg.classList.toggle('is-drawing-path', mode === 'path');
    svg.classList.toggle('is-placing-image', mode === 'place-image');
    $('finishPath').hidden = mode !== 'path';
    $('cancelPath').hidden = mode !== 'path';
    $('toolHint').textContent = mode === 'path'
      ? 'Click the map to add each point or bend. Select Finish path when it is complete.'
      : mode === 'marker'
        ? 'Click anywhere on the map to place your new named marker.'
        : mode === 'place-image'
          ? 'Click the map where you want the uploaded picture to appear.'
          : 'Select an item to edit it, or drag it to a new position. Select a path and drag its round points to reshape it.';
    drawHandles();
  }

  function selectItem(nextId) {
    selectedId = nextId;
    render();
  }

  function createMarker(point) {
    const item = {
      id: makeId(), type: 'marker', name: cleanName($('newItemName').value) || 'New item marker',
      x: point[0], y: point[1], color: $('newColor').value || '#16a34a',
      size: Number($('newSize').value) || 18, icon: $('newIcon').value.slice(0, 4), showLabel: true
    };
    items.push(item);
    selectedId = item.id;
    setTool('select');
    status('Marker added. Edit its name, colour and size in the right panel.');
    render();
  }

  function addImage(point) {
    if (!pendingImage) return;
    const item = {
      id: makeId(), type: 'image', name: pendingImage.name, src: pendingImage.src,
      x: point[0], y: point[1], width: pendingImage.width, height: pendingImage.height,
      rotation: 0, showLabel: true, color: '#ffffff'
    };
    items.push(item);
    selectedId = item.id;
    pendingImage = null;
    setTool('select');
    status('Picture placed. Drag it to move, use its corner handle to resize, or change rotation.');
    render();
  }

  function finishPath() {
    if (draftPoints.length < 2) {
      status('A path needs at least two points. Click two or more places on the map.', true);
      return;
    }
    const item = {
      id: makeId(), type: 'path', name: cleanName($('newItemName').value) || 'New path',
      points: clone(draftPoints), color: $('newColor').value || '#16a34a',
      width: Number($('newSize').value) || 9, showLabel: true
    };
    items.push(item);
    selectedId = item.id;
    draftPoints = [];
    setTool('select');
    status('Path created. Select it to move the whole line or drag individual points to reshape it.');
    render();
  }

  function duplicateSelected() {
    const item = selected();
    if (!item) return;
    const copy = clone(item);
    copy.id = makeId();
    copy.name = (item.name || 'Item') + ' copy';
    if (copy.type === 'marker' || copy.type === 'image') {
      copy.x = clamp(Number(copy.x) + 28, 0, 1980);
      copy.y = clamp(Number(copy.y) + 28, 0, 900);
    } else {
      copy.points = copy.points.map(p => [clamp(p[0] + 28, 0, 1980), clamp(p[1] + 28, 0, 900)]);
    }
    items.push(copy);
    selectedId = copy.id;
    render();
    status('A copy was created.');
  }

  function deleteSelected() {
    if (!selected()) return;
    items = items.filter(item => item.id !== selectedId);
    selectedId = null;
    render();
    status('Selected item removed.');
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ version: 1, items }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'map-content.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    status('Exported map-content.json. Replace the published file with this export to update all visitor maps.');
  }

  function importItems(parsed) {
    const incoming = Array.isArray(parsed) ? parsed : parsed?.items;
    if (!Array.isArray(incoming)) throw new Error('The file does not contain an items list.');
    if (incoming.length > 500) throw new Error('Please import no more than 500 items at once.');
    items = incoming.filter(item =>
      item && ['path','marker','image'].includes(item.type) &&
      (item.type !== 'path' || Array.isArray(item.points)) &&
      (item.type !== 'image' || typeof item.src === 'string')
    ).map(item => ({ ...item, id: item.id || makeId() }));
    selectedId = null;
    render();
    status('Imported ' + items.length + ' items. Save the draft or export the JSON when ready.');
  }

  function onImageFile(file) {
    if (!file) return;
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) {
      status('Use a PNG, JPG or WebP picture.', true);
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      status('That picture is larger than 8 MB. Please choose a smaller image.', true);
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => status('The picture could not be read.', true);
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => status('The uploaded picture could not be decoded.', true);
      image.onload = () => {
        const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
        const rawWidth = Math.max(20, Math.round(image.naturalWidth * scale));
        const rawHeight = Math.max(20, Math.round(image.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = rawWidth;
        canvas.height = rawHeight;
        const context = canvas.getContext('2d');
        if (!context) {
          status('Image processing is unavailable in this browser.', true);
          return;
        }
        context.drawImage(image, 0, 0, rawWidth, rawHeight);
        const preferred = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
        let src = canvas.toDataURL(preferred, 0.88);
        if (src.length > 2500000) src = canvas.toDataURL('image/webp', 0.82);
        const fit = Math.min(1, 180 / Math.max(rawWidth, rawHeight));
        pendingImage = {
          src, name: file.name.replace(/\.[^.]+$/, '').slice(0, 100),
          width: Math.round(rawWidth * fit), height: Math.round(rawHeight * fit)
        };
        setTool('place-image');
        status('Picture loaded. Now click the map to place it.');
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function loadPublished() {
    fetch('../assets/map-content.json', { cache: 'no-store' })
      .then(response => {
        if (!response.ok) throw new Error('Published map file unavailable');
        return response.json();
      })
      .then(content => {
        items = Array.isArray(content.items) ? clone(content.items) : [];
        selectedId = null;
        try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
        render();
        status('Loaded the currently published map-content.json.');
      })
      .catch(() => status('Could not load the published file. Check your connection and reload.', true));
  }

  function bind() {
    document.querySelectorAll('[data-tool]').forEach(button => {
      button.addEventListener('click', () => {
        if (button.dataset.tool === 'image') { $('imageUpload').click(); return; }
        if (button.dataset.tool === 'path') draftPoints = [];
        setTool(button.dataset.tool);
        render();
      });
    });
    $('finishPath').addEventListener('click', finishPath);
    $('cancelPath').addEventListener('click', () => { draftPoints = []; setTool('select'); render(); });
    $('imageUpload').addEventListener('change', event => {
      onImageFile(event.target.files?.[0]);
      event.target.value = '';
    });
    $('deleteItem').addEventListener('click', deleteSelected);
    $('duplicateItem').addEventListener('click', duplicateSelected);
    $('saveDraft').addEventListener('click', () => saveLocal(true));
    $('exportJson').addEventListener('click', exportJson);
    $('importJsonButton').addEventListener('click', () => $('importJson').click());
    $('importJson').addEventListener('change', event => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try { importItems(JSON.parse(String(reader.result))); }
        catch (error) { status(error.message || 'Could not import the JSON file.', true); }
      };
      reader.onerror = () => status('Could not read that JSON file.', true);
      reader.readAsText(file);
      event.target.value = '';
    });
    $('loadPublished').addEventListener('click', loadPublished);
    $('clearDraft').addEventListener('click', () => {
      if (!confirm('Remove all items from this local draft? This does not change the public map file.')) return;
      items = []; selectedId = null; draftPoints = []; render(); status('Local draft cleared.');
    });

    $('itemName').addEventListener('input', event => updateSelected('name', event.target.value));
    $('itemColor').addEventListener('input', event => updateSelected('color', event.target.value));
    $('itemSize').addEventListener('input', event => updateSelected('size', event.target.value));
    $('itemWidth').addEventListener('input', event => updateSelected('width', event.target.value));
    $('itemHeight').addEventListener('input', event => updateSelected('height', event.target.value));
    $('itemRotation').addEventListener('input', event => updateSelected('rotation', event.target.value));
    $('itemShowLabel').addEventListener('change', event => updateSelected('showLabel', event.target.checked));

    svg.addEventListener('pointerdown', event => {
      const point = mapPoint(event);
      if (mode === 'path') {
        draftPoints.push(point);
        render();
        status('Path has ' + draftPoints.length + ' points. Continue clicking or finish the path.');
        return;
      }
      if (mode === 'marker') { createMarker(point); return; }
      if (mode === 'place-image') { addImage(point); return; }

      const vertex = event.target.closest('[data-vertex-index]');
      const resize = event.target.closest('[data-image-resize]');
      const object = event.target.closest('[data-object-id]');
      if (vertex && selected()?.type === 'path') {
        drag = { kind: 'vertex', index: Number(vertex.getAttribute('data-vertex-index')), start: point };
        svg.setPointerCapture?.(event.pointerId);
        event.preventDefault();
        return;
      }
      if (resize && selected()?.type === 'image') {
        drag = { kind: 'resize', start: point, width: Number(selected().width), height: Number(selected().height) };
        svg.setPointerCapture?.(event.pointerId);
        event.preventDefault();
        return;
      }
      if (object) {
        const objectId = object.getAttribute('data-object-id');
        selectItem(objectId);
        const item = selected();
        if (!item) return;
        drag = { kind: 'move', start: point, original: clone(item) };
        svg.setPointerCapture?.(event.pointerId);
        event.preventDefault();
      } else {
        selectItem(null);
      }
    });

    svg.addEventListener('pointermove', event => {
      if (!drag) return;
      const point = mapPoint(event);
      const dx = point[0] - drag.start[0], dy = point[1] - drag.start[1];
      const item = selected();
      if (!item) return;
      if (drag.kind === 'move') {
        if (item.type === 'path') item.points = drag.original.points.map(p => [clamp(p[0] + dx, 0, 1980), clamp(p[1] + dy, 0, 900)]);
        else { item.x = clamp(drag.original.x + dx, 0, 1980); item.y = clamp(drag.original.y + dy, 0, 900); }
      } else if (drag.kind === 'vertex' && item.type === 'path') {
        item.points[drag.index] = point;
      } else if (drag.kind === 'resize' && item.type === 'image') {
        item.width = clamp(drag.width + dx * 2, 12, 1200);
        item.height = clamp(drag.height + dy * 2, 12, 1200);
      }
      render();
    });
    const finishDrag = () => { if (drag) { drag = null; saveLocal(); } };
    svg.addEventListener('pointerup', finishDrag);
    svg.addEventListener('pointercancel', finishDrag);
    $('mapBack').addEventListener('click', () => window.location.href = '../');
  }

  function updateSelected(field, value) {
    const item = selected();
    if (!item) return;
    if (field === 'name') item.name = cleanName(value);
    else if (field === 'color') item.color = value;
    else if (field === 'size') {
      if (item.type === 'path') item.width = clamp(Number(value) || 9, 1, 80);
      else item.size = clamp(Number(value) || 18, 5, 60);
    } else if (field === 'width') item.width = clamp(Number(value) || 140, 12, 1200);
    else if (field === 'height') item.height = clamp(Number(value) || 100, 12, 1200);
    else if (field === 'rotation') item.rotation = clamp(Number(value) || 0, -360, 360);
    else if (field === 'showLabel') item.showLabel = !!value;
    render();
  }

  function start() {
    items = window.ZEPHYR_MAP_CONTENT && Array.isArray(window.ZEPHYR_MAP_CONTENT.items)
      ? clone(window.ZEPHYR_MAP_CONTENT.items) : [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.items)) items = parsed.items;
        status('Restored your saved draft from this browser.');
      } else status('Loaded the published layout. Your edits are saved in this browser until exported.');
    } catch (_) { status('Loaded the published layout. Browser storage is unavailable.', true); }
    bind();
    setTool('select');
    render();
  }

  if (window.__ZEPHYR_MAP_CONTENT_READY__) start();
  else window.addEventListener('zephyr-map-content-ready', start, { once: true });
})();