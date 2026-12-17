const STORAGE_KEY = "daymark-tasks-v1";
let tasks = loadTasks();
let currentFilter = "all";
let currentCategory = null;
let editingId = null;

const $ = selector => document.querySelector(selector);
const taskList = $("#taskList");
const emptyState = $("#emptyState");

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not read saved tasks:", error);
    return [];
  }
}
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function createId() {
  return window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
function formatDate(value) {
  if (!value) return "No due date";
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {month:"short",day:"numeric",year:"numeric"});
}
function getVisibleTasks() {
  const search = $("#searchInput").value.trim().toLowerCase();
  return tasks.filter(task => {
    const statusMatch = currentFilter === "all" || (currentFilter === "active" && !task.completed) || (currentFilter === "completed" && task.completed);
    const categoryMatch = !currentCategory || task.category === currentCategory;
    return statusMatch && categoryMatch && task.title.toLowerCase().includes(search);
  }).sort((a,b) => Number(a.completed)-Number(b.completed) || (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
}
function render() {
  const visible = getVisibleTasks();
  taskList.innerHTML = "";
  visible.forEach(task => {
    const row = document.createElement("article");
    row.className = `task-row ${task.completed ? "done" : ""}`;
    const check = document.createElement("input");
    check.type = "checkbox"; check.className = "task-check"; check.checked = task.completed;
    check.setAttribute("aria-label", `Mark ${task.title} as ${task.completed ? "active" : "completed"}`);
    check.addEventListener("change", () => updateTask(task.id, {completed:check.checked}));
    const details = document.createElement("div");
    const title = document.createElement("div"); title.className = "task-name"; title.textContent = task.title;
    const meta = document.createElement("div"); meta.className = "task-meta";
    const tag = document.createElement("span"); tag.className = `tag ${task.category}`; tag.textContent = task.category;
    const date = document.createElement("span"); date.textContent = `Due ${formatDate(task.dueDate)}`;
    meta.append(tag,date); details.append(title,meta);
    const actions = document.createElement("div"); actions.className = "task-actions";
    const edit = document.createElement("button"); edit.className = "icon-button"; edit.textContent = "Edit"; edit.addEventListener("click",()=>openEdit(task));
    const remove = document.createElement("button"); remove.className = "icon-button"; remove.textContent = "Delete"; remove.setAttribute("aria-label",`Delete ${task.title}`); remove.addEventListener("click",()=>deleteTask(task.id));
    actions.append(edit,remove); row.append(check,details,actions); taskList.append(row);
  });
  emptyState.hidden = visible.length > 0;
  $("#visibleCount").textContent = `${visible.length} ${visible.length === 1 ? "task" : "tasks"}`;
  $("#summaryTotal").textContent = tasks.length;
  $("#summaryDone").textContent = tasks.filter(t=>t.completed).length;
  $("#summaryLeft").textContent = tasks.filter(t=>!t.completed).length;
  $("#allCount").textContent = tasks.length;
  $("#activeCount").textContent = tasks.filter(t=>!t.completed).length;
  $("#completedCount").textContent = tasks.filter(t=>t.completed).length;
  $("#listTitle").textContent = currentCategory ? `${currentCategory} tasks` : ({all:"All tasks",active:"In progress",completed:"Completed"}[currentFilter]);
  document.querySelectorAll("[data-filter]").forEach(button=>button.classList.toggle("selected",button.dataset.filter===currentFilter));
  document.querySelectorAll(".side-link").forEach(button=>button.classList.toggle("active",button.dataset.filter===currentFilter && !currentCategory));
  document.querySelectorAll(".category-link").forEach(button=>button.classList.toggle("active",button.dataset.category===currentCategory));
}
function updateTask(id, changes) {
  tasks = tasks.map(task => task.id === id ? {...task,...changes} : task);
  saveTasks(); render();
}
function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  tasks = tasks.filter(task=>task.id!==id); saveTasks(); render();
}
$("#taskForm").addEventListener("submit", event => {
  event.preventDefault();
  const title = $("#taskTitle").value.trim();
  if (!title) return;
  tasks.unshift({id:createId(),title,category:$("#taskCategory").value,dueDate:$("#taskDate").value,completed:false,createdAt:new Date().toISOString()});
  saveTasks(); event.target.reset(); render(); $("#taskTitle").focus();
});
function openEdit(task) {
  editingId = task.id; $("#editTitle").value=task.title; $("#editCategory").value=task.category; $("#editDate").value=task.dueDate || "";
  $("#editDialog").showModal();
}
$("#editForm").addEventListener("submit",event=>{
  event.preventDefault();
  const title=$("#editTitle").value.trim(); if(!title)return;
  updateTask(editingId,{title,category:$("#editCategory").value,dueDate:$("#editDate").value});
  $("#editDialog").close(); editingId=null;
});
$("#cancelEdit").addEventListener("click",()=>$("#editDialog").close());
document.querySelectorAll("[data-filter]").forEach(button=>button.addEventListener("click",()=>{
  currentFilter=button.dataset.filter;currentCategory=null;render();
}));
document.querySelectorAll(".category-link").forEach(button=>button.addEventListener("click",()=>{
  currentCategory=currentCategory===button.dataset.category?null:button.dataset.category;currentFilter="all";render();
}));
$("#searchInput").addEventListener("input",render());
$("#todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"}).toUpperCase();
render();
