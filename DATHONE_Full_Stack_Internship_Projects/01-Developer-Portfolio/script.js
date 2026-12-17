const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector("#navLinks");
const themeToggle = document.querySelector("#themeToggle");
const dialog = document.querySelector("#projectDialog");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "light") document.body.classList.add("light");
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  localStorage.setItem("portfolio-theme", document.body.classList.contains("light") ? "light" : "dark");
});

const projectDescriptions = {
  "Task Manager": "A browser-based productivity tool with create, edit, delete, category, due date, and task filtering features.",
  "Weather Dashboard": "A weather dashboard that searches cities and displays current conditions with a five-day forecast.",
  "Mini Store": "A responsive storefront with product categories, search, a persistent shopping cart, and checkout summary."
};
document.querySelectorAll(".details-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector("#dialogTitle").textContent = button.dataset.project;
    document.querySelector("#dialogText").textContent = projectDescriptions[button.dataset.project];
    dialog.showModal();
  });
});
document.querySelector("#dialogClose").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
document.querySelector("#year").textContent = new Date().getFullYear();
