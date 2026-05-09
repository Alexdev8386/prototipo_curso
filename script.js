const courses = {
  "Programación básica": {
    modules: 6,
    skills: ["HTML", "CSS", "JavaScript", "Lógica"],
  },
  "Diseño UX/UI": {
    modules: 5,
    skills: ["Investigación UX", "Wireframes", "Figma"],
  },
  "Herramientas digitales": {
    modules: 4,
    skills: ["Organización", "Hojas de cálculo", "Trabajo remoto"],
  },
  "Habilidades blandas": {
    modules: 5,
    skills: ["Comunicación", "CV digital", "Entrevistas"],
  },
};

const jobs = [
  {
    title: "Practicante de soporte digital",
    company: "AndesTech",
    city: "Lima",
    mode: "Híbrido",
    area: "Soporte técnico",
    summary: "Acompaña a usuarias, registra incidencias y aprende herramientas de mesa de ayuda.",
  },
  {
    title: "Asistente junior UX/UI",
    company: "Killa Studio",
    city: "Remoto desde Perú",
    mode: "Remoto",
    area: "Diseño UX/UI",
    summary: "Apoya en investigación, prototipos simples y pruebas con usuarias para productos web.",
  },
  {
    title: "Desarrolladora web trainee",
    company: "Nexa Perú",
    city: "Arequipa",
    mode: "Presencial",
    area: "Programación",
    summary: "Participa en proyectos HTML, CSS y JavaScript con mentoría de un equipo senior.",
  },
  {
    title: "Asistente de datos y operaciones",
    company: "Mercado Local",
    city: "Remoto desde Perú",
    mode: "Remoto",
    area: "Herramientas digitales",
    summary: "Ordena información en hojas de cálculo y prepara reportes básicos para el equipo.",
  },
  {
    title: "Community tech trainee",
    company: "Laboratoria Aliadas",
    city: "Trujillo",
    mode: "Híbrido",
    area: "Marketing digital",
    summary: "Crea contenido, mide resultados y apoya campañas de empleabilidad digital.",
  },
  {
    title: "Operadora de calidad web junior",
    company: "Puka Labs",
    city: "Cusco",
    mode: "Presencial",
    area: "QA inicial",
    summary: "Prueba sitios web, reporta errores y documenta mejoras de experiencia de usuario.",
  },
];

const defaultState = {
  user: null,
  enrolled: ["Programación básica", "Habilidades blandas"],
  completedModules: 7,
};

const state = loadState();
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const registrationForm = document.querySelector("#registrationForm");
const formMessage = document.querySelector("#formMessage");
const enrolledList = document.querySelector("#enrolledList");
const skillsList = document.querySelector("#skillsList");
const progressPercent = document.querySelector("#progressPercent");
const progressRing = document.querySelector(".progress-ring");
const modulesText = document.querySelector("#modulesText");
const modulesBar = document.querySelector("#modulesBar");
const profileName = document.querySelector("#profileName");
const profileMeta = document.querySelector("#profileMeta");
const profileAvatar = document.querySelector("#profileAvatar");
const jobsGrid = document.querySelector("#jobsGrid");
const completeModuleButton = document.querySelector("#completeModuleButton");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
      siteNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

document.querySelectorAll(".enroll-button").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".course-card");
    const courseName = card.dataset.course;

    if (!state.enrolled.includes(courseName)) {
      state.enrolled.push(courseName);
      state.completedModules = Math.min(state.completedModules + 1, getTotalModules());
      saveState();
      renderProgress();
    }

    updateCourseButtons();
  });
});

if (registrationForm) {
  registrationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(registrationForm);

    state.user = {
      name: formData.get("name").trim(),
      age: formData.get("age"),
      city: formData.get("city").trim(),
      email: formData.get("email").trim(),
      interest: formData.get("interest"),
      experience: formData.get("experience").trim(),
    };

    const recommendedCourse = getRecommendedCourse(state.user.interest);
    if (recommendedCourse && !state.enrolled.includes(recommendedCourse)) {
      state.enrolled.push(recommendedCourse);
    }

    saveState();
    renderProgress();
    updateCourseButtons();
    formMessage.textContent = "Perfil guardado. Tu panel ya está personalizado.";
    registrationForm.reset();
  });
}

if (completeModuleButton) {
  completeModuleButton.addEventListener("click", () => {
    const totalModules = getTotalModules();
    state.completedModules = Math.min(state.completedModules + 1, totalModules);
    saveState();
    renderProgress();
  });
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderJobs(button.dataset.filter);
  });
});

function loadState() {
  const saved = localStorage.getItem("tecmujeresState");
  const loaded = saved ? JSON.parse(saved) : { ...defaultState };
  const legacyNames = {
    "Programacion basica": "Programación básica",
    "Diseno UX/UI": "Diseño UX/UI",
  };

  loaded.enrolled = (loaded.enrolled || defaultState.enrolled)
    .map((name) => legacyNames[name] || name)
    .filter((name) => courses[name]);

  if (loaded.enrolled.length === 0) {
    loaded.enrolled = [...defaultState.enrolled];
  }

  return loaded;
}

function saveState() {
  localStorage.setItem("tecmujeresState", JSON.stringify(state));
}

function getRecommendedCourse(interest) {
  const map = {
    Programación: "Programación básica",
    "Diseño UX/UI": "Diseño UX/UI",
    "Análisis de datos": "Herramientas digitales",
    "Marketing digital": "Herramientas digitales",
    "Soporte técnico": "Herramientas digitales",
  };

  return map[interest];
}

function getTotalModules() {
  return state.enrolled.reduce((sum, courseName) => sum + courses[courseName].modules, 0);
}

function getLearnedSkills() {
  const allSkills = state.enrolled.flatMap((courseName) => courses[courseName].skills);
  return [...new Set(allSkills)].slice(0, Math.max(4, state.completedModules));
}

function renderProgress() {
  if (!enrolledList || !skillsList || !progressPercent || !progressRing || !modulesText || !modulesBar) {
    return;
  }

  const totalModules = getTotalModules();
  const completed = Math.min(state.completedModules, totalModules);
  const progress = totalModules === 0 ? 0 : Math.round((completed / totalModules) * 100);

  enrolledList.innerHTML = state.enrolled
    .map(
      (courseName) => `
        <div class="enrolled-item">
          <strong>${courseName}</strong>
          <span>${courses[courseName].modules} módulos · En progreso</span>
        </div>
      `
    )
    .join("");

  skillsList.innerHTML = getLearnedSkills()
    .map((skill) => `<span class="skill-chip">${skill}</span>`)
    .join("");

  progressPercent.textContent = `${progress}%`;
  progressRing.style.background = `conic-gradient(var(--teal) ${progress * 3.6}deg, rgba(255, 255, 255, 0.16) 0)`;
  modulesText.textContent = `${completed} de ${totalModules}`;
  modulesBar.style.width = `${progress}%`;

  if (state.user && profileName && profileMeta && profileAvatar) {
    profileName.textContent = state.user.name;
    profileMeta.textContent = `${state.user.city} · Interés: ${state.user.interest}`;
    profileAvatar.textContent = getInitials(state.user.name);
  }
}

function renderJobs(filter = "todas") {
  if (!jobsGrid) {
    return;
  }

  const visibleJobs = filter === "todas" ? jobs : jobs.filter((job) => job.mode === filter);

  jobsGrid.innerHTML = visibleJobs
    .map(
      (job) => `
        <article class="job-card">
          <div class="job-meta">
            <span class="job-tag">${job.mode}</span>
            <span class="job-tag purple">${job.city}</span>
            <span class="job-tag teal">${job.area}</span>
          </div>
          <h3>${job.title}</h3>
          <p><strong>${job.company}</strong></p>
          <p>${job.summary}</p>
          <button class="text-button" type="button">Ver detalle</button>
        </article>
      `
    )
    .join("");
}

function updateCourseButtons() {
  document.querySelectorAll(".course-card").forEach((card) => {
    const button = card.querySelector(".enroll-button");
    const isEnrolled = state.enrolled.includes(card.dataset.course);
    button.textContent = isEnrolled ? "Inscrita" : "Inscribirme";
    button.disabled = isEnrolled;
  });
}

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

renderProgress();
renderJobs();
updateCourseButtons();
