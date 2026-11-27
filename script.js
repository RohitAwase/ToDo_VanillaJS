const STORAGE_KEY = "todoItems";

const form = document.querySelector("#todo-form");
const nameInput = document.querySelector("#item-name");
const dateInput = document.querySelector("#item-date");
const priorityInput = document.querySelector("#item-priority");
const statusMessage = document.querySelector("#status-message");

const lists = {
  today: document.querySelector("#today-list"),
  future: document.querySelector("#future-list"),
  completed: document.querySelector("#completed-list"),
};

const emptyMessages = {
  today: document.querySelector("#today-empty"),
  future: document.querySelector("#future-empty"),
  completed: document.querySelector("#completed-empty"),
};

let todos = loadTodos();

// ---------- STORAGE ----------

function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    return Array.isArray(saved)
      ? saved.filter(isValidTodo)
      : [];
  } catch {
    return [];
  }
}

function isValidTodo(todo) {
  return (
    todo &&
    typeof todo.name === "string" &&
    typeof todo.date === "string" &&
    ["High", "Medium", "Low"].includes(todo.priority) &&
    typeof todo.completed === "boolean"
  );
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// ---------- DATE UTILITIES ----------

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  if (!dateString) return "";

  const [year, month, day] = dateString.split("-");

  return `${Number(day)}/${Number(month)}/${year}`;
}

// ---------- ICONS ----------

const checkIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5"></circle>
    <path d="m8.5 12 2.3 2.3 4.7-5"></path>
  </svg>
`;

const trashIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 7h16"></path>
    <path d="M10 11v6"></path>
    <path d="M14 11v6"></path>
    <path d="M5.5 7 6.5 20h11L18.5 7"></path>
    <path d="M9 7V4h6v3"></path>
  </svg>
`;

function createIconButton(action, label, svgMarkup) {
  const button = document.createElement("button");

  button.type = "button";
  button.className = "icon-button";
  button.dataset.action = action;
  button.setAttribute("aria-label", label);
  button.title = label;
  button.innerHTML = svgMarkup;

  return button;
}

// ---------- CREATE TASK ELEMENT ----------

function createTaskElement(todo, displayIndex, isCompleted) {
  const item = document.createElement("li");

  item.className = `task-row${isCompleted ? " completed" : ""}`;

  const name = document.createElement("span");
  name.className = "task-name";
  name.textContent = `${displayIndex + 1}. ${todo.name}`;

  const date = document.createElement("span");
  date.className = "task-date";
  date.textContent = formatDate(todo.date);

  const priority = document.createElement("span");
  priority.className = "task-priority";
  priority.textContent = `Priority: ${todo.priority}`;

  const actions = document.createElement("div");
  actions.className = "task-actions";

  actions.append(
    createIconButton(
      "toggle",
      isCompleted ? "Mark as incomplete" : "Mark as completed",
      checkIcon
    )
  );

  actions.append(
    createIconButton("delete", "Delete task", trashIcon)
  );

  item.append(name, date, priority, actions);

  // Keep the original array index for event handling.
  item.dataset.index = todos.indexOf(todo);

  return item;
}

// ---------- RENDER ----------

function renderList(listElement, emptyElement, taskArray, completed = false) {
  listElement.replaceChildren();

  taskArray.forEach((todo, index) => {
    listElement.append(
      createTaskElement(todo, index, completed)
    );
  });

  emptyElement.classList.toggle(
    "visible",
    taskArray.length === 0
  );
}

function renderTodos() {
  const today = getLocalDateString();

  const completed = todos.filter(todo => todo.completed);

  const todayTasks = todos.filter(
    todo => !todo.completed && todo.date === today
  );

  // Future section also displays overdue incomplete tasks.
  const futureTasks = todos.filter(
    todo => !todo.completed && todo.date !== today
  );

  renderList(
    lists.today,
    emptyMessages.today,
    todayTasks
  );

  renderList(
    lists.future,
    emptyMessages.future,
    futureTasks
  );

  renderList(
    lists.completed,
    emptyMessages.completed,
    completed,
    true
  );
}

// ---------- ADD TASK ----------

form.addEventListener("submit", event => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const date = dateInput.value;
  const priority = priorityInput.value;

  if (!name || !date || !priority) {
    statusMessage.textContent = "Please fill in all fields.";
    return;
  }

  const newTodo = {
    name,
    date,
    priority,
    completed: false,
  };

  todos.push(newTodo);

  saveTodos();
  renderTodos();

  form.reset();
  nameInput.focus();

  statusMessage.textContent = "Task added.";
});

// ---------- DELETE / COMPLETE ----------

document.querySelector(".app").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const row = button.closest(".task-row");

  if (!row) return;

  const index = Number(row.dataset.index);

  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= todos.length
  ) {
    return;
  }

  if (button.dataset.action === "delete") {
    todos.splice(index, 1);
    statusMessage.textContent = "Task deleted.";
  }

  if (button.dataset.action === "toggle") {
    todos[index].completed = !todos[index].completed;

    statusMessage.textContent = todos[index].completed
      ? "Task marked completed."
      : "Task marked incomplete.";
  }

  saveTodos();
  renderTodos();
});

// ---------- INITIAL RENDER ----------

renderTodos();
