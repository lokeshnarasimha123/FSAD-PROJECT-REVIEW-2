const lmsData = {
  profile: {
    name: 'Sarah Walker',
    title: 'Course Administrator',
    email: 'sarah@lmspro.com',
    notifications: 'All updates'
  },
  courses: [
    { id: 1, title: 'AI for Educators', instructor: 'Dr. Patel', status: 'Published', progress: 92 },
    { id: 2, title: 'Full Stack LMS Development', instructor: 'Maya Chen', status: 'Draft', progress: 54 },
    { id: 3, title: 'Advanced UI/UX for E-Learning', instructor: 'Noah Smith', status: 'Published', progress: 76 }
  ],
  assignments: [
    { id: 1, title: 'Update onboarding workflow', due: 'Today', status: 'In progress' },
    { id: 2, title: 'Review learner feedback', due: 'Tomorrow', status: 'Open' },
    { id: 3, title: 'Publish weekly lesson plan', due: 'Friday', status: 'Completed' }
  ],
  announcements: [
    { id: 1, message: 'New adaptive learning path module is live.', time: '2h ago' },
    { id: 2, message: 'Staff meeting scheduled for Thursday at 11 AM.', time: 'Yesterday' }
  ]
};

function saveState() {
  localStorage.setItem('lmsState', JSON.stringify(lmsData));
}

function loadState() {
  const stored = localStorage.getItem('lmsState');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      Object.assign(lmsData, parsed);
    } catch (error) {
      console.warn('Unable to load LMS state', error);
    }
  }
}

function initLMSPage(page) {
  loadState();
  if (page === 'dashboard') renderDashboard();
  if (page === 'courses') renderCourses();
  if (page === 'assignments') renderAssignments();
  if (page === 'announcements') renderAnnouncements();
  if (page === 'profile') renderProfile();
}

function renderDashboard() {
  const announcementsContainer = document.getElementById('dashboardAnnouncements');
  const assignmentsContainer = document.getElementById('dashboardAssignments');
  const courseCount = lmsData.courses.length;
  const studentCount = 420;
  const pendingCount = lmsData.assignments.filter(item => item.status !== 'Completed').length;
  document.getElementById('dashboardCourses').textContent = courseCount;
  document.getElementById('dashboardStudents').textContent = studentCount;
  document.getElementById('dashboardTasks').textContent = pendingCount;
  announcementsContainer.innerHTML = lmsData.announcements.slice(0, 3).map(item => `
    <div class="announcement-card">
      <strong>${item.message}</strong>
      <span class="announcement-meta">${item.time}</span>
    </div>
  `).join('');
  assignmentsContainer.innerHTML = lmsData.assignments.slice(0, 3).map(item => `
    <div class="task-card">
      <strong>${item.title}</strong>
      <span class="task-meta">Due: ${item.due} · ${item.status}</span>
    </div>
  `).join('');
}

function renderCourses() {
  const body = document.getElementById('coursesTableBody');
  body.innerHTML = lmsData.courses.map(course => `
    <tr>
      <td>${course.title}</td>
      <td>${course.instructor}</td>
      <td><span class="badge">${course.status}</span></td>
      <td>${course.progress}%</td>
      <td><button class="button button-secondary" onclick="editCourse(${course.id})">Edit</button></td>
    </tr>
  `).join('');
  document.getElementById('coursesPublished').textContent = lmsData.courses.filter(c => c.status === 'Published').length;
  document.getElementById('coursesDraft').textContent = lmsData.courses.filter(c => c.status === 'Draft').length;
  document.getElementById('coursesArchived').textContent = lmsData.courses.filter(c => c.status === 'Archived').length;
}

function renderAssignments() {
  const list = document.getElementById('assignmentsList');
  list.innerHTML = lmsData.assignments.map(item => `
    <div class="task-card">
      <strong>${item.title}</strong>
      <span class="task-meta">Due: ${item.due} · ${item.status}</span>
      <div>
        <button class="button button-secondary" onclick="editAssignment(${item.id})">Edit</button>
      </div>
    </div>
  `).join('');
  document.getElementById('assignmentsOpen').textContent = lmsData.assignments.filter(i => i.status === 'Open').length;
  document.getElementById('assignmentsInProgress').textContent = lmsData.assignments.filter(i => i.status === 'In progress').length;
  document.getElementById('assignmentsCompleted').textContent = lmsData.assignments.filter(i => i.status === 'Completed').length;
}

function renderAnnouncements() {
  const feed = document.getElementById('announcementsFeed');
  feed.innerHTML = lmsData.announcements.map(item => `
    <div class="announcement-card">
      <strong>${item.message}</strong>
      <span class="announcement-meta">${item.time}</span>
    </div>
  `).join('');
}

function renderProfile() {
  document.getElementById('profileName').value = lmsData.profile.name;
  document.getElementById('profileTitle').value = lmsData.profile.title;
  document.getElementById('profileEmail').value = lmsData.profile.email;
  document.getElementById('profileNotifications').value = lmsData.profile.notifications;
}

function openModal(html) {
  const overlay = document.getElementById('modalOverlay');
  document.getElementById('modalContent').innerHTML = html;
  overlay.classList.remove('hidden');
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  overlay.classList.add('hidden');
}

function showCourseForm(courseId = null) {
  const course = lmsData.courses.find(item => item.id === courseId) || {};
  openModal(`
    <h2>${course.id ? 'Edit Course' : 'Add New Course'}</h2>
    <form class="form-panel" onsubmit="saveCourse(event, ${course.id || 'null'})">
      <div class="field-row"><label>Course title</label><input id="courseTitle" value="${course.title || ''}" required></div>
      <div class="field-row"><label>Instructor</label><input id="courseInstructor" value="${course.instructor || ''}" required></div>
      <div class="field-row"><label>Status</label>
        <select id="courseStatus">
          <option ${course.status === 'Draft' ? 'selected' : ''}>Draft</option>
          <option ${course.status === 'Published' ? 'selected' : ''}>Published</option>
          <option ${course.status === 'Archived' ? 'selected' : ''}>Archived</option>
        </select>
      </div>
      <div class="field-row"><label>Completion %</label><input id="courseProgress" type="number" min="0" max="100" value="${course.progress ?? 0}" required></div>
      <button class="button button-primary" type="submit">Save course</button>
    </form>
  `);
}

function saveCourse(event, courseId) {
  event.preventDefault();
  const title = document.getElementById('courseTitle').value.trim();
  const instructor = document.getElementById('courseInstructor').value.trim();
  const status = document.getElementById('courseStatus').value;
  const progress = Number(document.getElementById('courseProgress').value);
  if (courseId) {
    const course = lmsData.courses.find(item => item.id === courseId);
    Object.assign(course, { title, instructor, status, progress });
  } else {
    lmsData.courses.push({ id: Date.now(), title, instructor, status, progress });
  }
  saveState();
  closeModal();
  renderCourses();
}

function editCourse(courseId) {
  showCourseForm(courseId);
}

function showAssignmentForm(assignmentId = null) {
  const assignment = lmsData.assignments.find(item => item.id === assignmentId) || {};
  openModal(`
    <h2>${assignment.id ? 'Edit Assignment' : 'Add Assignment'}</h2>
    <form class="form-panel" onsubmit="saveAssignment(event, ${assignment.id || 'null'})">
      <div class="field-row"><label>Task title</label><input id="assignmentTitle" value="${assignment.title || ''}" required></div>
      <div class="field-row"><label>Due date</label><input id="assignmentDue" value="${assignment.due || ''}" required></div>
      <div class="field-row"><label>Status</label>
        <select id="assignmentStatus">
          <option ${assignment.status === 'Open' ? 'selected' : ''}>Open</option>
          <option ${assignment.status === 'In progress' ? 'selected' : ''}>In progress</option>
          <option ${assignment.status === 'Completed' ? 'selected' : ''}>Completed</option>
        </select>
      </div>
      <button class="button button-primary" type="submit">Save assignment</button>
    </form>
  `);
}

function saveAssignment(event, assignmentId) {
  event.preventDefault();
  const title = document.getElementById('assignmentTitle').value.trim();
  const due = document.getElementById('assignmentDue').value.trim();
  const status = document.getElementById('assignmentStatus').value;
  if (assignmentId) {
    const assignment = lmsData.assignments.find(item => item.id === assignmentId);
    Object.assign(assignment, { title, due, status });
  } else {
    lmsData.assignments.push({ id: Date.now(), title, due, status });
  }
  saveState();
  closeModal();
  renderAssignments();
}

function editAssignment(id) {
  showAssignmentForm(id);
}

function showAnnouncementForm() {
  openModal(`
    <h2>Publish Announcement</h2>
    <form class="form-panel" onsubmit="saveAnnouncement(event)">
      <div class="field-row"><label>Message</label><textarea id="announcementMessage" required></textarea></div>
      <button class="button button-primary" type="submit">Publish</button>
    </form>
  `);
}

function saveAnnouncement(event) {
  event.preventDefault();
  const message = document.getElementById('announcementMessage').value.trim();
  if (!message) return;
  lmsData.announcements.unshift({ id: Date.now(), message, time: 'Just now' });
  saveState();
  closeModal();
  renderAnnouncements();
}

function saveProfile(event) {
  event.preventDefault();
  lmsData.profile.name = document.getElementById('profileName').value.trim();
  lmsData.profile.title = document.getElementById('profileTitle').value.trim();
  lmsData.profile.email = document.getElementById('profileEmail').value.trim();
  lmsData.profile.notifications = document.getElementById('profileNotifications').value;
  saveState();
  const button = event.target.querySelector('button[type=submit]');
  button.textContent = 'Saved';
  setTimeout(() => button.textContent = 'Save profile', 1200);
}

window.initLMSPage = initLMSPage;
window.showCourseForm = showCourseForm;
window.editCourse = editCourse;
window.showAssignmentForm = showAssignmentForm;
window.editAssignment = editAssignment;
window.showAnnouncementForm = showAnnouncementForm;
window.closeModal = closeModal;
window.saveCourse = saveCourse;
window.saveAssignment = saveAssignment;
window.saveAnnouncement = saveAnnouncement;
window.saveProfile = saveProfile;
