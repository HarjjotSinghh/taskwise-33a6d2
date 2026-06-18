// Shared seed constants + copy blocks for the Taskwise landing.
// Single source of truth so the light- and dark-mode renders never drift.

export const PRODUCT = {
  name: "Taskwise",
  oneLiner: "A calm, focused personal task manager with projects, due dates, and priorities.",
  h1: "Tasks without the team.",
  dek: "A focused workspace for solo work. Projects, due dates, priorities. No mentions, no notifications, no meeting invites."} as const;

export const NAV_LINKS = [
  { href: "#quickstart", label: "Quickstart" },
  { href: "#endpoints", label: "Endpoints" },
  { href: "#signature", label: "Signature" },
  { href: "#faq", label: "FAQ" }] as const;

export const QUICKSTART = [
  {
    step: "01",
    command: 'taskwise new project "Client work"',
    note: "Create a project to group related tasks."},
  {
    step: "02",
    command: 'taskwise add "Ship v1" --due 2025-12-15 --priority high',
    note: "Drop in a task with a due date and priority."},
  {
    step: "03",
    command: "taskwise done",
    note: "Mark a task complete. Counters update in place."}] as const;

export const ENDPOINTS = [
  { method: "POST", path: "/api/projects", purpose: "Create a project" },
  { method: "GET", path: "/api/projects", purpose: "List projects" },
  { method: "POST", path: "/api/tasks", purpose: "Add a task" },
  { method: "GET", path: "/api/tasks", purpose: "Today's tasks (filtered server-side)" },
  { method: "PATCH", path: "/api/tasks/:id", purpose: "Update or mark complete" },
  { method: "GET", path: "/api/tasks?project_id", purpose: "Tasks for one project" },
  { method: "GET", path: "/api/auth/me", purpose: "Current account" },
  { method: "GET", path: "/api/export", purpose: "Download your data as JSON" }] as const;

export const TRACE = [
  { time: "09:14", task: "Ship onboarding copy", project: "Client work" },
  { time: "09:32", task: "Call with designer", project: "Studio" },
  { time: "10:01", task: "Review weekly analytics", project: "Newsletter" },
  { time: "10:18", task: "Outline Q4 roadmap", project: "Product" },
  { time: "10:47", task: "Reply to two emails", project: "Inbox" }] as const;

export const FAQ = [
  {
    q: "Does Taskwise work offline?",
    a: "Yes. Tasks live in your browser between syncs, so a dropped connection never costs you a checkmark. Open the app and the work is still there."},
  {
    q: "Is there a team mode?",
    a: "No. Taskwise is intentionally solo. If you need shared boards, mentions, or assignment graphs, this is not the tool — and we won't pretend it is."},
  {
    q: "Where does my data live?",
    a: "In your account, on our infrastructure, in a single private SQLite file per user. You can export the whole thing as JSON at any time from Settings."},
  {
    q: "How much does it cost?",
    a: "Free while we shape the personal workspace. When paid plans arrive, you'll get a clear export window and a fair price. No surprise seat charges for tools you didn't ask for."},
  {
    q: "Can I migrate from another task app?",
    a: "JSON import and CSV import for the major competitors land in the next release. Until then, a fresh project takes about a minute."}] as const;