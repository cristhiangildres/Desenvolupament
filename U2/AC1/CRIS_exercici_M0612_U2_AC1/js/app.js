// Estat centralitzat de la interfície
const state = {
  mode: 'select', // 'select' | 'draw'
  selectedItem: null,
  isDraggingItem: false,
  dragOffset: { x: 0, y: 0 },
  isDrawing: false,
  drawStart: { x: 0, y: 0 },
  cursorCoords: { x: 0, y: 0 },
  zoom: 1,
  topZIndex: 10
};

// Referències al DOM
const boardViewport = document.querySelector('.board-viewport');
const board = document.getElementById('planogram-board');
const canvas = document.getElementById('zones-canvas');
const ctx = canvas.getContext('2d');
const statusBar = document.getElementById('status-bar');
const contextMenu = document.getElementById('context-menu');

const btnSelect = document.getElementById('btn-mode-select');
const btnDraw = document.getElementById('btn-mode-draw');
const btnClear = document.getElementById('btn-clear-canvas');
const btnSave = document.getElementById('btn-save');
const btnExport = document.getElementById('btn-export');

// Ajust inicial de resolució del canvas
function resizeCanvas() {
  canvas.width = board.clientWidth;
  canvas.height = board.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- PAS 1: Coordenades relatives (ajustades al zoom) i monitoratge ---
function getBoardCoords(e) {
  // TODO: Retornar { x, y } arrodonits relatius a #planogram-board tenint en compte state.zoom
  const boardRecct = board.getBoundingClientRect();
  const x = Math.round((e.clientX - boardRecct.left)/state.zoom);
  const y = Math.round((e.clientY - boardRecct.top)/state.zoom);
  return {x,y};
}
// TODO: Actualitzar state.cursorCoords en moure el punter pel tauler
board.addEventListener('pointermove', (e) => { state.cursorCoords = getBoardCoords(e) });
// --- PAS 2: Drag & Drop des del catàleg ---
// TODO: Configurar dragstart a .catalog-item, dragover / drop a board i createPlacedItem(data, x, y)
const items = document.querySelectorAll('.catalog-item');
items.forEach(item => {
  item.addEventListener('dragstart',(e)=>{e.dataTransfer.setData('application/json',JSON.stringify({
    name:item.textContent,
    type:item.dataset.type,
    color:item.dataset.color,
  }))})
});
board.addEventListener('dragover',(e)=>{e.preventDefault()});

board.addEventListener('drop', (e) => {
  e.preventDefault();
  const { x, y } = getBoardCoords(e);

  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    const file = e.dataTransfer.files[0];
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      createPlacedItem({ name: file.name, type: 'Imatge', color: '#64748b' }, x, y, url);
    }
  } else {
    const data = JSON.parse(e.dataTransfer.getData('application/json'));
    createPlacedItem(data, x, y);
  }
})
function createPlacedItem(data,x,y,imageUrl) {

  const div = document.createElement('div');

  div.classList.add('placed-item');
  div.textContent = data.name;
  div.style.backgroundColor = data.color;

  div.dataset.baseName = data.name;
  div.dataset.type = data.type;
  div.dataset.color = data.color;

  div.style.left = (x - 55) + 'px';
  div.style.top = (y - 30) + 'px';

  if (imageUrl) {
    div.style.backgroundImage = `url(${imageUrl})`;
    div.style.backgroundSize = 'cover';
  }

  board.appendChild(div);
  observer.observe(div);
  return div;
}
// --- PAS 3: Selecció i moviment lliure (Pointer Events) ---
// TODO: Gestionar pointerdown, pointermove i pointerup per moure .placed-item
board.addEventListener('pointerdown',(e)=>{
  if (state.mode !== 'select') {
    return;
  }
  const item = e.target.closest('.placed-item');

  if (state.selectedItem) {
    state.selectedItem.classList.remove('selected');
  }
  state.selectedItem = item;
  if (item){
    item.classList.add('selected');

    const {x, y} = getBoardCoords(e);

    state.dragOffset.x = x - item.offsetLeft;
    state.dragOffset.y = y - item.offsetTop;

    state.isDraggingItem = true;

    item.setPointerCapture(e.pointerId);
  }
})
board.addEventListener('pointermove',(e)=>{
  if (!state.isDraggingItem) {
    return;
  }
  const { x, y } = getBoardCoords(e);

  let newX = x - state.dragOffset.x;
  let newY = y - state.dragOffset.y;

  newX = Math.max(0, Math.min(newX, board.clientWidth - state.selectedItem.offsetWidth));
  newY = Math.max(0, Math.min(newY, board.clientHeight - state.selectedItem.offsetHeight));

  state.selectedItem.style.left = newX + 'px';
  state.selectedItem.style.top = newY + 'px';
})

board.addEventListener('pointerup', (e) => {
  if (!state.isDraggingItem) return;
  state.isDraggingItem = false;
  state.selectedItem.releasePointerCapture(e.pointerId);
});
// --- PAS 4: Control per teclat (Keyboard Events) ---
// TODO: Moure amb fletxes (+ Shift per salts de 10px) i esborrar amb Delete/Backspace
window.addEventListener('keydown', (e) => {
  if (!state.selectedItem) return;
  const item = state.selectedItem;

  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    item.remove();
    state.selectedItem = null;
    return;
  }

  const paso = e.shiftKey ? 10 : 1;
  let x = item.offsetLeft;
  let y = item.offsetTop;

  if (e.key === 'ArrowUp') {
    y -= paso;
  } else if (e.key === 'ArrowDown') {
    y += paso;
  } else if (e.key === 'ArrowLeft') {
    x -= paso;
  } else if (e.key === 'ArrowRight') {
    x += paso;
  } else {
    return;
  }

  e.preventDefault();

  x = Math.max(0, Math.min(x, board.clientWidth - item.offsetWidth));
  y = Math.max(0, Math.min(y, board.clientHeight - item.offsetHeight));

  item.style.left = x + 'px';
  item.style.top = y + 'px';
});

// --- PAS 5: Dibuix en Canvas i requestAnimationFrame ---
// TODO: Canvi de modes, dibuix de rectangles amb previsualització, etiquetatge i bucle rAF
btnSelect.addEventListener('click', () => {
  state.mode = 'select';
  canvas.style.pointerEvents = 'none';
  btnSelect.classList.add('active');
  btnDraw.classList.remove('active');
});

btnDraw.addEventListener('click', () => {
  state.mode = 'draw';
  canvas.style.pointerEvents = 'auto';
  btnDraw.classList.add('active');
  btnSelect.classList.remove('active');
});

btnClear.addEventListener('click', () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

let snapshot = null;

canvas.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'draw') return;
  state.isDrawing = true;
  state.drawStart = getBoardCoords(e);
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!state.isDrawing) return;
  const { x, y } = getBoardCoords(e);
  ctx.putImageData(snapshot, 0, 0);
  ctx.strokeRect(state.drawStart.x, state.drawStart.y, x - state.drawStart.x, y - state.drawStart.y);
});

canvas.addEventListener('pointerup', (e) => {
  if (!state.isDrawing) return;
  state.isDrawing = false;
  canvas.releasePointerCapture(e.pointerId);

  const { x, y } = getBoardCoords(e);
  const nom = prompt('Nom de la zona:');

  ctx.fillText(nom, Math.min(state.drawStart.x, x) + 5, Math.min(state.drawStart.y, y) + 15);
});

function updateStatusLoop() {
  const { x, y } = state.cursorCoords;
  const zoom = Math.round(state.zoom * 100);
  const nom = state.selectedItem ? state.selectedItem.dataset.baseName : 'Cap';
  statusBar.textContent = `Coords: X: ${x}, Y: ${y} | Zoom: ${zoom}% | Seleccionat: ${nom}`;
  requestAnimationFrame(updateStatusLoop);
}
requestAnimationFrame(updateStatusLoop);

// --- PAS 6: ResizeObserver (facings) i WheelEvent (Zoom) ---
// TODO: Observar amplada de .placed-item i implementar Ctrl + Roda del ratolí
const observer = new ResizeObserver((entries) => {
  for (const entry of entries) {
    const el = entry.target;
    const facings = Math.max(1, Math.round(entry.contentRect.width / 110));
    if (facings > 1) {
      el.textContent = `${el.dataset.baseName} (x${facings})`;
    } else {
      el.textContent = el.dataset.baseName;
    }
  }
});

boardViewport.addEventListener('wheel', (e) => {
  if (!e.ctrlKey) return;
  e.preventDefault();
  const zoom = e.deltaY < 0 ? state.zoom + 0.1 : state.zoom - 0.1;
  state.zoom = Math.min(2, Math.max(0.5, zoom));
  board.style.transform = `scale(${state.zoom})`;
}, { passive: false });

// --- PAS 7: Menú contextual personalitzat (contextmenu) ---
// TODO: Mostrar #context-menu amb clic dret i implementar duplicar, portar al davant i eliminar
board.addEventListener('contextmenu', (e) => {
  const item = e.target.closest('.placed-item');
  if (!item) return;
  e.preventDefault();
  if (state.selectedItem) {
    state.selectedItem.classList.remove('selected');
  }
  state.selectedItem = item;
  item.classList.add('selected');
  contextMenu.style.left = e.clientX + 'px';
  contextMenu.style.top = e.clientY + 'px';
  contextMenu.hidden = false;
});

window.addEventListener('click', () => {
  contextMenu.hidden = true;
});

contextMenu.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  const item = state.selectedItem;
  if (!li || !item) return;

  if (li.dataset.action === 'duplicate') {
    const clone = item.cloneNode(true);
    clone.style.left = (item.offsetLeft + 20) + 'px';
    clone.style.top = (item.offsetTop + 20) + 'px';
    board.appendChild(clone);
    observer.observe(clone);
    item.classList.remove('selected');
    state.selectedItem = clone;
  } else if (li.dataset.action === 'front') {
    state.topZIndex++;
    item.style.zIndex = state.topZIndex;
  } else if (li.dataset.action === 'delete') {
    item.remove();
    state.selectedItem = null;
  }
});

// --- PAS 8: Importació d'imatges locals (dataTransfer.files + ObjectURL) ---
// TODO: Suportar arrossegar fitxers d'imatge des de l'escriptori al drop del board

// Código en el PAS 2

// --- PAS 9: Persistència (localStorage), beforeunload i Exportació PNG ---
// TODO: Avís de sortida, desar/carregar estat i exportar composició a PNG
window.addEventListener('beforeunload', (e) => {
  if (board.querySelector('.placed-item')) {
    e.preventDefault();
  }
});

btnSave.addEventListener('click', () => {
  const dades = [...board.querySelectorAll('.placed-item')].map((el) => ({
    baseName: el.dataset.baseName,
    type: el.dataset.type,
    color: el.dataset.color,
    left: el.offsetLeft,
    top: el.offsetTop,
    width: el.offsetWidth,
    zIndex: el.style.zIndex
  }));
  localStorage.setItem('planograma_data', JSON.stringify(dades));
});

function loadPlanogram() {
  const dades = JSON.parse(localStorage.getItem('planograma_data'));
  if (!dades) return;

  dades.forEach((d) => {
    const el = createPlacedItem({ name: d.baseName, type: d.type, color: d.color }, 0, 0);
    el.style.left = d.left + 'px';
    el.style.top = d.top + 'px';
    el.style.width = d.width + 'px';
    el.style.zIndex = d.zIndex;
  });
}
loadPlanogram();

btnExport.addEventListener('click', () => {
  const out = document.createElement('canvas');
  out.width = board.clientWidth;
  out.height = board.clientHeight;
  const octx = out.getContext('2d');

  octx.fillStyle = '#ffffff';
  octx.fillRect(0, 0, out.width, out.height);
  octx.drawImage(canvas, 0, 0);

  board.querySelectorAll('.placed-item').forEach((el) => {
    octx.fillStyle = el.dataset.color;
    octx.fillRect(el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight);
    octx.fillStyle = '#ffffff';
    octx.fillText(el.textContent, el.offsetLeft + 8, el.offsetTop + 35);
  });

  const a = document.createElement('a');
  a.href = out.toDataURL('image/png');
  a.download = 'planograma.png';
  a.click();
});