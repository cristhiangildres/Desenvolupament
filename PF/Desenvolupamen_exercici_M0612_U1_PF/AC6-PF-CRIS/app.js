let state = [
  { id: '101', title: 'Dissenyar base de dades', description: 'Crear esquema ERD', status: 'todo' },
  { id: '102', title: 'Configurar servidor Node', description: 'Express i CORS', status: 'in-progress' }
];

const board = document.getElementById('board');
const form = document.getElementById('new-task-form');
const template = document.getElementById('task-card-template');

document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  renderAllTasks();
  setupEventListeners();
  updateTaskCount();
  initSortable(); // Funcionalidad 1
}

// MÒDUL 1 & 2
function createTaskCard(task) {
  // TODO M1.1: Clonar el template (.content.cloneNode(true))
  const clone = template.content.cloneNode(true);
  // TODO M2.1: Assignar l'ID a l'atribut data-task-id de la targeta
  clone.querySelector('.task-card').dataset.taskId = task.id;
  // TODO M1.2: Omplir el títol (.task-title) i descripció (.task-desc)
  clone.querySelector('.task-title').textContent = task.title;
  clone.querySelector('.task-desc').textContent = task.description;
  // TODO M2.2: Assignar el valor del select (.task-status-select) segons task.status
  clone.querySelector('.task-status-select').value = task.status;
  // TODO M2.3: Si task.status === 'done', afegir la classe 'completed'
  if (task.status === 'done') {
    clone.querySelector('.task-card').classList.add('completed');
  }
  // TODO M1.3: Retornar el node clonat
  return clone;
}

function renderAllTasks() {
  // TODO M1.4: Netejar els contenidors i renderitzar les tasques de 'state' al seu contenidor corresponent
  document.querySelectorAll('.column-content').forEach(column=>{
    column.innerHTML = '';
  })
  state.forEach(task => {
    const card = createTaskCard(task);
    const column = document.querySelector("#" + task.status + "-list");
    column.append(card);
  });
}

function setupEventListeners() {
  document.getElementById('btn-help').addEventListener('click', startTour); // Funcionalidad 2

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // TODO M2.4: Afegir nova tasca a 'state' i renderitzar-la al DOM
    const title = document.getElementById('task-title-input').value;
    const description = document.getElementById('task-desc-input').value;
    const status = document.getElementById('task-status-select').value;
    
    const newTask = {
      id: Date.now().toString(),
      title: title,
      description: description,
      status: status
    };

    state.push(newTask);

    renderAllTasks();

    form.reset();

    updateTaskCount();
  });

  // TODO M2.5: Escoltar l'esdeveniment 'change' al board per quan es canvia l'estat del select:
  board.addEventListener('change',(e) => {
    const target = e.target;

    if (target.matches('.task-status-select')) {
  // - Trobar la targeta amb closest('.task-card')
      const card = target.closest('.task-card');
  // - Llegir el nou estat i moure la targeta al seu contenidor (#todo-list, #in-progress-list, #done-list) amb appendChild
      const newStatus = target.value;
      const column = document.querySelector('#' + newStatus + '-list');
      column.appendChild(card);
  // - Actualitzar l'estat a 'state' i la classe '.completed'
      const task = state.find(t => t.id === card.dataset.taskId);
      task.status = newStatus;

      if (newStatus === 'done') {
        card.classList.add('completed');
      } else {
        card.classList.remove('completed');
      }
    }
  })
  
  board.addEventListener('click', (e) => {
    const target = e.target;
    const card = target.closest('.task-card'); 
    // TODO M4: Acordió (closest + nextElementSibling + .collapsed)
    const header = target.closest('.column-header');
    if (header) {
      const content = header.nextElementSibling;
      content.classList.toggle('collapsed');
      header.querySelector('.toggle-icon').textContent =
        content.classList.contains('collapsed') ? '▲' : '▼';
    }
    // TODO M2: Botó eliminar (closest + dataset.taskId + .remove())
    if (card && target.matches('.btn-delete')) {
      state = state.filter(t => t.id !== card.dataset.taskId);
      card.remove();
      updateTaskCount();
    }
    // TODO M3: Botons pujar/baixar (previousElementSibling / nextElementSibling + insertBefore)
    if (card && target.matches('.btn-up') && card.previousElementSibling) {
      card.parentElement.insertBefore(card, card.previousElementSibling);
    }
    if (card && target.matches('.btn-down') && card.nextElementSibling) {
      card.parentElement.insertBefore(card.nextElementSibling, card);
    }

  });
}

// ============================================================
// FUNCIONALIDAD 1: SORTABLEJS (ARRASTRAR TARJETAS ENTRE COLUMNAS)
// ============================================================
function initSortable() {
  document.querySelectorAll('.column-content').forEach(column => {
    new Sortable(column, {
      group: 'kanban', // mismo grupo: permite mover entre columnas
      animation: 150,  // animación en ms
      filter: '.actions',     // no arrastra desde el select ni los botones
      preventOnFilter: false, // pero deja que sigan funcionando
      onEnd: onCardDrop // se ejecuta al soltar una tarjeta
    });
  });
}

// ============================================================
// ACTUALIZA STATE AL SOLTAR UNA TARJETA
// ============================================================
function onCardDrop(e) {
  const card = e.item;
  const newStatus = e.to.id.replace('-list', ''); // 'done-list' -> 'done'
  const task = state.find(t => t.id === card.dataset.taskId);

  task.status = newStatus;
  card.querySelector('.task-status-select').value = newStatus;
  card.classList.toggle('completed', newStatus === 'done');

  syncStateOrder();

  if (onTourDrop) onTourDrop(card, newStatus); // avisa al tutorial si está abierto
}

// ============================================================
// ORDENA STATE SEGÚN EL ORDEN DE LAS TARJETAS EN PANTALLA
// ============================================================
function syncStateOrder() {
  const ids = [...document.querySelectorAll('.task-card')].map(c => c.dataset.taskId);
  state.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

// ============================================================
// FUNCIONALIDAD 2: TUTORIAL CON DRIVER.JS (EXPLICA SORTABLEJS)
// ============================================================
let onTourDrop = null; // función que avisa al tutorial al soltar una tarjeta

function startTour() {
  // Abre las columnas plegadas para que se vean las tarjetas
  document.querySelectorAll('.column-content.collapsed').forEach(col => {
    col.classList.remove('collapsed');
    col.previousElementSibling.querySelector('.toggle-icon').textContent = '▼';
  });

  let exampleCreated = false; // evita crear la tarea de ejemplo dos veces
  let movingByButton = false; // true mientras la tarjeta se mueve con Següent

  // Mueve la tarjeta de ejemplo a una columna (si se pulsa Següent sin arrastrar)
  const moveExampleTo = (status) => {
    const card = document.querySelector('.tour-example');
    const list = document.getElementById(status + '-list');
    if (!card || card.parentElement === list) return;
    list.appendChild(card);
    movingByButton = true;
    onCardDrop({ item: card, to: list }); // misma lógica que al arrastrar
    movingByButton = false;
  };

  // Si el usuario arrastra la tarjeta a la columna pedida, avanza solo
  onTourDrop = (card, status) => {
    if (movingByButton || !card.classList.contains('tour-example')) return;
    const step = driverObj.getActiveIndex();
    if ((step === 1 && status === 'in-progress') || (step === 2 && status === 'done')) {
      setTimeout(() => driverObj.moveNext(), 400); // deja ver la animación
    }
  };

  const driverObj = window.driver.js.driver({
    showProgress: true, // muestra "1 de 6"
    progressText: '{{current}} de {{total}}',
    nextBtnText: 'Següent →',
    prevBtnText: '← Anterior',
    doneBtnText: 'Entesos!',
    popoverClass: 'kanban-tour', // clase para darle nuestro estilo
    // Limpia al cerrar el tutorial
    onDestroyed: () => {
      onTourDrop = null;
      document.querySelector('.tour-example')?.classList.remove('tour-example');
    },
    steps: [
      {
        element: '#new-task-form',
        popover: {
          title: "📝 1. Crea una tasca d'exemple",
          description: "Hem omplert el formulari amb una tasca d'exemple. Prem <b>Següent</b> per afegir-la al tauler.",
          onNextClick: () => {
            // Crea la tarea una sola vez, usando el formulario de la AC6
            if (!exampleCreated) {
              form.requestSubmit();
              exampleCreated = true;
              // Marca la tarjeta nueva para poder seguirla
              const newId = state[state.length - 1].id;
              document.querySelector(`.task-card[data-task-id="${newId}"]`).classList.add('tour-example');
            }
            driverObj.moveNext();
          }
        },
        // Rellena el formulario al mostrar el paso
        onHighlightStarted: () => {
          if (exampleCreated) return;
          document.getElementById('task-title-input').value = "Tasca d'exemple";
          document.getElementById('task-desc-input').value = "Arrossega'm a una altra columna!";
          document.getElementById('task-status-select').value = 'todo';
        }
      },
      {
        element: '#board', // se ilumina todo el tablero para poder arrastrar
        popover: {
          title: "🖐️ 2. Arrossega-la a 'En procés'",
          description: "Agafa la targeta que brilla en taronja (mantén premut) i deixa-la a la columna <b>En procés</b>. Si prems <b>Següent</b>, es mourà sola.",
          side: 'bottom',
          onNextClick: () => { moveExampleTo('in-progress'); driverObj.moveNext(); }
        }
      },
      {
        element: '#board',
        popover: {
          title: "✅ 3. Ara porta-la a 'Completat'",
          description: "Molt bé! L'estat ha canviat sol. Ara arrossega-la a la columna <b>Completat</b>, o prem <b>Següent</b>.",
          side: 'bottom',
          onNextClick: () => { moveExampleTo('done'); driverObj.moveNext(); }
        }
      },
      { element: '#board', popover: { title: '4. Reordena dins la columna', description: 'També pots arrossegar una targeta amunt o avall dins la mateixa columna. Les franges grogues mostren on caurà.', side: 'bottom' } },
      { element: '.tour-example .actions', popover: { title: '5. Zona sense arrossegar', description: "El selector i els botons continuen funcionant; des d'aquí no s'arrossega." } },
      { element: '#global-badge', popover: { title: '🎉 Tot queda guardat', description: "Els canvis s'actualitzen a l'aplicació a l'instant." } }
    ]
  });

  driverObj.drive(); // arranca el tour
}

// MÒDUL 5: WEB COMPONENT
class TaskBadge extends HTMLElement {
  constructor() {
    super();
    // TODO M5.1: Attach shadow root
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() { this.render(); }
  static get observedAttributes() { return ['count']; }
  attributeChangedCallback(name, oldValue, newValue) { if (oldValue !== newValue) this.render(); }

  render() {
    // TODO M5.2: Renderització de l'etiqueta
    const val = this.getAttribute('count') || '0';
    this.shadowRoot.innerHTML = `
      <style>
        .badge { background: transparent; color: #ece6db; border: 1px solid #4a463f; font-weight: 600; font-size: 0.85rem; padding: 7px 14px; border-radius: 999px; }
      </style>
      <span class="badge">Tasques: ${val}</span>
    `;
  }
}
customElements.define('task-badge', TaskBadge);

function updateTaskCount() {
  // TODO M5.3: Actualitzar l'atribut count de #global-badge
  const total = document.querySelectorAll('.task-card').length;
  document.getElementById('global-badge').setAttribute('count', total);
}