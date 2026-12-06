export function initNavigation(onChange) {
  document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => {
    const view = button.dataset.view;
    document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item === button));
    document.querySelectorAll(".view").forEach(item => item.classList.toggle("active", item.id === `view-${view}`));
    onChange?.(view);
    window.scrollTo({top:0,behavior:"smooth"});
  }));
}