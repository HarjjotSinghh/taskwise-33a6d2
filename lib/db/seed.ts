import { db } from "./index";
import { user } from "./schema";
import { projects, tasks } from "./domain";

function isoDays(offsetDays: number): string {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export async function seedDatabase(): Promise<void> {
  // ---- Users (better-auth `user` table is the contract's `users`) ----
  const [alice] = await db
    .insert(user)
    .values([
      {
        id: "user_alice_seed",
        email: "alice@taskwise.app",
        name: "Alice Chen",
        emailVerified: true},
      {
        id: "user_blair_seed",
        email: "blair@taskwise.app",
        name: "Blair Okonkwo",
        emailVerified: true},
      {
        id: "user_caleb_seed",
        email: "caleb@taskwise.app",
        name: "Caleb Rivera",
        emailVerified: false}])
    .onConflictDoNothing()
    .returning();

  if (!alice) return;

  const aliceId = "user_alice_seed";
  const blairId = "user_blair_seed";

  // ---- Projects ----
  const [websiteProject, clientProject, personalProject] = await db
    .insert(projects)
    .values([
      {
        id: "proj_website_seed",
        userId: aliceId,
        name: "Marketing Website Refresh",
        description:
          "Rebuild the landing page and pricing pages ahead of the Q3 launch.",
        color: "#FF5A1F",
        status: "active"},
      {
        id: "proj_client_seed",
        userId: aliceId,
        name: "Client Onboarding — Northwind",
        description:
          "Discovery doc, kickoff workshop, and first sprint planning for Northwind.",
        color: "#3D5AFE",
        status: "active"},
      {
        id: "proj_personal_seed",
        userId: aliceId,
        name: "Personal Admin",
        description:
          "Life admin: appointments, paperwork, and small home errands.",
        color: "#00B386",
        status: "active"},
      {
        id: "proj_archived_seed",
        userId: aliceId,
        name: "Old Newsletter Cleanup",
        description:
          "Decommission the 2022 newsletter list and archive the Mailchimp assets.",
        color: "#8E8E93",
        status: "archived"},
      {
        id: "proj_blair_seed",
        userId: blairId,
        name: "Quarterly OKRs",
        description: "Draft and circulate the next 90-day OKRs for the team.",
        color: "#FF5A1F",
        status: "active"}])
    .onConflictDoNothing()
    .returning();

  if (!websiteProject || !clientProject || !personalProject) return;

  const now = new Date();

  // ---- Tasks ----
  await db
    .insert(tasks)
    .values([
      {
        id: "task_hero_seed",
        projectId: websiteProject.id,
        userId: aliceId,
        title: "Write hero copy for the new homepage",
        description:
          "Three headline variants (8–12 words) plus a 2-sentence subhead. Aim for clarity over cleverness.",
        notes: "Reference competitor copy doc in /research/hero.md.",
        priority: "high",
        status: "in_progress",
        category: "writing",
        dueDate: isoDays(2)},
      {
        id: "task_pricing_seed",
        projectId: websiteProject.id,
        userId: aliceId,
        title: "Pricing comparison table",
        description:
          "Three tiers, monthly + annual, with a CTA per row. Confirm numbers with finance before shipping.",
        notes: null,
        priority: "medium",
        status: "todo",
        category: "design",
        dueDate: isoDays(5)},
      {
        id: "task_audit_seed",
        projectId: websiteProject.id,
        userId: aliceId,
        title: "Audit current sitemap and 404s",
        description:
          "Run Screaming Frog, log broken links, and flag redirects that go more than one hop.",
        notes: "Export saved to /research/audit-2025.csv.",
        priority: "low",
        status: "done",
        category: "research",
        dueDate: isoDays(-3),
        completedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000)},
      {
        id: "task_kickoff_seed",
        projectId: clientProject.id,
        userId: aliceId,
        title: "Send Northwind kickoff agenda",
        description:
          "90-minute working session: goals, success metrics, timeline, and risks.",
        notes: "Ask Priya to share the legacy QA report ahead of time.",
        priority: "high",
        status: "todo",
        category: "client",
        dueDate: isoDays(1)},
      {
        id: "task_disco_seed",
        projectId: clientProject.id,
        userId: aliceId,
        title: "Draft discovery questionnaire",
        description:
          "Cover workflows, integrations, data residency, and support expectations.",
        notes: null,
        priority: "medium",
        status: "todo",
        category: "client",
        dueDate: isoDays(4)},
      {
        id: "task_dentist_seed",
        projectId: personalProject.id,
        userId: aliceId,
        title: "Book dentist appointment",
        description:
          "Call Dr. Ortega's office — preferably Tuesday morning before 11.",
        notes: null,
        priority: "low",
        status: "todo",
        category: "errands",
        dueDate: isoDays(7)},
      {
        id: "task_taxes_seed",
        projectId: personalProject.id,
        userId: aliceId,
        title: "File estimated quarterly taxes",
        description:
          "Use the Q2 P&L; set aside the wire amount before submitting Form 1040-ES.",
        notes: "Confirm amount with accountant on Monday.",
        priority: "high",
        status: "todo",
        category: "finance",
        dueDate: isoDays(10)},
      {
        id: "task_okrs_seed",
        projectId: "proj_blair_seed",
        userId: blairId,
        title: "Outline next-quarter objectives",
        description: "Three objectives max, each with measurable key results.",
        notes: null,
        priority: "high",
        status: "in_progress",
        category: "planning",
        dueDate: isoDays(3)}])
    .onConflictDoNothing();
}
