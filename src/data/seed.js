const day = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

export const DEMO_PASSWORD = 'tasknest123';

export function createSeedState() {
  const users = [
    { id: 'u-leader', name: 'Maya Chen', email: 'leader@tasknest.demo', password: DEMO_PASSWORD, role: 'leader', title: 'Team leader', initials: 'MC', color: 'violet' },
    { id: 'u-student', name: 'Aarav Sharma', email: 'student@tasknest.demo', password: DEMO_PASSWORD, role: 'student', title: 'Product design', initials: 'AS', color: 'blue' },
    { id: 'u-zoya', name: 'Zoya Patel', email: 'zoya@tasknest.demo', password: DEMO_PASSWORD, role: 'student', title: 'Research & UX', initials: 'ZP', color: 'peach' },
    { id: 'u-kabir', name: 'Kabir Nair', email: 'kabir@tasknest.demo', password: DEMO_PASSWORD, role: 'student', title: 'Frontend developer', initials: 'KN', color: 'green' },
    { id: 'u-faculty', name: 'Dr. Elena Thomas', email: 'faculty@tasknest.demo', password: DEMO_PASSWORD, role: 'faculty', title: 'Faculty guide', initials: 'ET', color: 'pink' },
    { id: 'u-leader-2', name: 'Omar Farooq', email: 'omar@tasknest.demo', password: DEMO_PASSWORD, role: 'leader', title: 'Team leader', initials: 'OF', color: 'teal' },
    { id: 'u-nisha', name: 'Nisha Rao', email: 'nisha@tasknest.demo', password: DEMO_PASSWORD, role: 'student', title: 'Data & research', initials: 'NR', color: 'yellow' },
  ];

  const projects = [
    {
      id: 'p-campus', name: 'Campus Connect', description: 'A student-built hub to help new students find clubs, events and study groups on campus.',
      goal: 'Launch a clickable prototype and validate it with 20 students.', startDate: day(-24), endDate: day(18), ownerId: 'u-leader', facultyId: 'u-faculty',
      memberIds: ['u-leader', 'u-student', 'u-zoya', 'u-kabir'], color: 'violet',
    },
    {
      id: 'p-library', name: 'Smart Library Kiosk', description: 'An approachable self-service kiosk concept for finding and reserving library resources.',
      goal: 'Present a tested kiosk flow and research summary at the faculty review.', startDate: day(-17), endDate: day(31), ownerId: 'u-leader-2', facultyId: 'u-faculty',
      memberIds: ['u-leader-2', 'u-nisha', 'u-zoya'], color: 'blue',
    },
  ];

  const tasks = [
    { id: 't-research', projectId: 'p-campus', title: 'Map the first-week student journey', description: 'Capture the moments when a new student needs help finding people, places or events.', assigneeId: 'u-student', priority: 'High', status: 'Completed', dueDate: day(-7), dependencies: [], subtasks: [{ id: 's-r1', title: 'Review orientation feedback', done: true }, { id: 's-r2', title: 'Draft journey map', done: true }], comments: [{ id: 'c-r1', userId: 'u-leader', text: 'Great synthesis. The welcome-week moments are especially useful.', createdAt: new Date(Date.now() - 86400000 * 6).toISOString() }], evidence: [], createdAt: new Date(Date.now() - 86400000 * 12).toISOString() },
    { id: 't-interviews', projectId: 'p-campus', title: 'Run 5 student interviews', description: 'Speak with new students about how they currently discover campus activities.', assigneeId: 'u-zoya', priority: 'Medium', status: 'Completed', dueDate: day(-4), dependencies: [], subtasks: [{ id: 's-i1', title: 'Prepare interview guide', done: true }, { id: 's-i2', title: 'Complete five conversations', done: true }, { id: 's-i3', title: 'Share key themes', done: true }], comments: [], evidence: [{ id: 'e-interview', name: 'interview-themes.pdf', type: 'application/pdf', size: 384000, submittedBy: 'u-zoya', submittedAt: new Date(Date.now() - 86400000 * 3).toISOString(), preview: '' }], createdAt: new Date(Date.now() - 86400000 * 11).toISOString() },
    { id: 't-pitch', projectId: 'p-campus', title: 'Build the project pitch deck', description: 'Turn our research and product direction into a concise review-ready story.', assigneeId: 'u-student', priority: 'High', status: 'In Progress', dueDate: day(3), dependencies: [], subtasks: [{ id: 's-p1', title: 'Outline the story', done: true }, { id: 's-p2', title: 'Add research insights', done: true }, { id: 's-p3', title: 'Create product concept slides', done: false }, { id: 's-p4', title: 'Add next-step timeline', done: false }], comments: [{ id: 'c-p1', userId: 'u-zoya', text: 'I can share the interview quotes for the insights slide.', createdAt: new Date(Date.now() - 3600000 * 22).toISOString() }], evidence: [], createdAt: new Date(Date.now() - 86400000 * 8).toISOString() },
    { id: 't-prototype', projectId: 'p-campus', title: 'Design the discovery dashboard', description: 'Create the first dashboard concept for events, clubs and study groups.', assigneeId: 'u-zoya', priority: 'Medium', status: 'To Do', dueDate: day(6), dependencies: ['t-pitch'], subtasks: [{ id: 's-d1', title: 'Sketch dashboard hierarchy', done: false }, { id: 's-d2', title: 'Review concept with the team', done: false }], comments: [], evidence: [], createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
    { id: 't-feedback', projectId: 'p-campus', title: 'Summarize prototype feedback', description: 'Collect feedback from an early walkthrough and turn it into design actions.', assigneeId: 'u-kabir', priority: 'High', status: 'In Progress', dueDate: day(-2), dependencies: [], subtasks: [{ id: 's-f1', title: 'Prepare feedback prompts', done: true }, { id: 's-f2', title: 'Run a walkthrough', done: false }], comments: [], evidence: [], createdAt: new Date(Date.now() - 86400000 * 7).toISOString() },
    { id: 't-review', projectId: 'p-campus', title: 'Prepare the faculty review', description: 'Bring the team story, prototype and learning summary together for review.', assigneeId: 'u-kabir', priority: 'Low', status: 'To Do', dueDate: day(14), dependencies: ['t-prototype'], subtasks: [], comments: [], evidence: [], createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 't-kiosk-research', projectId: 'p-library', title: 'Compare kiosk discovery patterns', description: 'Review common library discovery and reservation flows.', assigneeId: 'u-nisha', priority: 'Medium', status: 'Completed', dueDate: day(-3), dependencies: [], subtasks: [{ id: 's-k1', title: 'Collect reference examples', done: true }, { id: 's-k2', title: 'Write a short comparison', done: true }], comments: [], evidence: [], createdAt: new Date(Date.now() - 86400000 * 9).toISOString() },
    { id: 't-kiosk-wireframe', projectId: 'p-library', title: 'Sketch the kiosk search flow', description: 'Explore a simple path from search to availability and reservation.', assigneeId: 'u-zoya', priority: 'High', status: 'In Progress', dueDate: day(4), dependencies: [], subtasks: [{ id: 's-k3', title: 'Draft search states', done: true }, { id: 's-k4', title: 'Review with guide', done: false }], comments: [], evidence: [], createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
  ];

  const activity = [
    { id: 'a-1', actorId: 'u-student', type: 'completed', text: 'completed', target: 'Map the first-week student journey', projectId: 'p-campus', createdAt: new Date(Date.now() - 86400000 * 1.1).toISOString() },
    { id: 'a-2', actorId: 'u-zoya', type: 'evidence', text: 'submitted evidence for', target: 'Run 5 student interviews', projectId: 'p-campus', createdAt: new Date(Date.now() - 86400000 * 1.5).toISOString() },
    { id: 'a-3', actorId: 'u-leader', type: 'assigned', text: 'assigned a task to Aarav Sharma', target: 'Build the project pitch deck', projectId: 'p-campus', createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 'a-4', actorId: 'u-kabir', type: 'comment', text: 'added a comment to', target: 'Prepare the faculty review', projectId: 'p-campus', createdAt: new Date(Date.now() - 86400000 * 2.6).toISOString() },
    { id: 'a-5', actorId: 'u-leader-2', type: 'project', text: 'updated the project plan for', target: 'Smart Library Kiosk', projectId: 'p-library', createdAt: new Date(Date.now() - 86400000 * 3).toISOString() },
  ];

  const notifications = [
    { id: 'n-1', userId: 'u-student', type: 'assigned', title: 'A task is ready for you', body: 'Maya assigned “Build the project pitch deck”.', createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), read: false, href: '/app/tasks/t-pitch' },
    { id: 'n-2', userId: 'u-student', type: 'deadline', title: 'Deadline coming up', body: 'The project pitch deck is due in 3 days.', createdAt: new Date(Date.now() - 3600000 * 8).toISOString(), read: false, href: '/app/tasks/t-pitch' },
    { id: 'n-3', userId: 'u-leader', type: 'overdue', title: 'A task needs attention', body: 'Prototype feedback is past its deadline.', createdAt: new Date(Date.now() - 3600000 * 12).toISOString(), read: false, href: '/app/tasks/t-feedback' },
    { id: 'n-4', userId: 'u-faculty', type: 'evidence', title: 'New evidence submitted', body: 'Zoya shared interview themes for Campus Connect.', createdAt: new Date(Date.now() - 86400000 * 1.5).toISOString(), read: false, href: '/app/evidence' },
  ];

  return { users, projects, tasks, activity, notifications };
}
