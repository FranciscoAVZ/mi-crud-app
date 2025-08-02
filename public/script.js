document.addEventListener('DOMContentLoaded', () => {

  const loginSection = document.getElementById('login-section');
  const loginForm    = document.getElementById('login-form');
  const loginError   = document.getElementById('login-error');

  const dashboard    = document.getElementById('dashboard');
  const form         = document.getElementById('task-form');
  const titleInput   = document.getElementById('title');
  const dueDateInput = document.getElementById('dueDate');
  const tasksList    = document.getElementById('tasks');
  let editingId      = null;


  const VALID_USER = { username: 'admin', password: 'admin' };
  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    const user = loginForm.username.value.trim();
    const pass = loginForm.password.value;
    if (user === VALID_USER.username && pass === VALID_USER.password) {
      loginSection.classList.add('hidden');
      dashboard.classList.remove('hidden');
      loadTasks();
    } else {
      loginError.textContent = 'Usuario o contraseña incorrectos';
    }
  });

  
  function isValidTitle(str) {
    return /^[A-Za-z0-9 ]{3,}$/.test(str);
  }


  function formatDateISO(iso) {
    if (!iso) return 'Sin fecha';
    const d = new Date(iso);
    return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
  }


  async function loadTasks() {
    const res   = await fetch('/api/tasks');
    const tasks = await res.json();
    tasksList.innerHTML = '';
    tasks.forEach(renderTask);
  }

  function renderTask(task) {
    const li = document.createElement('li');
    li.dataset.id = task.id;
    li.innerHTML = `
      <span>
        ${task.title} 
        <em>(${formatDateISO(task.dueDate)})</em>
      </span>
      <div>
        <button class="edit">Editar</button>
        <button class="delete">Eliminar</button>
        <button class="pay">Pagar</button>
      </div>
    `;

    li.querySelector('.delete').addEventListener('click', () => deleteTask(task.id));
    li.querySelector('.edit').addEventListener('click', () => startEdit(task));
    li.querySelector('.pay').addEventListener('click', () => payTask(task.id));

    tasksList.appendChild(li);
  }


  form.addEventListener('submit', async e => {
    e.preventDefault();
    const title   = titleInput.value.trim();
    const dueDate = dueDateInput.value;

    if (!isValidTitle(title)) {
      alert('El título debe tener al menos 3 caracteres válidos (letras o números).');
      return;
    }

    const payload = { title, dueDate };

    if (editingId) {
      await fetch(`/api/tasks/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      editingId = null;
      form.querySelector('button').textContent = 'Agregar';
    } else {
      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    form.reset();
    loadTasks();
  });


  async function deleteTask(id) {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    loadTasks();
  }


  function startEdit(task) {
    titleInput.value   = task.title;
    dueDateInput.value = task.dueDate;
    editingId          = task.id;
    form.querySelector('button').textContent = 'Actualizar';
  }


  async function payTask(id) {
    const amount = 100; // monto fijo de ejemplo
    const res    = await fetch('/api/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, taskId: id })
    });
    const json = await res.json();
    alert(json.success ? 'Pago exitoso ✔️' : `Error en pago: ${json.message}`);
  }

});
