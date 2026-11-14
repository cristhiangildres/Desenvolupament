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
        .badge { background: purple; color: white; padding: 4px 8px; border-radius: 12px; }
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