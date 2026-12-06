const filters = document.querySelector("#filters");

if (filters) {
  const themeControl = filters.elements.theme;
  const skillControl = filters.elements.skill;
  const projectCards = Array.from(document.querySelectorAll("[data-project]"));
  const count = document.querySelector("#project-count");
  const emptyState = document.querySelector("#no-projects");

  function readFilters() {
    const query = new URLSearchParams(window.location.search);
    for (const control of [themeControl, skillControl]) {
      const value = query.get(control.name);
      const recognized = Array.from(control.options).some(option => option.value === value);
      control.value = recognized ? value : "";
    }
  }

  function renderProjects() {
    const selectedTheme = themeControl.value;
    const selectedSkill = skillControl.value;
    const selectedFilters = new URLSearchParams();
    if (selectedTheme) selectedFilters.set("theme", selectedTheme);
    if (selectedSkill) selectedFilters.set("skill", selectedSkill);

    let visibleCount = 0;
    for (const card of projectCards) {
      const matchesTheme = !selectedTheme || card.dataset.theme === selectedTheme;
      const matchesSkill = !selectedSkill || card.dataset.skills.split("|").includes(selectedSkill);
      card.hidden = !(matchesTheme && matchesSkill);
      if (!card.hidden) visibleCount += 1;

      const link = card.querySelector("[data-project-link]");
      const destination = new URL(link.href);
      destination.search = selectedFilters.toString();
      link.href = destination.href;
    }

    count.textContent = "Showing " + visibleCount + " of " + projectCards.length + " projects";
    emptyState.hidden = visibleCount !== 0;
  }

  function applyFilters() {
    const address = new URL(window.location.href);
    for (const control of [themeControl, skillControl]) {
      if (control.value) address.searchParams.set(control.name, control.value);
      else address.searchParams.delete(control.name);
    }
    if (window.location.protocol !== "file:") history.replaceState(null, "", address);
    renderProjects();
  }

  filters.hidden = false;
  count.hidden = false;
  readFilters();
  renderProjects();

  filters.addEventListener("change", applyFilters);
  filters.addEventListener("submit", event => event.preventDefault());
  filters.addEventListener("reset", event => {
    event.preventDefault();
    themeControl.value = "";
    skillControl.value = "";
    applyFilters();
  });
  window.addEventListener("popstate", () => {
    readFilters();
    renderProjects();
  });
}

const backLink = document.querySelector("[data-back-projects]");
if (backLink) {
  const query = new URLSearchParams(window.location.search);
  const destination = new URL(backLink.href);
  for (const key of ["theme", "skill"]) {
    const value = query.get(key);
    if (value) destination.searchParams.set(key, value);
  }
  if (destination.search) backLink.textContent = "Back to filtered projects";
  backLink.href = destination.href;
}
