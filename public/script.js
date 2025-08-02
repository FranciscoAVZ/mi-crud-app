// script.js: Lógica front-end para consumir la API de tareas
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('task-form');
  const titleInput = document.getElementById('title');
  const dueDateInput = document.getElementById('dueDate');
  const tasksList = document.getElementById('tasks');
  let editingId = null;

  // Cargar y mostrar tareas
  async function loadTasks() {
    const res = await fetch('/api/tasks');
    const tasks = await res.json();
    tasksList.innerHTML = '';
    tasks.forEach(renderTask);
  }

  // Renderizar una tarea en el DOM
  function renderTask(task) {
    const li = document.createElement('li');
    li.dataset.id = task.id;
    li.innerHTML = `
      <span>${task.title} <em>(${task.dueDate || 'Sin fecha'})</em></span>
      <div>
        <button class="edit">Editar</button>
        <button class="delete">Eliminar</button>
      </div>
    `;
    li.querySelector('.delete').addEventListener('click', () => deleteTask(task.id));
    li.querySelector('.edit').addEventListener('click', () => startEdit(task));
    tasksList.appendChild(li);
  }

  // Agregar o actualizar tarea
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const taskData = {
      title: titleInput.value,
      dueDate: dueDateInput.value
    };

    if (editingId) {
      await fetch(`/api/tasks/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      editingId = null;
      form.querySelector('button').textContent = 'Agregar';
    } else {
      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
    }

    form.reset();
    loadTasks();
  });

  // Eliminar tarea
  async function deleteTask(id) {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    loadTasks();
  }

  // Comenzar edición
  function startEdit(task) {
    titleInput.value = task.title;
    dueDateInput.value = task.dueDate;
    editingId = task.id;
    form.querySelector('button').textContent = 'Actualizar';
  }

  // Inicializar
  loadTasks();
});