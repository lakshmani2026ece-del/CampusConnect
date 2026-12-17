/* =====================================================
   CampusConnect - script.js
   Shared by every page. Each page runs only the code
   for the elements it contains.
   ===================================================== */
'use strict';

/* ---------- Event data (edit this list to change events) ---------- */
const EVENTS = [
  {
    id: 'hackathon', title: 'CodeSprint 24-Hour Hackathon', category: 'Technical',
    date: '2027-01-22', deadline: '2027-01-18', time: '9:00 AM onwards',
    venue: 'Innovation Lab, Block A', organiser: 'Coding Club', seats: 120, taken: 86,
    icon: '</>', featured: true,
    summary: 'Build a working solution to a real campus problem in 24 hours.',
    details: 'Teams of up to four design, build and demo a project overnight. Mentors are available throughout, and meals are provided. Bring your laptop and charger. Each participant registers individually.'
  },
  {
    id: 'cultural-fest', title: 'Rhythm Cultural Night', category: 'Cultural',
    date: '2027-02-12', deadline: '2027-02-08', time: '5:00 PM - 9:30 PM',
    venue: 'Open Air Auditorium', organiser: 'Fine Arts Association', seats: 500, taken: 312,
    icon: '♫', featured: true,
    summary: 'An evening of music, dance and drama by student performers.',
    details: 'The annual cultural night features solo and group performances, a battle of bands and a short play. Register to reserve your entry pass and carry your college ID card.'
  },
  {
    id: 'cricket', title: 'Inter-Department Cricket Cup', category: 'Sports',
    date: '2027-02-20', deadline: '2027-02-10', time: '8:00 AM - 5:00 PM',
    venue: 'College Sports Ground', organiser: 'Physical Education Department', seats: 96, taken: 96,
    icon: '🏏', featured: false,
    summary: 'Departments compete in a knockout tennis-ball cricket tournament.',
    details: 'A two-day knockout tournament with eight-over matches. Players represent their own department. Sports shoes and department jerseys are required.'
  },
  {
    id: 'ai-workshop', title: 'Hands-on AI and Machine Learning', category: 'Workshop',
    date: '2027-01-30', deadline: '2027-01-27', time: '10:00 AM - 4:00 PM',
    venue: 'Seminar Hall 2', organiser: 'Department of AI & DS', seats: 60, taken: 41,
    icon: 'AI', featured: true,
    summary: 'Train your first model in a beginner-friendly, one-day workshop.',
    details: 'Learn data preparation, model training and evaluation through guided exercises. Basic programming knowledge helps but is not essential. Certificates are given to all who attend.'
  },
  {
    id: 'blood-donation', title: 'Blood Donation Camp', category: 'Social',
    date: '2027-01-12', deadline: '2027-01-11', time: '9:30 AM - 3:30 PM',
    venue: 'Health Centre', organiser: 'NSS Unit', seats: 150, taken: 64,
    icon: '♥', featured: false,
    summary: 'Give an hour and help save lives at the NSS blood donation camp.',
    details: 'Organised with a local hospital blood bank. Medical staff check eligibility before donation. Eat a proper meal beforehand and bring your college ID. Volunteers are welcome too.'
  },
  {
    id: 'project-expo', title: 'Innovation Project Expo', category: 'Technical',
    date: '2027-03-05', deadline: '2027-02-26', time: '10:00 AM - 3:00 PM',
    venue: 'Main Block Atrium', organiser: 'Innovation Council', seats: 80, taken: 22,
    icon: '⚙', featured: false,
    summary: 'Showcase your project to faculty, industry guests and fellow students.',
    details: 'Present a working prototype or model at your stall. A panel reviews originality, usefulness and presentation, and the best three projects receive awards.'
  }
];

const STORAGE_KEY = 'campusconnect-registrations';

/* ---------- Helpers ---------- */
const $ = (selector) => document.querySelector(selector);

/* Create an element with a class and text (textContent keeps it safe) */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* A link to another page of the site (opens in the same tab) */
function pageLink(href, text, className) {
  const link = el('a', className, text);
  link.href = href;
  return link;
}

/* 'YYYY-MM-DD' -> local Date at the end of that day */
function toDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day, 23, 59, 59);
}

function formatDate(iso) {
  return toDate(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/* Registrations are saved in this browser only */
function getRegistrations() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function saveRegistration(record) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...getRegistrations(), record]));
  } catch (error) {
    /* Storage blocked: the confirmation is still shown for this visit */
  }
}

/* Seats left and registration status of an event */
function getAvailability(event) {
  const registered = getRegistrations().filter((r) => r.eventId === event.id).length;
  const seatsLeft = Math.max(event.seats - event.taken - registered, 0);
  if (toDate(event.deadline) < new Date()) return { open: false, seatsLeft, label: 'Registration closed' };
  if (seatsLeft === 0) return { open: false, seatsLeft, label: 'Fully booked' };
  return { open: true, seatsLeft, label: `${seatsLeft} seats left` };
}

function findEvent(id) {
  return EVENTS.find((event) => event.id === id);
}

/* Upcoming events first, ordered by date */
function sortedEvents() {
  const now = new Date();
  const isPast = (event) => toDate(event.date) < now;
  return [...EVENTS].sort((a, b) => isPast(a) - isPast(b) || toDate(a.date) - toDate(b.date));
}

/* Event artwork drawn as SVG, so no image files or internet are needed */
function eventImage(event) {
  const colours = {
    Technical: ['#4338ca', '#06b6d4'],
    Cultural: ['#be185d', '#f59e0b'],
    Sports: ['#047857', '#84cc16'],
    Workshop: ['#6d28d9', '#ec4899'],
    Social: ['#b91c1c', '#fb7185']
  };
  const [from, to] = colours[event.category];
  const icon = event.icon.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient></defs>
    <rect width="640" height="360" fill="url(#g)"/>
    <g fill="#fff" fill-opacity=".14">
      <circle cx="560" cy="50" r="130"/><circle cx="70" cy="330" r="110"/><circle cx="320" cy="180" r="105"/>
    </g>
    <text x="320" y="182" fill="#fff" font-family="sans-serif" font-size="96" font-weight="700"
      text-anchor="middle" dominant-baseline="central">${icon}</text>
  </svg>`;
  const image = el('img', 'event-image');
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  image.alt = `${event.title} illustration`;
  image.width = 640;
  image.height = 360;
  return image;
}

/* One card design, used on the Home and Events pages */
function createEventCard(event) {
  const card = el('article', 'event-card');
  const body = el('div', 'event-body');
  const meta = el('p', 'event-meta');
  const availability = getAvailability(event);

  meta.append(
    el('span', `badge cat-${event.category.toLowerCase()}`, event.category),
    el('time', '', formatDate(event.date))
  );
  meta.lastChild.dateTime = event.date;

  const footer = el('div', 'event-footer');
  const details = pageLink(`event-details.html?id=${event.id}`, 'View details', 'btn btn-primary btn-small');
  details.setAttribute('aria-label', `View details of ${event.title}`);
  footer.append(el('span', `status ${availability.open ? 'open' : 'closed'}`, availability.label), details);

  body.append(meta, el('h3', '', event.title), el('p', 'event-summary', event.summary), footer);
  card.append(eventImage(event), body);
  return card;
}

/* ---------- Shared: mobile menu and footer year ---------- */
function initLayout() {
  const toggle = $('.nav-toggle');
  const nav = $('.primary-nav');

  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  $('.year').textContent = new Date().getFullYear();
}

/* ---------- Home page ---------- */
function initHome() {
  const events = sortedEvents();
  $('#stat-events').textContent = EVENTS.length;
  $('#stat-categories').textContent = new Set(EVENTS.map((e) => e.category)).size;
  $('#stat-open').textContent = EVENTS.filter((e) => getAvailability(e).open).length;

  $('#featured-events').append(...events.filter((e) => e.featured).map(createEventCard));

  const next = events.find((e) => toDate(e.date) >= new Date());
  const panel = $('#next-up');
  if (!next) {
    panel.hidden = true;
    return;
  }
  panel.append(
    el('p', 'next-label', 'Next on campus'),
    el('h2', '', next.title),
    el('p', '', `${formatDate(next.date)} · ${next.venue}`),
    pageLink(`event-details.html?id=${next.id}`, 'See details', 'btn btn-light')
  );
}

/* ---------- Events page: category filter and search ---------- */
function initEvents() {
  const list = $('#event-list');
  const search = $('#event-search');
  const buttons = [...document.querySelectorAll('.filter-btn')];
  const requested = new URLSearchParams(location.search).get('category');
  let category = buttons.some((b) => b.dataset.category === requested) ? requested : 'All';

  function render() {
    const term = search.value.trim().toLowerCase();
    const matches = sortedEvents().filter((event) =>
      (category === 'All' || event.category === category) &&
      `${event.title} ${event.summary} ${event.venue}`.toLowerCase().includes(term));

    list.replaceChildren(...matches.map(createEventCard));
    $('#result-count').textContent = `Showing ${matches.length} of ${EVENTS.length} events`;
    $('#empty-state').hidden = matches.length > 0;

    buttons.forEach((button) => {
      const active = button.dataset.category === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  buttons.forEach((button) => button.addEventListener('click', () => {
    category = button.dataset.category;
    render();
  }));
  search.addEventListener('input', render);
  $('#reset-filters').addEventListener('click', () => {
    category = 'All';
    search.value = '';
    render();
  });
  render();
}

/* ---------- Event details page ---------- */
function initDetails() {
  const container = $('#event-details');
  const event = findEvent(new URLSearchParams(location.search).get('id'));

  if (!event) {
    container.append(
      el('h1', '', 'Event not found'),
      el('p', '', 'Choose an event from the events page to see its details.'),
      pageLink('events.html', 'Browse events', 'btn btn-primary')
    );
    return;
  }

  function render() {
    const availability = getAvailability(event);
    const layout = el('div', 'details-layout');
    const main = el('div');
    const side = el('aside', 'card details-side');
    const facts = el('dl', 'summary');

    main.append(
      eventImage(event),
      el('span', `badge cat-${event.category.toLowerCase()}`, event.category),
      el('h1', '', event.title),
      el('p', 'lead', event.summary),
      el('h2', '', 'About this event'),
      el('p', '', event.details)
    );

    [
      ['Date', formatDate(event.date)],
      ['Time', event.time],
      ['Venue', event.venue],
      ['Organiser', event.organiser],
      ['Register by', formatDate(event.deadline)],
      ['Total seats', event.seats],
      ['Availability', availability.label]
    ].forEach(([term, value]) => facts.append(el('dt', '', term), el('dd', '', value)));

    side.append(el('h2', '', 'Event information'), facts);
    if (availability.open) {
      side.append(pageLink(`register.html?event=${event.id}`, 'Register for this event', 'btn btn-primary btn-block'));
    } else {
      side.append(
        el('p', 'status closed', `${availability.label}. You can pick another event.`),
        pageLink('events.html', 'See other events', 'btn btn-outline btn-block')
      );
    }

    layout.append(main, side);
    container.replaceChildren(layout);
  }

  document.title = `${event.title} | CampusConnect`;
  render();
  /* Refresh the seat count when a registration is made in another tab */
  window.addEventListener('storage', render);
}

/* ---------- Registration page: validation and confirmation ---------- */
function initRegister() {
  const form = $('#registration-form');
  const confirmation = $('#confirmation');
  const alertBox = $('#form-alert');
  const eventSelect = form.elements.event;
  const fieldNames = ['name', 'email', 'phone', 'department', 'event'];
  const requested = new URLSearchParams(location.search).get('event');

  /* Strip spaces, hyphens and the optional +91 prefix */
  const cleanPhone = (value) => value.replace(/[\s-]/g, '').replace(/^\+91/, '');

  /* Each validator returns an error message, or '' when valid */
  const validators = {
    name: (v) => {
      if (!v) return 'Please enter your name.';
      return /^(?=.{3,60}$)\p{L}[\p{L}\p{M} .'-]*$/u.test(v) ? '' : 'Use at least 3 characters: letters, spaces or . \' - only.';
    },
    email: (v) => {
      if (!v) return 'Please enter your email address.';
      return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v) ? '' : 'Enter a valid email, such as name@college.edu.';
    },
    phone: (v) => {
      if (!v) return 'Please enter your phone number.';
      return /^[6-9]\d{9}$/.test(cleanPhone(v)) ? '' : 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.';
    },
    department: (v) => (v ? '' : 'Please select your department.'),
    event: (v) => {
      if (!v) return 'Please select an event.';
      const event = findEvent(v);
      return event && getAvailability(event).open ? '' : 'Registration is not available for this event.';
    }
  };

  /* Fill the event list; closed or full events cannot be chosen */
  function loadEventOptions() {
    const selected = eventSelect.value;
    eventSelect.length = 1; /* keep the placeholder */
    sortedEvents().forEach((event) => {
      const availability = getAvailability(event);
      const note = availability.open ? formatDate(event.date) : availability.label;
      const option = new Option(`${event.title} (${note})`, event.id);
      option.disabled = !availability.open;
      eventSelect.add(option);
    });
    eventSelect.value = selected;
  }

  function setError(name, message) {
    const input = form.elements[name];
    $(`#${name}-error`).textContent = message;
    input.setAttribute('aria-invalid', String(Boolean(message)));
  }

  function validateField(name) {
    const message = validators[name](form.elements[name].value.trim());
    setError(name, message);
    return !message;
  }

  function clearMessages() {
    alertBox.hidden = true;
    fieldNames.forEach((name) => {
      setError(name, '');
      form.elements[name].removeAttribute('aria-invalid');
    });
  }

  function showConfirmation(record, event) {
    $('#confirmation-message').textContent =
      `Thank you, ${record.name}. Your place for ${event.title} is reserved.`;
    const summary = $('#confirmation-summary');
    summary.replaceChildren();
    [
      ['Registration ID', record.id],
      ['Event date', formatDate(event.date)],
      ['Venue', event.venue],
      ['Department', record.department],
      ['Email', record.email],
      ['Phone', record.phone]
    ].forEach(([term, value]) => summary.append(el('dt', '', term), el('dd', '', value)));
    form.hidden = true;
    confirmation.hidden = false;
    confirmation.focus();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    alertBox.hidden = true;

    const invalid = fieldNames.filter((name) => !validateField(name));
    if (invalid.length) {
      form.elements[invalid[0]].focus();
      return;
    }

    const record = {
      id: `CC-${Date.now().toString(36).toUpperCase()}`,
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim().toLowerCase(),
      phone: cleanPhone(form.elements.phone.value.trim()),
      department: form.elements.department.value,
      eventId: eventSelect.value
    };

    if (getRegistrations().some((r) => r.email === record.email && r.eventId === record.eventId)) {
      alertBox.textContent = 'This email is already registered for the selected event.';
      alertBox.hidden = false;
      return;
    }

    saveRegistration(record);
    showConfirmation(record, findEvent(record.eventId));
  });

  /* Check a field when the user leaves it, and re-check while correcting it */
  fieldNames.forEach((name) => {
    const input = form.elements[name];
    input.addEventListener('blur', () => { if (input.value) validateField(name); });
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') validateField(name);
    });
  });

  form.addEventListener('reset', clearMessages);

  $('#register-another').addEventListener('click', () => {
    form.reset();
    loadEventOptions();
    confirmation.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });

  loadEventOptions();
  const preselected = findEvent(requested);
  if (preselected && getAvailability(preselected).open) eventSelect.value = preselected.id;
}

/* ---------- Start ---------- */
initLayout();

/* Run only the code whose element exists on this page */
if ($('#featured-events')) initHome();
if ($('#event-list')) initEvents();
if ($('#event-details')) initDetails();
if ($('#registration-form')) initRegister();
