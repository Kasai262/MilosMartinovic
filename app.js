/*
 * Key used to store todos in localStorage.
 */
const STORAGE_KEY = "todos-app";

/*
 * Default tasks shown only the first time the app is opened.
 */
const DEFAULT_TODOS = [
  {
    id: 1,
    title: "Poceti bazu podataka",
    completed: false,
  },
  {
    id: 2,
    title: "Uciti Node.js",
    completed: false,
  },
  {
    id: 3,
    title: "Uraditi to-do projekat",
    completed: false,
  },
];

/*
 * Current filter for todos.
 */
let currentFilter = "all";

/*
 * Current list of todos.
 */
let todoState = [];

/*
 * Saves todos to localStorage.
 */
function saveToLocalStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todoState));
}

/*
 * Loads todos from localStorage.
 * If there is nothing saved, it loads the default 3 tasks.
 */
function loadFromLocalStorage() {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (stored !== null) {
    return JSON.parse(stored);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_TODOS));
  return DEFAULT_TODOS;
}

/*
 * Shows an error message.
 */
function showError(message) {
  const errorElement = document.getElementById("errorMessage");
  errorElement.textContent = message;
  errorElement.style.display = "block";

  setTimeout(() => {
    errorElement.style.display = "none";
  }, 3000);
}

/*
 * Updates number of active tasks.
 */
function updateTodoCount() {
  const activeCount = todoState.filter((todo) => !todo.completed).length;

  document.getElementById("todoCount").textContent =
    `${activeCount} item${activeCount === 1 ? "" : "s"} left`;
}

/*
 * Clears all completed todos.
 */
function clearCompleted() {
  todoState = todoState.filter((todo) => !todo.completed);
  saveToLocalStorage();
  filterTodos();
  updateTodoCount();
}

/*
 * Loads initial todos.
 */
function loadTodos() {
  todoState = loadFromLocalStorage();
  filterTodos("all");
  updateTodoCount();
}

/*
 * Filters todos.
 */
function filterTodos(filter = currentFilter) {
  currentFilter = filter;

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });

  const filteredTodos = todoState.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  renderTodoList(filteredTodos);
}

/*
 * Creates one todo element.
 */
function createTodoElement(todo) {
  const todoElement = document.createElement("div");

  todoElement.className = `todo-item ${todo.completed ? "completed" : ""}`;
  todoElement.id = `todo-${todo.id}`;

  todoElement.innerHTML = `
    <span class="todo-text">${todo.title}</span>
    <div class="todo-actions">
      <button class="btn btn-toggle" data-action="toggle">
        ${todo.completed ? "Undo" : "Complete"}
      </button>

      <button class="btn btn-delete" data-action="delete">
        Delete
      </button>
    </div>
  `;

  return todoElement;
}

/*
 * Renders the todo list.
 */
function renderTodoList(todos = todoState) {
  const todoList = document.getElementById("todoList");
  todoList.innerHTML = "";

  if (todos.length === 0) {
    todoList.innerHTML = "<p>No Todos Found.</p>";
    return;
  }

  todos.forEach((todo) => {
    const todoElement = createTodoElement(todo);
    todoList.appendChild(todoElement);
  });
}

/*
 * Toggles completed / active status.
 */
function toggleTodoStatus(todo) {
  todo.completed = !todo.completed;

  saveToLocalStorage();
  filterTodos();
  updateTodoCount();
}

/*
 * Deletes one todo.
 */
function deleteTodo(todo) {
  todoState = todoState.filter((t) => t.id !== todo.id);

  saveToLocalStorage();
  filterTodos();
  updateTodoCount();
}

/*
 * Creates a new todo.
 */
function createTodo(todoText) {
  const newTodo = {
    id: Date.now(),
    title: todoText,
    completed: false,
  };

  todoState.unshift(newTodo);

  saveToLocalStorage();
  filterTodos();
  updateTodoCount();
}

/*
 * Handles clicks on Complete, Undo and Delete buttons.
 */
function handleTodoAction(event) {
  const button = event.target.closest("button");

  if (!button) return;

  const action = button.dataset.action;
  const todoElement = button.closest(".todo-item");
  const todoId = Number(todoElement.id.replace("todo-", ""));

  const todo = todoState.find((t) => t.id === todoId);

  if (!todo) return;

  if (action === "toggle") {
    toggleTodoStatus(todo);
  }

  if (action === "delete") {
    deleteTodo(todo);
  }
}

/*
 * Initializes the form.
 */
function initializeForm() {
  const form = document.getElementById("todoForm");
  const input = document.getElementById("todoInput");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const todoText = input.value.trim();

    if (todoText.length < 3) {
      alert("Todo must be at least 3 characters long");
      return;
    }

    createTodo(todoText);
    input.value = "";
  });
}

/*
 * Initializes the application.
 */
function initializeApp() {
  initializeForm();

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => filterTodos(btn.dataset.filter));
  });

  document
    .getElementById("clearCompleted")
    .addEventListener("click", clearCompleted);

  document
    .getElementById("todoList")
    .addEventListener("click", handleTodoAction);

  loadTodos();
}

/*
 * Waits for HTML to load before starting the app.
 */
document.addEventListener("DOMContentLoaded", initializeApp);
