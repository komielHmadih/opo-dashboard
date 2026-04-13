(function () {
  const { translations, rtlLanguages } = window.OPOI18n;
  const { seedDatabase, countries, platformMeta, teamMembers, avatarOptions, avatarPresets } = window.OPOData;

  const DB_KEY = "opo_social_desk_db";
  const PREFS_KEY = "opo_social_desk_prefs";
  const FLASH_KEY = "opo_social_desk_flash";
  const localeMap = {
    en: "en-US",
    ar: "ar",
    fa: "fa-IR"
  };
  const protectedPages = ["dashboard", "events", "publish", "tasks", "campaigns", "avatar", "settings", "logout"];
  const authPages = ["signin", "signup"];

  const state = {
    page: document.body.dataset.page || "signin",
    db: null,
    currentUser: null,
    lang: "en",
    theme: "dark",
    sidebarOpen: false,
    settingsTab: "profile",
    charts: {},
    calendars: {},
    sortables: [],
    filters: {
      dashboard: {
        events: { range: "week", countries: [], search: "" },
        social: { metric: "upload", range: "month" },
        tasks: { status: "all", date: "today", assignee: "all" },
        campaigns: { platform: "all" }
      },
      eventsPage: { range: "month", countries: [], search: "" },
      publishPage: { platform: "all", status: "all" },
      tasksPage: {
        status: "all",
        date: "all",
        platform: "all",
        priority: "all",
        assignee: "all",
        search: ""
      },
      campaignsPage: {
        platform: "all",
        objective: "all",
        status: "all"
      },
      avatarBuilder: getRandomAvatarPreset()
    }
  };

  init();

  function init() {
    state.db = getDb();
    state.currentUser = getCurrentUser();
    hydratePreferences();
    bindGlobalEvents();

    if (protectedPages.includes(state.page) && !state.currentUser) {
      persistPreferences();
      window.location.href = "./index.html";
      return;
    }

    if (authPages.includes(state.page) && state.currentUser) {
      window.location.href = "./dashboard.html";
      return;
    }

    if (state.currentUser && state.currentUser.avatarConfig) {
      state.filters.avatarBuilder = { ...state.currentUser.avatarConfig };
    }

    renderRoute();
  }

  function bindGlobalEvents() {
    if (window.__opoSocialDeskBound) return;
    window.__opoSocialDeskBound = true;

    document.addEventListener("click", handleClick);
    document.addEventListener("submit", handleSubmit);
    document.addEventListener("change", handleChange);
    document.addEventListener("input", handleInput);
    document.addEventListener("keydown", handleKeydown);
  }

  function renderRoute() {
    cleanupInteractiveInstances();
    applyDocumentSettings();

    switch (state.page) {
      case "signin":
        renderSignInPage();
        break;
      case "signup":
        renderSignUpPage();
        break;
      case "dashboard":
        renderDashboardPage();
        break;
      case "events":
        renderEventsPage();
        break;
      case "publish":
        renderPublishPage();
        break;
      case "tasks":
        renderTasksPage();
        break;
      case "campaigns":
        renderCampaignsPage();
        break;
      case "avatar":
        renderAvatarPage();
        break;
      case "settings":
        renderSettingsPage();
        break;
      case "logout":
        renderLogoutPage();
        break;
      default:
        renderSignInPage();
    }

    hydrateDynamicUi();
    showFlashMessageIfNeeded();
  }

  function hydrateDynamicUi() {
    if (state.page === "events") {
      initEventsCalendar();
    }
    if (state.page === "publish") {
      initPublishCalendar();
    }
    if (state.page === "tasks") {
      initTaskBoard();
    }
    if (state.page === "campaigns") {
      initCampaignChart();
    }
  }

  function cleanupInteractiveInstances() {
    Object.values(state.calendars).forEach((calendar) => {
      if (calendar && typeof calendar.destroy === "function") {
        calendar.destroy();
      }
    });
    state.calendars = {};

    Object.values(state.charts).forEach((chart) => {
      if (chart && typeof chart.destroy === "function") {
        chart.destroy();
      }
    });
    state.charts = {};

    state.sortables.forEach((sortable) => {
      if (sortable && typeof sortable.destroy === "function") {
        sortable.destroy();
      }
    });
    state.sortables = [];
  }

  function applyDocumentSettings() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = rtlLanguages.includes(state.lang) ? "rtl" : "ltr";
    document.body.dataset.theme = state.theme;
    document.body.dataset.page = state.page;
  }

  function hydratePreferences() {
    const storedPrefs = readJson(PREFS_KEY, { language: "en", theme: "dark" });
    state.lang = storedPrefs.language || "en";
    state.theme = storedPrefs.theme || "dark";

    if (state.currentUser && state.currentUser.preferences) {
      state.lang = state.currentUser.preferences.language || state.lang;
      state.theme = state.currentUser.preferences.theme || state.theme;
    }
  }

  function persistPreferences() {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ language: state.lang, theme: state.theme }));
  }

  function getDb() {
    const db = readJson(DB_KEY, null);
    if (db) return db;
    const seeded = seedDatabase();
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }

  function saveDb() {
    localStorage.setItem(DB_KEY, JSON.stringify(state.db));
  }

  function getCurrentUser() {
    if (!state.db || !state.db.currentUserId) return null;
    return state.db.users.find((user) => user.id === state.db.currentUserId) || null;
  }

  function updateCurrentUser(partial) {
    if (!state.currentUser) return;
    state.db.users = state.db.users.map((user) => {
      if (user.id !== state.currentUser.id) return user;
      return { ...user, ...partial };
    });
    saveDb();
    state.currentUser = getCurrentUser();
    hydratePreferences();
  }

  function handleClick(event) {
    const actionEl = event.target.closest("[data-action]");
    if (!actionEl) return;

    const action = actionEl.dataset.action;

    if (action === "toggle-theme") {
      event.preventDefault();
      state.theme = state.theme === "dark" ? "light" : "dark";
      savePreferenceToUser();
      showToast(t("themeUpdated"), "success");
      renderRoute();
      return;
    }

    if (action === "toggle-sidebar") {
      event.preventDefault();
      state.sidebarOpen = !state.sidebarOpen;
      const shell = document.querySelector(".app-shell");
      if (shell) shell.classList.toggle("sidebar-open", state.sidebarOpen);
      return;
    }

    if (action === "country-toggle") {
      event.preventDefault();
      toggleCountry(actionEl.dataset.scope, actionEl.dataset.code);
      renderRoute();
      return;
    }

    if (action === "expand-widget") {
      event.preventDefault();
      openWidgetModal(actionEl.dataset.widget);
      return;
    }

    if (action === "close-modal") {
      event.preventDefault();
      closeModal();
      return;
    }

    if (action === "open-custom-section") {
      event.preventDefault();
      openCustomSectionModal();
      return;
    }

    if (action === "open-task-modal") {
      event.preventDefault();
      openTaskModal(actionEl.dataset.taskId || "");
      return;
    }

    if (action === "open-publish-item") {
      event.preventDefault();
      openPublishModal(actionEl.dataset.publishId);
      return;
    }

    if (action === "open-campaign-modal") {
      event.preventDefault();
      openCampaignModal(actionEl.dataset.campaignId);
      return;
    }

    if (action === "randomize-avatar") {
      event.preventDefault();
      state.filters.avatarBuilder = getRandomAvatarPreset();
      updateAvatarPreview();
      return;
    }

    if (action === "save-avatar") {
      event.preventDefault();
      saveAvatar();
      return;
    }

    if (action === "switch-settings-tab") {
      event.preventDefault();
      state.settingsTab = actionEl.dataset.tab || "profile";
      renderRoute();
      return;
    }

    if (action === "logout-link") {
      state.sidebarOpen = false;
      return;
    }

    if (action === "back-to-signin") {
      event.preventDefault();
      window.location.href = "./index.html";
      return;
    }

    if (action === "open-google-calendar") {
      event.preventDefault();
      const eventId = actionEl.dataset.eventId;
      const calendarEvent = state.db.events.find((item) => item.id === eventId);
      if (!calendarEvent) return;
      window.open(buildGoogleCalendarUrl(calendarEvent), "_blank", "noopener");
      return;
    }
  }

  function handleSubmit(event) {
    const form = event.target;

    if (form.id === "sign-in-form") {
      event.preventDefault();
      submitSignIn(form);
      return;
    }

    if (form.id === "sign-up-form") {
      event.preventDefault();
      submitSignUp(form);
      return;
    }

    if (form.id === "custom-section-form") {
      event.preventDefault();
      submitCustomSection(form);
      return;
    }

    if (form.id === "task-form") {
      event.preventDefault();
      submitTask(form);
      return;
    }

    if (form.id === "settings-profile-form") {
      event.preventDefault();
      submitProfile(form);
      return;
    }

    if (form.id === "settings-password-form") {
      event.preventDefault();
      submitPasswordChange(form);
      return;
    }
  }

  function handleChange(event) {
    const target = event.target;

    if (target.dataset.pref === "language") {
      state.lang = target.value;
      savePreferenceToUser();
      showToast(t("languageUpdated"), "success");
      renderRoute();
      return;
    }

    if (target.dataset.pref === "theme") {
      state.theme = target.value;
      savePreferenceToUser();
      showToast(t("themeUpdated"), "success");
      renderRoute();
      return;
    }

    if (target.dataset.filterGroup) {
      const group = getNested(state.filters, target.dataset.filterGroup);
      if (!group) return;
      group[target.name] = target.value;
      renderRoute();
      return;
    }

    if (target.dataset.avatarControl) {
      state.filters.avatarBuilder[target.name] = target.value;
      updateAvatarPreview();
      return;
    }
  }

  function handleInput(event) {
    const target = event.target;

    if (target.dataset.searchGroup) {
      const group = getNested(state.filters, target.dataset.searchGroup);
      if (!group) return;
      group.search = target.value;
      if (target.dataset.searchGroup === "tasksPage") {
        applyTaskSearchToBoard(target.value);
      } else if (target.closest(".country-selector")) {
        filterCountryChipsInDom(target.closest(".country-selector"), target.value);
      }
      return;
    }

    if (target.closest(".auth-form") || target.closest(".settings-form")) {
      clearFormMessage(target.form);
    }
  }

  function handleKeydown(event) {
    if (event.key === "Escape") {
      closeModal();
    }
  }

  function submitSignIn(form) {
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;

    if (!email || !password) {
      setFormMessage(form, t("requiredFields"), "error");
      return;
    }

    const user = state.db.users.find((item) => item.email === email);
    if (!user || user.password !== encodePassword(password)) {
      setFormMessage(form, t("invalidCredentials"), "error");
      return;
    }

    state.db.currentUserId = user.id;
    saveDb();
    state.currentUser = getCurrentUser();
    hydratePreferences();
    setFlashMessage(`${t("welcomeBack")}, ${state.currentUser.fullName}.`, "success");
    window.location.href = "./dashboard.html";
  }

  function submitSignUp(form) {
    const payload = {
      fullName: form.fullName.value.trim(),
      email: form.email.value.trim().toLowerCase(),
      phone: form.phone.value.trim(),
      password: form.password.value,
      confirmPassword: form.confirmPassword.value
    };

    if (!payload.fullName || !payload.email || !payload.phone || !payload.password || !payload.confirmPassword) {
      setFormMessage(form, t("requiredFields"), "error");
      return;
    }

    if (!isValidEmail(payload.email)) {
      setFormMessage(form, t("invalidEmail"), "error");
      return;
    }

    if (!isValidPhone(payload.phone)) {
      setFormMessage(form, t("invalidPhone"), "error");
      return;
    }

    if (!isStrongPassword(payload.password)) {
      setFormMessage(form, t("weakPassword"), "error");
      return;
    }

    if (payload.password !== payload.confirmPassword) {
      setFormMessage(form, t("passwordMismatch"), "error");
      return;
    }

    if (state.db.users.some((user) => user.email === payload.email)) {
      setFormMessage(form, t("accountExists"), "error");
      return;
    }

    const user = {
      id: crypto.randomUUID(),
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      password: encodePassword(payload.password),
      avatarConfig: getRandomAvatarPreset(),
      preferences: {
        language: state.lang,
        theme: state.theme
      },
      createdAt: new Date().toISOString()
    };

    state.db.users.push(user);
    saveDb();
    setFlashMessage(t("accountCreated"), "success");
    window.location.href = "./index.html";
  }

  function submitCustomSection(form) {
    const section = {
      id: crypto.randomUUID(),
      title: form.sectionTitle.value.trim(),
      type: form.sectionType.value,
      content: form.sectionContent.value.trim()
    };

    if (!section.title || !section.content) {
      setFormMessage(form, t("requiredFields"), "error");
      return;
    }

    state.db.customSections.push(section);
    saveDb();
    closeModal();
    showToast(t("sectionCreated"), "success");
    renderRoute();
  }

  function submitTask(form) {
    const taskId = form.taskId.value.trim();
    const payload = {
      title: form.title.value.trim(),
      description: form.description.value.trim(),
      status: form.status.value,
      priority: form.priority.value,
      assignee: form.assignee.value,
      reviewer: form.reviewer.value,
      platform: form.platform.value,
      dueDate: form.dueDate.value,
      tags: form.tags.value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    };

    if (!payload.title || !payload.dueDate) {
      setFormMessage(form, t("requiredFields"), "error");
      return;
    }

    if (taskId) {
      state.db.tasks = state.db.tasks.map((task) => {
        if (task.id !== taskId) return task;
        return { ...task, ...payload };
      });
      showToast(t("taskUpdated"), "success");
    } else {
      state.db.tasks.unshift({
        id: crypto.randomUUID(),
        ...payload
      });
      showToast(t("taskCreated"), "success");
    }

    saveDb();
    closeModal();
    renderRoute();
  }

  function submitProfile(form) {
    const payload = {
      fullName: form.fullName.value.trim(),
      email: form.email.value.trim().toLowerCase(),
      phone: form.phone.value.trim()
    };

    if (!payload.fullName || !payload.email || !payload.phone) {
      setFormMessage(form, t("requiredFields"), "error");
      return;
    }

    if (!isValidEmail(payload.email)) {
      setFormMessage(form, t("invalidEmail"), "error");
      return;
    }

    if (!isValidPhone(payload.phone)) {
      setFormMessage(form, t("invalidPhone"), "error");
      return;
    }

    const emailInUse = state.db.users.some((user) => user.email === payload.email && user.id !== state.currentUser.id);
    if (emailInUse) {
      setFormMessage(form, t("accountExists"), "error");
      return;
    }

    state.lang = form.language.value;
    state.theme = form.theme.value;
    updateCurrentUser({
      ...payload,
      preferences: {
        language: state.lang,
        theme: state.theme
      }
    });
    persistPreferences();
    showToast(t("profileUpdated"), "success");
    renderRoute();
  }

  function submitPasswordChange(form) {
    const currentPassword = form.currentPassword.value;
    const newPassword = form.newPassword.value;
    const confirmPassword = form.confirmPassword.value;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setFormMessage(form, t("requiredFields"), "error");
      return;
    }

    if (state.currentUser.password !== encodePassword(currentPassword)) {
      setFormMessage(form, t("invalidCredentials"), "error");
      return;
    }

    if (!isStrongPassword(newPassword)) {
      setFormMessage(form, t("weakPassword"), "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      setFormMessage(form, t("passwordMismatch"), "error");
      return;
    }

    updateCurrentUser({ password: encodePassword(newPassword) });
    form.reset();
    showToast(t("passwordUpdated"), "success");
  }

  function renderSignInPage() {
    document.body.innerHTML = authShellMarkup(`
      <section class="auth-card">
        <div class="auth-card__intro">
          <span class="eyebrow">${t("appShort")}</span>
          <h1>${t("signInHeadline")}</h1>
          <p>${t("signInSubheadline")}</p>
          <div class="auth-badges">
            <span class="chip">${t("liveWidgetsBadge")}</span>
            <span class="chip">${t("threeLanguagesBadge")}</span>
            <span class="chip">${t("darkLightBadge")}</span>
          </div>
        </div>
        <form id="sign-in-form" class="auth-form">
          <label class="field">
            <span>${t("email")}</span>
            <input type="email" name="email" placeholder="team@opofinance.com" required />
          </label>
          <label class="field">
            <span>${t("password")}</span>
            <input type="password" name="password" placeholder="********" required />
          </label>
          <p class="field-hint">${t("passwordRule")}</p>
          <p class="form-message" data-form-message></p>
          <button class="btn btn--primary" type="submit">${t("signIn")}</button>
          <p class="auth-switch">${t("noAccount")} <a href="./signup.html">${t("signUp")}</a></p>
        </form>
      </section>
    `);
  }

  function renderSignUpPage() {
    document.body.innerHTML = authShellMarkup(`
      <section class="auth-card auth-card--wide">
        <div class="auth-card__intro">
          <span class="eyebrow">${t("appShort")}</span>
          <h1>${t("signUpHeadline")}</h1>
          <p>${t("signUpSubheadline")}</p>
        </div>
        <form id="sign-up-form" class="auth-form auth-form--grid">
          <label class="field">
            <span>${t("fullName")}</span>
            <input type="text" name="fullName" placeholder="Amina Rahman" required />
          </label>
          <label class="field">
            <span>${t("email")}</span>
            <input type="email" name="email" placeholder="team@opofinance.com" required />
          </label>
          <label class="field">
            <span>${t("phone")}</span>
            <input type="tel" name="phone" placeholder="+971 50 123 4567" required />
          </label>
          <label class="field">
            <span>${t("password")}</span>
            <input type="password" name="password" placeholder="********" required />
          </label>
          <label class="field field--full">
            <span>${t("confirmPassword")}</span>
            <input type="password" name="confirmPassword" placeholder="********" required />
          </label>
          <p class="field-hint field--full">${t("passwordRule")} ${t("confirmPasswordRule")}</p>
          <p class="form-message field--full" data-form-message></p>
          <button class="btn btn--primary field--full" type="submit">${t("createAccount")}</button>
          <p class="auth-switch field--full">${t("haveAccount")} <a href="./index.html">${t("signIn")}</a></p>
        </form>
      </section>
    `);
  }

  function renderDashboardPage() {
    const stats = getDashboardHeroStats();
    document.body.innerHTML = protectedShellMarkup({
      current: "dashboard",
      title: t("heroHeadline"),
      subtitle: t("heroSubheadline"),
      heroStats: `
        <div class="hero-stats">
          ${stats
            .map(
              (item) => `
                <article class="hero-stat">
                  <span>${item.label}</span>
                  <strong>${item.value}</strong>
                </article>
              `
            )
            .join("")}
        </div>
      `,
      content: `
        <section class="dashboard-grid">
          ${dashboardCard("liveNews", "liveNewsHint", "news", renderNewsWidget(), "panel-card--wide")}
          ${dashboardCard("upcomingEvents", "upcomingEventsHint", "events", renderUpcomingEventsWidget("dashboard.events"))}
          ${dashboardCard("socialOverview", "socialOverviewHint", "social", renderSocialWidget())}
          ${dashboardCard("todoList", "todoListHint", "tasks", renderTodoWidget())}
          ${dashboardCard("runningCampaigns", "runningCampaignsHint", "campaigns", renderCampaignsWidget())}
          <section class="panel-card panel-card--wide panel-card--cta">
            <div class="panel-card__body panel-card__body--center">
              <div>
                <h3>${t("addNewSection")}</h3>
                <p>${state.db.customSections.length ? t("addSectionTitle") : t("noCustomSections")}</p>
              </div>
              <button class="btn btn--primary" type="button" data-action="open-custom-section">${t("addNewSection")}</button>
            </div>
          </section>
          ${renderCustomSections()}
        </section>
      `
    });
  }

  function renderEventsPage() {
    document.body.innerHTML = protectedShellMarkup({
      current: "events",
      title: t("eventsPageTitle"),
      subtitle: t("eventsPageHint"),
      content: `
        <section class="page-section">
          <div class="toolbar">
            ${renderSelectField("eventsPage", "range", t("filterTimeRange"), [
              ["day", t("day")],
              ["week", t("week")],
              ["month", t("month")]
            ])}
            ${renderCountrySelector("eventsPage")}
          </div>
          <div class="calendar-layout">
            <div class="calendar-panel">
              <div id="events-calendar-view" class="calendar-surface"></div>
            </div>
            <aside class="side-panel">
              <div class="legend-list">
                ${countries
                  .map(
                    (country) => `
                      <span class="legend-item">
                        <span class="legend-dot" style="background:${country.color};"></span>
                        ${localize(country.name)}
                      </span>
                    `
                  )
                  .join("")}
              </div>
              <div class="stack-list">
                ${renderEventCards(getFilteredEvents(state.filters.eventsPage))}
              </div>
            </aside>
          </div>
        </section>
      `
    });
  }

  function renderPublishPage() {
    document.body.innerHTML = protectedShellMarkup({
      current: "publish",
      title: t("publishPageTitle"),
      subtitle: t("publishPageHint"),
      content: `
        <section class="page-section">
          <div class="toolbar">
            ${renderSelectField("publishPage", "platform", t("platform"), platformMeta.map((item) => [item.id, localize(item.label)]), true)}
            ${renderSelectField("publishPage", "status", t("status"), [
              ["draft", t("draft")],
              ["scheduled", t("scheduled")],
              ["published", t("published")]
            ], true)}
          </div>
          <div class="calendar-layout">
            <div class="calendar-panel">
              <div id="publish-calendar-view" class="calendar-surface"></div>
            </div>
            <aside class="side-panel">
              <div class="stack-list">
                ${renderPublishCards(getFilteredPublishItems())}
              </div>
            </aside>
          </div>
        </section>
      `
    });
  }

  function renderTasksPage() {
    document.body.innerHTML = protectedShellMarkup({
      current: "tasks",
      title: t("tasksPageTitle"),
      subtitle: t("tasksPageHint"),
      content: `
        <section class="page-section">
          <div class="toolbar toolbar--wrap">
            ${renderSelectField("tasksPage", "status", t("filterTaskState"), [
              ["open", t("open")],
              ["review", t("review")],
              ["done", t("done")],
              ["backlog", t("backlog")],
              ["deleted", t("deleted")]
            ], true)}
            ${renderSelectField("tasksPage", "date", t("date"), [
              ["today", t("today")],
              ["tomorrow", t("tomorrow")],
              ["week", t("week")],
              ["all", t("all")]
            ], true)}
            ${renderSelectField("tasksPage", "platform", t("platform"), platformMeta.map((item) => [item.id, localize(item.label)]), true)}
            ${renderSelectField("tasksPage", "priority", t("priority"), [
              ["low", t("low")],
              ["medium", t("medium")],
              ["high", t("high")],
              ["urgent", t("urgent")]
            ], true)}
            ${renderSelectField("tasksPage", "assignee", t("assignee"), teamMembers.map((member) => [member, member]), true)}
            <label class="toolbar-field toolbar-field--wide">
              <span>${t("search")}</span>
              <input type="search" value="${escapeHtml(state.filters.tasksPage.search)}" data-search-group="tasksPage" placeholder="${t("search")}" />
            </label>
            <div class="toolbar-field toolbar-field--actions">
              <span>&nbsp;</span>
              <button class="btn btn--primary" type="button" data-action="open-task-modal">${t("addTask")}</button>
            </div>
          </div>
          <div class="task-board">
            ${renderTaskColumn("backlog")}
            ${renderTaskColumn("open")}
            ${renderTaskColumn("review")}
            ${renderTaskColumn("done")}
            ${renderTaskColumn("deleted")}
          </div>
        </section>
      `
    });
  }

  function renderCampaignsPage() {
    const filtered = getFilteredCampaigns();
    document.body.innerHTML = protectedShellMarkup({
      current: "campaigns",
      title: t("campaignsPageTitle"),
      subtitle: t("campaignsPageHint"),
      content: `
        <section class="page-section">
          <div class="toolbar">
            ${renderSelectField("campaignsPage", "platform", t("platform"), platformMeta.map((item) => [item.id, localize(item.label)]), true)}
            ${renderSelectField("campaignsPage", "objective", t("objective"), [
              ["awareness", t("awareness")],
              ["conversions", t("conversions")],
              ["retention", t("retention")],
              ["webinar", t("webinar")],
              ["retargeting", t("retargeting")]
            ], true)}
            ${renderSelectField("campaignsPage", "status", t("status"), [
              ["active", t("active")],
              ["paused", t("paused")]
            ], true)}
          </div>
          <div class="kpi-grid">
            ${renderCampaignKpis(filtered)}
          </div>
          <div class="analytics-layout">
            <div class="analytics-card">
              <div class="section-head">
                <div>
                  <h3>${t("overview")}</h3>
                  <p>${t("runningCampaignsHint")}</p>
                </div>
              </div>
              <canvas id="campaign-chart" height="220"></canvas>
              <div id="campaign-chart-fallback" class="fallback-bars is-hidden"></div>
            </div>
            <div class="analytics-card">
              <div class="stack-list stack-list--spacious">
                ${renderCampaignCards(filtered)}
              </div>
            </div>
          </div>
        </section>
      `
    });
  }

  function renderAvatarPage() {
    const current = state.filters.avatarBuilder;
    document.body.innerHTML = protectedShellMarkup({
      current: "avatar",
      title: t("avatarPageTitle"),
      subtitle: t("avatarPageHint"),
      content: `
        <section class="avatar-layout">
          <div class="avatar-preview-card">
            <div class="avatar-stage" id="avatar-preview">${createAvatarSvg(current, 220)}</div>
            <div class="avatar-actions">
              <button class="btn btn--secondary" type="button" data-action="randomize-avatar">${t("addAnother")}</button>
              <button class="btn btn--primary" type="button" data-action="save-avatar">${t("saveChanges")}</button>
            </div>
          </div>
          <div class="avatar-controls">
            ${renderAvatarControl("faceShape", t("faceShape"), avatarOptions.faceShape, current.faceShape)}
            ${renderAvatarControl("eyes", t("eyes"), avatarOptions.eyes, current.eyes)}
            ${renderAvatarControl("nose", t("nose"), avatarOptions.nose, current.nose)}
            ${renderAvatarControl("beard", t("beard"), avatarOptions.beard, current.beard)}
            ${renderAvatarControl("accessory", t("accessory"), avatarOptions.accessory, current.accessory)}
            ${renderAvatarControl("skinTone", t("skinTone"), avatarOptions.skinTone, current.skinTone, true)}
          </div>
        </section>
      `
    });
  }

  function renderSettingsPage() {
    document.body.innerHTML = protectedShellMarkup({
      current: "settings",
      title: t("settingsPageTitle"),
      subtitle: t("settingsPageHint"),
      content: `
        <section class="settings-layout">
          <aside class="settings-nav">
            <button class="settings-tab ${state.settingsTab === "profile" ? "is-active" : ""}" data-action="switch-settings-tab" data-tab="profile">${t("profile")}</button>
            <button class="settings-tab ${state.settingsTab === "security" ? "is-active" : ""}" data-action="switch-settings-tab" data-tab="security">${t("security")}</button>
          </aside>
          <div class="settings-panel">
            ${state.settingsTab === "profile" ? renderProfileSettings() : renderSecuritySettings()}
          </div>
        </section>
      `
    });
  }

  function renderLogoutPage() {
    state.db.currentUserId = null;
    saveDb();
    state.currentUser = null;
    document.body.innerHTML = authShellMarkup(`
      <section class="logout-card">
        <div class="logout-card__avatar">${createAvatarSvg(getRandomAvatarPreset(), 140)}</div>
        <span class="eyebrow">${t("logoutTitle")}</span>
        <h1>${t("signedOut")}</h1>
        <p>${t("logoutHint")}</p>
        <button class="btn btn--primary" data-action="back-to-signin">${t("backToSignIn")}</button>
      </section>
    `);
  }

  function authShellMarkup(content) {
    return `
      <div class="auth-shell">
        <div class="auth-visual">
          <div class="brand-lockup">
            <span class="brand-mark">OPO</span>
            <div>
              <strong>${t("appShort")}</strong>
              <p>${t("teamPulseHint")}</p>
            </div>
          </div>
          <div class="auth-controls">
            ${renderLanguageSelect()}
            <button class="icon-btn" type="button" data-action="toggle-theme" aria-label="${t("theme")}">
              <i class="fa-solid ${state.theme === "dark" ? "fa-sun" : "fa-moon"}"></i>
            </button>
          </div>
          <div class="floating-card floating-card--a">
            <strong>${t("liveTriggersCard")}</strong>
            <p>${t("liveTriggersText")}</p>
          </div>
          <div class="floating-card floating-card--b">
            <strong>${t("publishedItems")}</strong>
            <p>${t("publishingCardText")}</p>
          </div>
        </div>
        <div class="auth-content">
          ${content}
        </div>
        ${renderModalRoot()}
        <div class="toast-stack" id="toast-stack"></div>
      </div>
    `;
  }

  function protectedShellMarkup({ current, title, subtitle, content, heroStats = "" }) {
    return `
      <div class="app-shell ${state.sidebarOpen ? "sidebar-open" : ""}">
        <aside class="sidebar">
          <div class="sidebar__brand">
            <span class="brand-mark">OPO</span>
            <div>
              <strong>${t("appShort")}</strong>
              <span>${t("socialDeskLabel")}</span>
            </div>
          </div>
          <nav class="sidebar__nav">
            ${renderNavLink("./dashboard.html", "dashboard", "fa-house", current)}
            ${renderNavLink("./events-calendar.html", "eventsCalendar", "fa-calendar-days", current)}
            ${renderNavLink("./publish-calendar.html", "publishCalendar", "fa-paper-plane", current)}
            ${renderNavLink("./tasks.html", "tasks", "fa-list-check", current)}
            ${renderNavLink("./campaigns.html", "campaigns", "fa-chart-line", current)}
            ${renderNavLink("./avatar.html", "avatarStudio", "fa-user-astronaut", current)}
            ${renderNavLink("./settings.html", "settings", "fa-gear", current)}
            ${renderNavLink("./logout.html", "logout", "fa-right-from-bracket", current, true)}
          </nav>
        </aside>
        <div class="app-main">
          <header class="topbar">
            <button class="icon-btn mobile-only" type="button" data-action="toggle-sidebar" aria-label="${t("showSidebar")}">
              <i class="fa-solid fa-bars"></i>
            </button>
            <div class="topbar__copy">
              <span class="eyebrow">${t("welcomeBack")}, ${escapeHtml(state.currentUser.fullName.split(" ")[0] || state.currentUser.fullName)}</span>
              <h1>${title}</h1>
              <p>${subtitle}</p>
            </div>
            <div class="topbar__tools">
              ${renderLanguageSelect()}
              <button class="icon-btn" type="button" data-action="toggle-theme" aria-label="${t("theme")}">
                <i class="fa-solid ${state.theme === "dark" ? "fa-sun" : "fa-moon"}"></i>
              </button>
              <a class="profile-chip" href="./avatar.html">
                <span class="profile-chip__avatar">${createAvatarSvg(state.currentUser.avatarConfig, 46)}</span>
                <span class="profile-chip__text">
                  <strong>${escapeHtml(state.currentUser.fullName)}</strong>
                  <small>${escapeHtml(state.currentUser.email)}</small>
                </span>
              </a>
            </div>
            <div class="topbar__orbs">
              <span></span><span></span><span></span>
            </div>
          </header>
          ${heroStats}
          <main class="main-content">${content}</main>
        </div>
        ${renderModalRoot()}
        <div class="toast-stack" id="toast-stack"></div>
      </div>
    `;
  }

  function renderNavLink(href, key, icon, current, logout = false) {
    const pageMap = {
      dashboard: "dashboard",
      eventsCalendar: "events",
      publishCalendar: "publish",
      tasks: "tasks",
      campaigns: "campaigns",
      avatarStudio: "avatar",
      settings: "settings",
      logout: "logout"
    };
    const pageKey = pageMap[key];
    return `
      <a href="${href}" class="nav-link ${pageKey === current ? "is-active" : ""}" ${logout ? 'data-action="logout-link"' : ""}>
        <i class="fa-solid ${icon}"></i>
        <span>${t(key)}</span>
      </a>
    `;
  }

  function renderLanguageSelect() {
    return `
      <label class="language-select">
        <span>${t("language")}</span>
        <select data-pref="language">
          <option value="en" ${state.lang === "en" ? "selected" : ""}>English</option>
          <option value="ar" ${state.lang === "ar" ? "selected" : ""}>العربية</option>
          <option value="fa" ${state.lang === "fa" ? "selected" : ""}>فارسی</option>
        </select>
      </label>
    `;
  }

  function renderModalRoot() {
    return `
      <dialog class="app-modal" id="app-modal">
        <div class="app-modal__inner">
          <button class="icon-btn app-modal__close" type="button" data-action="close-modal" aria-label="${t("close")}">
            <i class="fa-solid fa-xmark"></i>
          </button>
          <div id="modal-content"></div>
        </div>
      </dialog>
    `;
  }

  function dashboardCard(titleKey, hintKey, widgetName, body, extraClass = "") {
    return `
      <section class="panel-card ${extraClass}">
        <div class="panel-card__head">
          <div>
            <h2>${t(titleKey)}</h2>
            <p>${t(hintKey)}</p>
          </div>
          <button class="icon-btn" type="button" data-action="expand-widget" data-widget="${widgetName}" aria-label="${t("maximize")}">
            <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
          </button>
        </div>
        <div class="panel-card__body">${body}</div>
      </section>
    `;
  }

  function renderNewsWidget() {
    return `
      <div class="news-list">
        ${state.db.news
          .map(
            (item) => `
              <article class="news-item news-item--${item.impact}">
                <div class="news-item__meta">
                  <span class="impact-badge">${item.impact.toUpperCase()}</span>
                  <span>${formatDate(item.publishedAt, { dateStyle: "medium", timeStyle: "short" })}</span>
                </div>
                <h3>${localize(item.title)}</h3>
                <p>${localize(item.body)}</p>
                <div class="suggestion-box">
                  <strong>${t("overview")}</strong>
                  <p>${localize(item.suggestion)}</p>
                </div>
              </article>
            `
          )
          .join("")}
      </div>
    `;
  }

  function renderUpcomingEventsWidget(filterPath) {
    const filters = getNested(state.filters, filterPath);
    const events = getFilteredEvents(filters).slice(0, 6);
    return `
      <div class="widget-stack">
        <div class="compact-toolbar">
          ${renderMiniSelect(filterPath, "range", [
            ["day", t("day")],
            ["week", t("week")],
            ["month", t("month")]
          ])}
          ${renderCountrySelector(filterPath, true)}
        </div>
        <div class="stack-list">
          ${events.length ? renderEventCards(events, true) : renderEmptyState(t("noEvents"))}
        </div>
      </div>
    `;
  }

  function renderSocialWidget() {
    const filters = state.filters.dashboard.social;
    const stats = state.db.socialStats;
    return `
      <div class="widget-stack">
        <div class="compact-toolbar">
          ${renderMiniSelect("dashboard.social", "metric", [
            ["upload", t("uploadPercentage")],
            ["growth", t("growthPercentage")]
          ])}
          ${renderMiniSelect("dashboard.social", "range", [
            ["day", t("day")],
            ["week", t("week")],
            ["month", t("thisMonth")],
            ["threeMonths", t("threeMonths")],
            ["sixMonths", t("sixMonths")],
            ["year", t("year")]
          ])}
        </div>
        <div class="social-grid">
          ${stats
            .map((item) => renderSocialCard(item, filters.metric, filters.range))
            .join("")}
        </div>
      </div>
    `;
  }

  function renderTodoWidget() {
    const filters = state.filters.dashboard.tasks;
    const tasks = getFilteredTasks(filters).slice(0, 5);
    return `
      <div class="widget-stack">
        <div class="compact-toolbar compact-toolbar--three">
          ${renderMiniSelect("dashboard.tasks", "status", [
            ["all", t("all")],
            ["open", t("open")],
            ["review", t("review")],
            ["done", t("done")],
            ["deleted", t("deleted")]
          ])}
          ${renderMiniSelect("dashboard.tasks", "date", [
            ["today", t("today")],
            ["tomorrow", t("tomorrow")],
            ["week", t("week")]
          ])}
          ${renderMiniSelect("dashboard.tasks", "assignee", teamMembers.map((member) => [member, member]), true)}
        </div>
        <div class="stack-list">
          ${tasks.length ? tasks.map(renderTaskListItem).join("") : renderEmptyState(t("noTasks"))}
        </div>
      </div>
    `;
  }

  function renderCampaignsWidget() {
    const campaigns = getFilteredCampaigns(state.filters.dashboard.campaigns).slice(0, 4);
    return `
      <div class="widget-stack">
        <div class="compact-toolbar">
          ${renderMiniSelect("dashboard.campaigns", "platform", platformMeta.map((item) => [item.id, localize(item.label)]), true)}
        </div>
        <div class="stack-list">
          ${campaigns.length ? campaigns.map(renderCampaignListItem).join("") : renderEmptyState(t("noCampaigns"))}
        </div>
      </div>
    `;
  }

  function renderCustomSections() {
    if (!state.db.customSections.length) return "";
    return state.db.customSections
      .map(
        (section) => `
          <section class="panel-card panel-card--wide">
            <div class="panel-card__head">
              <div>
                <h2>${escapeHtml(section.title)}</h2>
                <p>${t("customSections")}</p>
              </div>
            </div>
            <div class="panel-card__body">${renderCustomSectionBody(section)}</div>
          </section>
        `
      )
      .join("");
  }

  function renderCustomSectionBody(section) {
    const content = escapeHtml(section.content).split("\n").filter(Boolean);

    if (section.type === "checklist") {
      return `<ul class="checklist">${content.map((item) => `<li>${item}</li>`).join("")}</ul>`;
    }

    if (section.type === "kpi") {
      return `
        <div class="custom-kpi-grid">
          ${content
            .map((item) => {
              const [label, value] = item.split(":");
              return `
                <article class="mini-kpi">
                  <span>${escapeHtml(label || item)}</span>
                  <strong>${escapeHtml(value || "--")}</strong>
                </article>
              `;
            })
            .join("")}
        </div>
      `;
    }

    return `<div class="rich-note">${content.map((item) => `<p>${item}</p>`).join("")}</div>`;
  }

  function renderEventCards(events, compact) {
    return events
      .map((event) => {
        const country = getCountryByCode(event.countryCode);
        return `
          <article class="list-card ${compact ? "list-card--compact" : ""}">
            <div class="list-card__top">
              <span class="country-pill" style="--pill-color:${country.color};">${localize(country.name)}</span>
              <span>${formatDate(event.start, { dateStyle: "medium" })}</span>
            </div>
            <h3>${localize(event.title)}</h3>
            <p>${localize(event.summary)}</p>
            <button class="btn btn--ghost btn--small" data-action="open-google-calendar" data-event-id="${event.id}">
              ${t("connectGoogleCalendar")}
            </button>
          </article>
        `;
      })
      .join("");
  }

  function renderPublishCards(items) {
    return items.length
      ? items
          .map(
            (item) => `
              <article class="list-card list-card--compact">
                <div class="list-card__top">
                  <span class="status-pill status-pill--${item.status}">${t(item.status)}</span>
                  <span>${formatDate(item.start, { dateStyle: "medium" })}</span>
                </div>
                <h3>${localize(item.title)}</h3>
                <p>${localize(item.copy)}</p>
                <div class="inline-tags">
                  ${renderPlatformBadge(item.platform)}
                  <span class="tag">${escapeHtml(item.contentType)}</span>
                </div>
                <button class="btn btn--ghost btn--small" type="button" data-action="open-publish-item" data-publish-id="${item.id}">
                  ${t("overview")}
                </button>
              </article>
            `
          )
          .join("")
      : renderEmptyState(t("noEvents"));
  }

  function renderCampaignCards(campaigns) {
    return campaigns.length
      ? campaigns.map(renderCampaignListItem).join("")
      : renderEmptyState(t("noCampaigns"));
  }

  function renderCampaignListItem(campaign) {
    const ratio = Math.min(100, Math.round((campaign.spend / campaign.budget) * 100));
    return `
      <article class="campaign-card">
        <div class="campaign-card__head">
          <div>
            <span class="status-pill status-pill--${campaign.status}">${t(campaign.status)}</span>
            <h3>${localize(campaign.name)}</h3>
          </div>
          ${renderPlatformBadge(campaign.platform)}
        </div>
        <div class="metric-inline">
          <span>${t("clicks")} <strong>${formatNumber(campaign.clicks)}</strong></span>
          <span>${t("leads")} <strong>${formatNumber(campaign.leads)}</strong></span>
          <span>${t("signUpsMetric")} <strong>${formatNumber(campaign.signUps)}</strong></span>
        </div>
        <div class="progress-track">
          <span style="width:${ratio}%"></span>
        </div>
        <div class="metric-inline metric-inline--small">
          <span>${t("spend")} ${formatCurrency(campaign.spend)}</span>
          <span>${t("budget")} ${formatCurrency(campaign.budget)}</span>
        </div>
        <button class="btn btn--ghost btn--small" data-action="open-campaign-modal" data-campaign-id="${campaign.id}">
          ${t("overview")}
        </button>
      </article>
    `;
  }

  function renderCampaignKpis(campaigns) {
    if (!campaigns.length) return renderEmptyState(t("noCampaigns"));
    const totals = campaigns.reduce(
      (acc, item) => {
        acc.budget += item.budget;
        acc.spend += item.spend;
        acc.clicks += item.clicks;
        acc.leads += item.leads;
        acc.signUps += item.signUps;
        return acc;
      },
      { budget: 0, spend: 0, clicks: 0, leads: 0, signUps: 0 }
    );

    return [
      { label: t("budget"), value: formatCurrency(totals.budget) },
      { label: t("spend"), value: formatCurrency(totals.spend) },
      { label: t("clicks"), value: formatNumber(totals.clicks) },
      { label: t("leads"), value: formatNumber(totals.leads) },
      { label: t("signUpsMetric"), value: formatNumber(totals.signUps) }
    ]
      .map(
        (item) => `
          <article class="kpi-card">
            <span>${item.label}</span>
            <strong>${item.value}</strong>
          </article>
        `
      )
      .join("");
  }

  function renderTaskColumn(status) {
    const filtered = getFilteredTasks(state.filters.tasksPage).filter((task) => task.status === status);
    return `
      <section class="task-column">
        <div class="task-column__head">
          <h3>${t(status)}</h3>
          <span>${filtered.length}</span>
        </div>
        <div class="task-column__body" data-task-status="${status}">
          ${filtered.length
            ? filtered
                .map(
                  (task) => `
                    <article class="task-card" data-action="open-task-modal" data-task-id="${task.id}">
                      <div class="task-card__top">
                        <span class="priority-dot priority-dot--${task.priority}"></span>
                        <span class="status-pill status-pill--${task.status}">${t(task.status)}</span>
                      </div>
                      <h4>${localize(task.title)}</h4>
                      <p>${localize(task.description)}</p>
                      <div class="task-card__meta">
                        <span>${task.assignee}</span>
                        <span>${formatDate(task.dueDate, { dateStyle: "medium" })}</span>
                      </div>
                      <div class="inline-tags">
                        ${renderPlatformBadge(task.platform)}
                        ${task.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
                      </div>
                    </article>
                  `
                )
                .join("")
            : `<div class="empty-column">${t("noTasks")}</div>`}
        </div>
      </section>
    `;
  }

  function renderTaskListItem(task) {
    return `
      <article class="list-card list-card--compact" data-action="open-task-modal" data-task-id="${task.id}">
        <div class="list-card__top">
          <span class="status-pill status-pill--${task.status}">${t(task.status)}</span>
          <span>${formatDate(task.dueDate, { dateStyle: "medium" })}</span>
        </div>
        <h3>${localize(task.title)}</h3>
        <p>${localize(task.description)}</p>
        <div class="metric-inline metric-inline--small">
          <span>${task.assignee}</span>
          ${renderPlatformBadge(task.platform)}
        </div>
      </article>
    `;
  }

  function renderEmptyState(message) {
    return `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><p>${message}</p></div>`;
  }

  function renderCountrySelector(groupPath, compact = false) {
    const group = getNested(state.filters, groupPath);
    const visibleCountries = countries.filter((country) =>
      localize(country.name).toLowerCase().includes((group.search || "").toLowerCase())
    );

    return `
      <div class="country-selector ${compact ? "country-selector--compact" : ""}">
        <label class="toolbar-field">
          <span>${t("filterCountries")}</span>
          <input type="search" value="${escapeHtml(group.search || "")}" data-search-group="${groupPath}" placeholder="${t("search")}" />
        </label>
        <div class="country-selector__chips">
          ${visibleCountries
            .map(
              (country) => `
                <button
                  type="button"
                  class="country-chip ${group.countries.includes(country.code) ? "is-active" : ""}"
                  data-action="country-toggle"
                  data-scope="${groupPath}"
                  data-code="${country.code}"
                  style="--chip-color:${country.color};"
                >
                  ${localize(country.name)}
                </button>
              `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderMiniSelect(groupPath, fieldName, options, includeAll) {
    const values = includeAll ? [["all", t("all")], ...options] : options;
    const selected = getNested(state.filters, groupPath)[fieldName];
    return `
      <label class="mini-select">
        <select name="${fieldName}" data-filter-group="${groupPath}">
          ${values
            .map(([value, label]) => `<option value="${value}" ${selected === value ? "selected" : ""}>${label}</option>`)
            .join("")}
        </select>
      </label>
    `;
  }

  function renderSelectField(groupPath, fieldName, label, options, includeAll) {
    const values = includeAll ? [["all", t("all")], ...options] : options;
    const selected = getNested(state.filters, groupPath)[fieldName];
    return `
      <label class="toolbar-field">
        <span>${label}</span>
        <select name="${fieldName}" data-filter-group="${groupPath}">
          ${values
            .map(([value, optionLabel]) => `<option value="${value}" ${selected === value ? "selected" : ""}>${optionLabel}</option>`)
            .join("")}
        </select>
      </label>
    `;
  }

  function renderPlatformBadge(platformId) {
    const platform = getPlatform(platformId);
    return `
      <span class="platform-badge" style="--platform-color:${platform.color};">
        <i class="${platform.icon}"></i>
        ${localize(platform.label)}
      </span>
    `;
  }

  function renderSocialCard(item, metricType, range) {
    const platform = getPlatform(item.platform);
    const data = metricType === "upload" ? item.upload[range] : item.growth[range];
    const segments = metricType === "upload"
      ? [data.posts, data.reels, data.stories]
      : normalizeGrowthSegments(data);
    const first = segments[0];
    const second = segments[1];
    const third = segments[2];
    const centerValue = metricType === "upload" ? `${data.total}` : `+${formatNumber(data.netGrowth)}`;

    return `
      <article class="social-card">
        <div class="social-card__head">
          ${renderPlatformBadge(item.platform)}
          <strong>${centerValue}</strong>
        </div>
        <div class="donut" style="--segment-a:${first}; --segment-b:${second}; --segment-c:${third};">
          <div class="donut__center">${metricType === "upload" ? t("publishedItems") : t("growth")}</div>
        </div>
        <div class="social-legend">
          ${metricType === "upload"
            ? `
              <span><i class="dot dot--a"></i>${t("posts")} ${data.posts}%</span>
              <span><i class="dot dot--b"></i>${t("reels")} ${data.reels}%</span>
              <span><i class="dot dot--c"></i>${t("stories")} ${data.stories}%</span>
            `
            : `
              <span><i class="dot dot--a"></i>${t("followers")} ${formatNumber(data.followers)}</span>
              <span><i class="dot dot--b"></i>${t("unfollow")} ${formatNumber(data.unfollow)}</span>
              <span><i class="dot dot--c"></i>${t("engagement")} ${data.engagement}%</span>
            `}
        </div>
      </article>
    `;
  }

  function renderAvatarControl(name, label, options, selected, colorMode) {
    return `
      <section class="control-card">
        <h3>${label}</h3>
        <div class="option-grid ${colorMode ? "option-grid--swatches" : ""}">
          ${options
            .map((option) => {
              const value = String(option);
              const checked = value === String(selected);
              return `
                <label class="option-pill ${checked ? "is-active" : ""} ${colorMode ? "option-pill--color" : ""}" ${
                colorMode ? `style="--swatch:${value};"` : ""
              }>
                  <input type="radio" name="${name}" value="${value}" data-avatar-control="true" ${checked ? "checked" : ""} />
                  <span>${colorMode ? "" : escapeHtml(prettyOptionLabel(name, value))}</span>
                </label>
              `;
            })
            .join("")}
        </div>
      </section>
    `;
  }

  function renderProfileSettings() {
    return `
      <form id="settings-profile-form" class="settings-form">
        <label class="field">
          <span>${t("fullName")}</span>
          <input type="text" name="fullName" value="${escapeHtml(state.currentUser.fullName)}" />
        </label>
        <label class="field">
          <span>${t("email")}</span>
          <input type="email" name="email" value="${escapeHtml(state.currentUser.email)}" />
        </label>
        <label class="field">
          <span>${t("phone")}</span>
          <input type="tel" name="phone" value="${escapeHtml(state.currentUser.phone)}" />
        </label>
        <label class="field">
          <span>${t("language")}</span>
          <select name="language">
            <option value="en" ${state.lang === "en" ? "selected" : ""}>English</option>
            <option value="ar" ${state.lang === "ar" ? "selected" : ""}>العربية</option>
            <option value="fa" ${state.lang === "fa" ? "selected" : ""}>فارسی</option>
          </select>
        </label>
        <label class="field">
          <span>${t("theme")}</span>
          <select name="theme">
            <option value="dark" ${state.theme === "dark" ? "selected" : ""}>${t("darkMode")}</option>
            <option value="light" ${state.theme === "light" ? "selected" : ""}>${t("lightMode")}</option>
          </select>
        </label>
        <p class="form-message" data-form-message></p>
        <button class="btn btn--primary" type="submit">${t("saveChanges")}</button>
      </form>
    `;
  }

  function renderSecuritySettings() {
    return `
      <form id="settings-password-form" class="settings-form">
        <label class="field">
          <span>${t("currentPassword")}</span>
          <input type="password" name="currentPassword" />
        </label>
        <label class="field">
          <span>${t("newPassword")}</span>
          <input type="password" name="newPassword" />
        </label>
        <label class="field">
          <span>${t("confirmPassword")}</span>
          <input type="password" name="confirmPassword" />
        </label>
        <p class="field-hint">${t("passwordRule")}</p>
        <p class="form-message" data-form-message></p>
        <button class="btn btn--primary" type="submit">${t("saveChanges")}</button>
      </form>
    `;
  }

  function openWidgetModal(widgetName) {
    const modal = getModal();
    const content = document.getElementById("modal-content");
    const body = {
      news: renderNewsWidget(),
      events: renderUpcomingEventsWidget("dashboard.events"),
      social: renderSocialWidget(),
      tasks: renderTodoWidget(),
      campaigns: renderCampaignsWidget()
    }[widgetName];

    content.innerHTML = `
      <div class="modal-section">
        <div class="section-head">
          <div>
            <h2>${t(widgetName === "news" ? "liveNews" : widgetName === "events" ? "upcomingEvents" : widgetName === "social" ? "socialOverview" : widgetName === "tasks" ? "todoList" : "runningCampaigns")}</h2>
          </div>
        </div>
        ${body}
      </div>
    `;
    modal.showModal();
  }

  function openCustomSectionModal() {
    const modal = getModal();
    const content = document.getElementById("modal-content");
    content.innerHTML = `
      <div class="modal-section">
        <div class="section-head">
          <div>
            <h2>${t("addSectionTitle")}</h2>
          </div>
        </div>
        <form id="custom-section-form" class="settings-form">
          <label class="field">
            <span>${t("sectionName")}</span>
            <input type="text" name="sectionTitle" />
          </label>
          <label class="field">
            <span>${t("sectionType")}</span>
            <select name="sectionType">
              <option value="note">${t("sectionTypeNote")}</option>
              <option value="kpi">${t("sectionTypeKpi")}</option>
              <option value="checklist">${t("sectionTypeChecklist")}</option>
            </select>
          </label>
          <label class="field">
            <span>${t("sectionContent")}</span>
            <textarea rows="6" name="sectionContent" placeholder="${escapeHtml(t("sectionPlaceholder"))}"></textarea>
          </label>
          <p class="form-message" data-form-message></p>
          <button class="btn btn--primary" type="submit">${t("create")}</button>
        </form>
      </div>
    `;
    modal.showModal();
  }

  function openTaskModal(taskId) {
    const task = state.db.tasks.find((item) => item.id === taskId);
    const modal = getModal();
    const content = document.getElementById("modal-content");
    content.innerHTML = `
      <div class="modal-section">
        <div class="section-head">
          <div>
            <h2>${task ? t("edit") : t("addTask")}</h2>
          </div>
        </div>
        <form id="task-form" class="settings-form">
          <input type="hidden" name="taskId" value="${task ? task.id : ""}" />
          <label class="field">
            <span>${t("taskTitle")}</span>
            <input type="text" name="title" value="${escapeHtml(task ? localize(task.title) : "")}" />
          </label>
          <label class="field">
            <span>${t("taskDescription")}</span>
            <textarea rows="4" name="description">${escapeHtml(task ? localize(task.description) : "")}</textarea>
          </label>
          <label class="field">
            <span>${t("status")}</span>
            <select name="status">
              ${["backlog", "open", "review", "done", "deleted"]
                .map((status) => `<option value="${status}" ${task && task.status === status ? "selected" : ""}>${t(status)}</option>`)
                .join("")}
            </select>
          </label>
          <label class="field">
            <span>${t("priority")}</span>
            <select name="priority">
              ${["low", "medium", "high", "urgent"]
                .map((priority) => `<option value="${priority}" ${task && task.priority === priority ? "selected" : ""}>${t(priority)}</option>`)
                .join("")}
            </select>
          </label>
          <label class="field">
            <span>${t("assignee")}</span>
            <select name="assignee">
              ${teamMembers
                .map((member) => `<option value="${member}" ${task && task.assignee === member ? "selected" : ""}>${member}</option>`)
                .join("")}
            </select>
          </label>
          <label class="field">
            <span>${t("reviewer")}</span>
            <select name="reviewer">
              ${teamMembers
                .map((member) => `<option value="${member}" ${task && task.reviewer === member ? "selected" : ""}>${member}</option>`)
                .join("")}
            </select>
          </label>
          <label class="field">
            <span>${t("platform")}</span>
            <select name="platform">
              ${platformMeta
                .map(
                  (platform) =>
                    `<option value="${platform.id}" ${task && task.platform === platform.id ? "selected" : ""}>${localize(platform.label)}</option>`
                )
                .join("")}
            </select>
          </label>
          <label class="field">
            <span>${t("dueDate")}</span>
            <input type="date" name="dueDate" value="${task ? task.dueDate : ""}" />
          </label>
          <label class="field">
            <span>${t("tags")}</span>
            <input type="text" name="tags" value="${task ? escapeHtml(task.tags.join(", ")) : ""}" placeholder="${escapeHtml(t("taskTagsPlaceholder"))}" />
          </label>
          <p class="form-message" data-form-message></p>
          <button class="btn btn--primary" type="submit">${task ? t("update") : t("create")}</button>
        </form>
      </div>
    `;
    modal.showModal();
  }

  function openPublishModal(publishId) {
    const item = state.db.publishItems.find((entry) => entry.id === publishId);
    if (!item) return;
    const modal = getModal();
    document.getElementById("modal-content").innerHTML = `
      <div class="modal-section">
        <div class="section-head">
          <div>
            <h2>${localize(item.title)}</h2>
            <div>${renderPlatformBadge(item.platform)}</div>
          </div>
        </div>
        <div class="modal-note">
          <span class="status-pill status-pill--${item.status}">${t(item.status)}</span>
          <p>${localize(item.copy)}</p>
          <p><strong>${t("contentType")}:</strong> ${escapeHtml(item.contentType)}</p>
          <p><strong>${t("date")}:</strong> ${formatDate(item.start, { dateStyle: "full" })}</p>
        </div>
      </div>
    `;
    modal.showModal();
  }

  function openCampaignModal(campaignId) {
    const campaign = state.db.campaigns.find((item) => item.id === campaignId);
    if (!campaign) return;
    const modal = getModal();
    document.getElementById("modal-content").innerHTML = `
      <div class="modal-section">
        <div class="section-head">
          <div>
            <h2>${localize(campaign.name)}</h2>
            <div>${renderPlatformBadge(campaign.platform)}</div>
          </div>
        </div>
        <div class="custom-kpi-grid">
          <article class="mini-kpi"><span>${t("clicks")}</span><strong>${formatNumber(campaign.clicks)}</strong></article>
          <article class="mini-kpi"><span>${t("leads")}</span><strong>${formatNumber(campaign.leads)}</strong></article>
          <article class="mini-kpi"><span>${t("signUpsMetric")}</span><strong>${formatNumber(campaign.signUps)}</strong></article>
          <article class="mini-kpi"><span>${t("ctr")}</span><strong>${campaign.ctr}%</strong></article>
          <article class="mini-kpi"><span>${t("cpl")}</span><strong>${formatCurrency(campaign.cpl)}</strong></article>
          <article class="mini-kpi"><span>${t("roas")}</span><strong>${campaign.roas}x</strong></article>
        </div>
      </div>
    `;
    modal.showModal();
  }

  function getModal() {
    return document.getElementById("app-modal");
  }

  function closeModal() {
    const modal = getModal();
    if (modal && modal.open) {
      modal.close();
    }
  }

  function initEventsCalendar() {
    const container = document.getElementById("events-calendar-view");
    if (!container) return;

    const events = getFilteredEvents(state.filters.eventsPage).map((item) => {
      const country = getCountryByCode(item.countryCode);
      return {
        id: item.id,
        title: localize(item.title),
        start: item.start,
        end: item.end,
        allDay: item.allDay,
        color: country.color,
        url: buildGoogleCalendarUrl(item),
        extendedProps: {
          summary: localize(item.summary)
        }
      };
    });

    if (!window.FullCalendar) {
      container.innerHTML = renderEventCards(getFilteredEvents(state.filters.eventsPage));
      return;
    }

    state.calendars.events = new window.FullCalendar.Calendar(container, {
      initialView: "dayGridMonth",
      locale: localeMap[state.lang],
      height: "auto",
      dayMaxEvents: 3,
      headerToolbar: {
        left: "prev,next today",
        center: "title",
        right: ""
      },
      events,
      eventClick(info) {
        info.jsEvent.preventDefault();
        window.open(info.event.url, "_blank", "noopener");
      },
      eventDidMount(info) {
        info.el.title = info.event.extendedProps.summary;
      }
    });

    state.calendars.events.render();
  }

  function initPublishCalendar() {
    const container = document.getElementById("publish-calendar-view");
    if (!container) return;

    const items = getFilteredPublishItems().map((item) => {
      const platform = getPlatform(item.platform);
      return {
        id: item.id,
        title: `${localize(item.title)} • ${localize(platform.label)}`,
        start: item.start,
        end: item.end,
        color: platform.color
      };
    });

    if (!window.FullCalendar) {
      container.innerHTML = renderPublishCards(getFilteredPublishItems());
      return;
    }

    state.calendars.publish = new window.FullCalendar.Calendar(container, {
      initialView: "dayGridMonth",
      locale: localeMap[state.lang],
      height: "auto",
      dayMaxEvents: 3,
      headerToolbar: {
        left: "prev,next today",
        center: "title",
        right: ""
      },
      events: items,
      eventClick(info) {
        info.jsEvent.preventDefault();
        openPublishModal(info.event.id);
      }
    });

    state.calendars.publish.render();
  }

  function initTaskBoard() {
    if (!window.Sortable) return;
    const columns = Array.from(document.querySelectorAll("[data-task-status]"));
    columns.forEach((column) => {
      const sortable = window.Sortable.create(column, {
        group: "tasks",
        animation: 150,
        ghostClass: "task-card--ghost",
        onEnd(evt) {
          const taskId = evt.item.dataset.taskId;
          const newStatus = evt.to.dataset.taskStatus;
          state.db.tasks = state.db.tasks.map((task) => (task.id === taskId ? { ...task, status: newStatus } : task));
          saveDb();
          showToast(t("taskUpdated"), "success");
          refreshTaskColumnCounts();
        }
      });
      state.sortables.push(sortable);
    });
  }

  function initCampaignChart() {
    const canvas = document.getElementById("campaign-chart");
    if (!canvas) return;

    const campaigns = getFilteredCampaigns();
    const labels = campaigns.map((item) => localize(item.name));
    const clicks = campaigns.map((item) => item.clicks);
    const leads = campaigns.map((item) => item.leads);

    if (!window.Chart) {
      const fallback = document.getElementById("campaign-chart-fallback");
      fallback.classList.remove("is-hidden");
      fallback.innerHTML = campaigns
        .map(
          (item) => `
            <div class="fallback-bar">
              <span>${localize(item.name)}</span>
              <strong>${formatNumber(item.clicks)}</strong>
              <div class="progress-track"><span style="width:${Math.min(100, item.clicks / 60)}%"></span></div>
            </div>
          `
        )
        .join("");
      return;
    }

    state.charts.campaign = new window.Chart(canvas, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: t("clicks"),
            data: clicks,
            backgroundColor: "#1d79fd"
          },
          {
            label: t("leads"),
            data: leads,
            backgroundColor: "#1dfd3d"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: state.theme === "dark" ? "#ffffff" : "#05141e"
            }
          }
        },
        scales: {
          x: {
            ticks: { color: state.theme === "dark" ? "#d8e7f7" : "#223648" },
            grid: { color: state.theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(5,20,30,0.08)" }
          },
          y: {
            ticks: { color: state.theme === "dark" ? "#d8e7f7" : "#223648" },
            grid: { color: state.theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(5,20,30,0.08)" }
          }
        }
      }
    });
  }

  function updateAvatarPreview() {
    const stage = document.getElementById("avatar-preview");
    if (!stage) return;
    stage.innerHTML = createAvatarSvg(state.filters.avatarBuilder, 220);
    document.querySelectorAll("[data-avatar-control]").forEach((input) => {
      const pill = input.closest(".option-pill");
      if (pill) {
        pill.classList.toggle("is-active", input.checked);
      }
    });
  }

  function saveAvatar() {
    updateCurrentUser({ avatarConfig: { ...state.filters.avatarBuilder } });
    showToast(t("avatarUpdated"), "success");
    renderRoute();
  }

  function getFilteredEvents(filters) {
    const selectedCountries = filters.countries || [];
    const endDate = getRangeEnd(filters.range || "week");
    return state.db.events
      .filter((item) => new Date(item.start) >= startOfToday() && new Date(item.start) <= endDate)
      .filter((item) => !selectedCountries.length || selectedCountries.includes(item.countryCode))
      .sort((a, b) => new Date(a.start) - new Date(b.start));
  }

  function getFilteredPublishItems() {
    const filters = state.filters.publishPage;
    return state.db.publishItems
      .filter((item) => filters.platform === "all" || item.platform === filters.platform)
      .filter((item) => filters.status === "all" || item.status === filters.status)
      .sort((a, b) => new Date(a.start) - new Date(b.start));
  }

  function getFilteredTasks(filters) {
    const targetFilters = filters.status !== undefined ? filters : state.filters.dashboard.tasks;
    const search = (targetFilters.search || "").toLowerCase();
    return state.db.tasks
      .filter((task) => targetFilters.status === "all" || task.status === targetFilters.status)
      .filter((task) => targetFilters.platform === undefined || targetFilters.platform === "all" || task.platform === targetFilters.platform)
      .filter((task) => targetFilters.priority === undefined || targetFilters.priority === "all" || task.priority === targetFilters.priority)
      .filter((task) => targetFilters.assignee === "all" || task.assignee === targetFilters.assignee)
      .filter((task) => filterByTaskDate(task, targetFilters.date || "today"))
      .filter((task) => !search || localize(task.title).toLowerCase().includes(search) || localize(task.description).toLowerCase().includes(search));
  }

  function getFilteredCampaigns(filters) {
    const target = filters || state.filters.campaignsPage;
    return state.db.campaigns
      .filter((campaign) => !target.platform || target.platform === "all" || campaign.platform === target.platform)
      .filter((campaign) => !target.objective || target.objective === "all" || campaign.objective === target.objective)
      .filter((campaign) => !target.status || target.status === "all" || campaign.status === target.status)
      .sort((a, b) => b.clicks - a.clicks);
  }

  function getDashboardHeroStats() {
    const todayTasks = getFilteredTasks({ status: "all", date: "today", assignee: "all", platform: "all", priority: "all", search: "" }).length;
    const activeCampaigns = state.db.campaigns.filter((item) => item.status === "active").length;
    const nextWeekEvents = getFilteredEvents({ range: "week", countries: [], search: "" }).length;
    const thisMonthPublished = state.db.publishItems.filter((item) => item.status === "scheduled" || item.status === "published").length;
    return [
      { label: t("workload"), value: `${todayTasks} ${t("tasks")}` },
      { label: t("liveNow"), value: `${activeCampaigns} ${t("campaigns")}` },
      { label: t("upcomingEvents"), value: `${nextWeekEvents}` },
      { label: t("publishedItems"), value: `${thisMonthPublished}` }
    ];
  }

  function toggleCountry(groupPath, code) {
    const group = getNested(state.filters, groupPath);
    if (!group) return;
    if (group.countries.includes(code)) {
      group.countries = group.countries.filter((item) => item !== code);
    } else {
      group.countries = [...group.countries, code];
    }
  }

  function startOfToday() {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }

  function getRangeEnd(range) {
    const end = startOfToday();
    if (range === "day") {
      end.setDate(end.getDate() + 1);
      return end;
    }
    if (range === "week") {
      end.setDate(end.getDate() + 7);
      return end;
    }
    end.setMonth(end.getMonth() + 1);
    return end;
  }

  function filterByTaskDate(task, dateFilter) {
    if (dateFilter === "all") return true;
    const due = new Date(task.dueDate);
    const today = startOfToday();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    if (dateFilter === "today") {
      return isSameDay(due, today);
    }
    if (dateFilter === "tomorrow") {
      return isSameDay(due, tomorrow);
    }
    if (dateFilter === "week") {
      return due >= today && due <= nextWeek;
    }
    return true;
  }

  function isSameDay(a, b) {
    return new Date(a).toDateString() === new Date(b).toDateString();
  }

  function normalizeGrowthSegments(data) {
    const total = data.followers + data.unfollow + Math.max(1, data.engagement);
    return [
      Math.round((data.followers / total) * 100),
      Math.round((data.unfollow / total) * 100),
      Math.max(1, 100 - Math.round((data.followers / total) * 100) - Math.round((data.unfollow / total) * 100))
    ];
  }

  function getCountryByCode(code) {
    return countries.find((country) => country.code === code) || countries[0];
  }

  function getPlatform(id) {
    return platformMeta.find((platform) => platform.id === id) || platformMeta[0];
  }

  function buildGoogleCalendarUrl(eventItem) {
    const start = formatGoogleCalendarDate(eventItem.start, true);
    const end = formatGoogleCalendarDate(addOneDay(eventItem.end || eventItem.start), true);
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: localize(eventItem.title),
      details: localize(eventItem.summary),
      dates: `${start}/${end}`
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function formatGoogleCalendarDate(dateValue, dateOnly) {
    const date = new Date(dateValue);
    if (dateOnly) {
      return [
        date.getUTCFullYear(),
        String(date.getUTCMonth() + 1).padStart(2, "0"),
        String(date.getUTCDate()).padStart(2, "0")
      ].join("");
    }
    return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  }

  function addOneDay(dateValue) {
    const date = new Date(dateValue);
    date.setDate(date.getDate() + 1);
    return date;
  }

  function filterCountryChipsInDom(container, query) {
    const normalized = query.trim().toLowerCase();
    container.querySelectorAll(".country-chip").forEach((chip) => {
      chip.hidden = normalized && !chip.textContent.toLowerCase().includes(normalized);
    });
  }

  function applyTaskSearchToBoard(query) {
    const normalized = query.trim().toLowerCase();
    document.querySelectorAll(".task-card").forEach((card) => {
      card.hidden = normalized && !card.textContent.toLowerCase().includes(normalized);
    });
    refreshTaskColumnCounts();
  }

  function refreshTaskColumnCounts() {
    document.querySelectorAll(".task-column").forEach((column) => {
      const count = Array.from(column.querySelectorAll(".task-card")).filter((card) => !card.hidden).length;
      const countLabel = column.querySelector(".task-column__head span");
      if (countLabel) countLabel.textContent = count;
      const empty = column.querySelector(".empty-column");
      if (empty) empty.hidden = count > 0;
    });
  }

  function createAvatarSvg(config, size) {
    const faceShapeMap = {
      round: '<circle cx="100" cy="108" r="54" />',
      oval: '<ellipse cx="100" cy="108" rx="50" ry="58" />',
      "soft-square": '<rect x="50" y="52" rx="28" ry="28" width="100" height="112" />',
      heart: '<path d="M100 54c-28-18-56 4-56 32 0 38 32 72 56 86 24-14 56-48 56-86 0-28-28-50-56-32z" />'
    };
    const eyeMap = {
      wide: '<circle cx="80" cy="106" r="6" /><circle cx="120" cy="106" r="6" />',
      calm: '<path d="M70 106c6-8 14-8 20 0M110 106c6-8 14-8 20 0" stroke-linecap="round" stroke-width="5" fill="none" />',
      focus: '<rect x="73" y="100" width="14" height="10" rx="5" /><rect x="113" y="100" width="14" height="10" rx="5" />',
      spark: '<path d="M76 98l4 8 4-8 4 8M116 98l4 8 4-8 4 8" stroke-linecap="round" stroke-width="4" fill="none" />'
    };
    const noseMap = {
      soft: '<path d="M101 110c-3 6-4 12 2 14" fill="none" stroke-width="4" stroke-linecap="round" />',
      classic: '<path d="M100 98v24" fill="none" stroke-width="4" stroke-linecap="round" />',
      button: '<circle cx="100" cy="120" r="4" />',
      defined: '<path d="M100 96l-6 24h12z" />'
    };
    const beardMap = {
      none: "",
      mustache: '<path d="M78 132c10 8 16 8 22 0 6 8 12 8 22 0" fill="none" stroke-width="5" stroke-linecap="round" />',
      goatee: '<path d="M90 138c4 10 16 16 20 16 4 0 16-6 20-16" />',
      full: '<path d="M62 132c4 24 20 38 38 38s34-14 38-38c-10 10-24 16-38 16s-28-6-38-16z" />'
    };
    const accessoryMap = {
      none: "",
      glasses:
        '<rect x="62" y="94" width="30" height="22" rx="8" fill="none" stroke-width="4" /><rect x="108" y="94" width="30" height="22" rx="8" fill="none" stroke-width="4" /><path d="M92 104h16" fill="none" stroke-width="4" />',
      headset:
        '<path d="M58 110c0-28 18-48 42-48s42 20 42 48" fill="none" stroke-width="6" /><rect x="46" y="108" width="14" height="26" rx="7" /><rect x="140" y="108" width="14" height="26" rx="7" />',
      cap:
        '<path d="M50 86c14-20 86-20 100 0v12H50z" /><path d="M150 96c-4 10-14 16-26 18" fill="none" stroke-width="5" stroke-linecap="round" />'
    };
    const beardFill = config.beard === "full" || config.beard === "goatee" ? "#3f2b1b" : "transparent";
    const strokeColor = "#05141e";
    const accent = "#1d79fd";
    const softAccent = "#00c4ff";

    return `
      <svg viewBox="0 0 200 200" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="avatar">
        <defs>
          <linearGradient id="bg-grad" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stop-color="#051429" />
            <stop offset="100%" stop-color="#0b2235" />
          </linearGradient>
        </defs>
        <rect width="200" height="200" rx="44" fill="url(#bg-grad)" />
        <circle cx="44" cy="42" r="16" fill="${softAccent}" opacity="0.55" />
        <circle cx="158" cy="34" r="12" fill="#ffcc00" opacity="0.75" />
        <circle cx="164" cy="156" r="18" fill="#1dfd3d" opacity="0.18" />
        <path d="M56 82c8-28 82-38 100 0" fill="${accent}" opacity="0.95" />
        <g fill="${config.skinTone}" stroke="${strokeColor}" stroke-width="4">
          ${faceShapeMap[config.faceShape]}
        </g>
        <g fill="${strokeColor}" stroke="${strokeColor}">
          ${eyeMap[config.eyes]}
          ${noseMap[config.nose]}
          <path d="M80 142c12 10 28 10 40 0" fill="none" stroke-width="5" stroke-linecap="round" />
        </g>
        <g fill="${beardFill}" stroke="${strokeColor}" stroke-width="4">
          ${beardMap[config.beard]}
        </g>
        <g fill="none" stroke="${strokeColor}" stroke-width="4">
          ${accessoryMap[config.accessory] || ""}
        </g>
      </svg>
    `;
  }

  function getRandomAvatarPreset() {
    const preset = avatarPresets[Math.floor(Math.random() * avatarPresets.length)];
    return { ...preset };
  }

  function savePreferenceToUser() {
    persistPreferences();
    if (!state.currentUser) return;
    updateCurrentUser({
      preferences: {
        language: state.lang,
        theme: state.theme
      }
    });
  }

  function setFormMessage(form, message, tone) {
    const messageEl = form.querySelector("[data-form-message]");
    if (!messageEl) return;
    messageEl.textContent = message;
    messageEl.dataset.tone = tone;
  }

  function clearFormMessage(form) {
    if (!form) return;
    const messageEl = form.querySelector("[data-form-message]");
    if (!messageEl) return;
    messageEl.textContent = "";
    delete messageEl.dataset.tone;
  }

  function showToast(message, tone) {
    const stack = document.getElementById("toast-stack");
    if (!stack) return;
    const toast = document.createElement("div");
    toast.className = `toast toast--${tone || "info"}`;
    toast.textContent = message;
    stack.appendChild(toast);
    window.setTimeout(() => {
      toast.classList.add("is-leaving");
      window.setTimeout(() => toast.remove(), 240);
    }, 2600);
  }

  function setFlashMessage(message, tone) {
    sessionStorage.setItem(FLASH_KEY, JSON.stringify({ message, tone }));
  }

  function showFlashMessageIfNeeded() {
    try {
      const flash = JSON.parse(sessionStorage.getItem(FLASH_KEY) || "null");
      if (flash?.message) {
        showToast(flash.message, flash.tone);
      }
      sessionStorage.removeItem(FLASH_KEY);
    } catch (error) {
      sessionStorage.removeItem(FLASH_KEY);
    }
  }

  function t(key) {
    return translations[state.lang]?.[key] || translations.en[key] || key;
  }

  function localize(value) {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value[state.lang] || value.en || Object.values(value)[0] || "";
  }

  function getNested(object, path) {
    return path.split(".").reduce((acc, segment) => (acc ? acc[segment] : undefined), object);
  }

  function encodePassword(value) {
    return window.btoa(unescape(encodeURIComponent(value)));
  }

  function isStrongPassword(value) {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/.test(value);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isValidPhone(value) {
    return /^\+?[0-9\s\-()]{7,20}$/.test(value);
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function formatDate(value, options) {
    return new Intl.DateTimeFormat(localeMap[state.lang], options).format(new Date(value));
  }

  function formatNumber(value) {
    return new Intl.NumberFormat(localeMap[state.lang]).format(value);
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat(localeMap[state.lang], {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function prettyOptionLabel(name, value) {
    if (value === "none") return name === "beard" ? t("noBeard") : t("noAccessory");
    return value
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }
})();
