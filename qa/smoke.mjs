import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdir, mkdtemp, open, readFile, readdir, rename, unlink, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { chromium, expect } from "playwright/test";
import { course, lessonDemo } from "../src/features/learn/curriculum.ts";

const parent = resolve(process.env.TAPOTAM_QA_DIR || ".local/qa");
await mkdir(parent, { recursive: true });
const tmp = await mkdtemp(join(parent, "browser-"));
const socket = createServer();
await new Promise((r) => socket.listen(0, "127.0.0.1", r));
const port = socket.address().port;
await new Promise((r) => socket.close(r));
const origin = "http://127.0.0.1:" + port;
const dbFile = join(tmp, "scratch.db");
const mailDir = join(tmp, "mail");
const env = {
  ...process.env,
  DATABASE_URL: "file:" + dbFile.replaceAll("\\", "/"),
  NEXTAUTH_URL: origin,
  NEXTAUTH_SECRET: randomBytes(32).toString("base64url"),
  SMTP_URL: "",
  MAIL_FROM: "",
  TAPOTAM_MAIL_DIR: mailDir,
  NEXT_TELEMETRY_DISABLED: "1",
};
function node(args) {
  const result = spawnSync(process.execPath, args, { env, windowsHide: true, encoding: "utf8" });
  if (result.status !== 0) throw Error(result.stderr || "Commande de préparation en échec.");
}
node(["scripts/setup.mjs"]);
node(["node_modules/prisma/build/index.js", "migrate", "deploy"]);
const log = await open(join(tmp, "server.log"), "w");
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
  { env, windowsHide: true, stdio: ["ignore", log.fd, log.fd] },
);
const db = new DatabaseSync(dbFile);
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
let browser;
async function linkFor(to, part, previous = "") {
  for (let i = 0; i < 80; i++) {
    const files = await readdir(mailDir).catch(() => []);
    for (const file of files.sort().reverse()) {
      const mail = JSON.parse(await readFile(join(mailDir, file), "utf8"));
      const link = mail.body.split(/\s+/).find((s) => s.startsWith(origin + "/") && s.includes("#jeton="));
      if (mail.to === to && mail.subject.includes(part) && link && link !== previous) return link;
    }
    await nap(120);
  }
  throw Error("Courriel de test manquant : " + part);
}
async function auth(page, email, password, signup = false) {
  await expect(
    page.getByRole("heading", { name: signup ? "Créer mon compte." : "Me connecter.", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Adresse e-mail", { exact: true }).fill(email);
  await page.getByLabel("Mot de passe", { exact: true }).fill(password);
  if (signup) await page.getByLabel("Confirmer le mot de passe", { exact: true }).fill(password);
  await page.getByRole("button", { name: signup ? "Créer mon compte" : "Me connecter", exact: true }).click();
}
const rail = (page) => page.getByRole("textbox", { name: "Frappe de la leçon" });
async function position(page) {
  return Number(await page.locator(".rail-window").getAttribute("data-position"));
}
async function openPassage(page) {
  const skip = page.getByRole("button", { name: "Passer le tuto", exact: true });
  await expect(skip.or(rail(page)).first()).toBeVisible();
  if (await skip.isVisible()) await skip.click();
  await expect(rail(page)).toBeEditable();
}
async function finishPassage(page, review = false) {
  await openPassage(page);
  const field = rail(page);
  await expect(field).toBeEditable();
  const target = await page.locator("#passage-model").textContent();
  const offset = await position(page);
  await field.focus();
  await page.keyboard.insertText(target.slice(offset));
  await expect(
    page.getByRole("heading", { name: review ? "Révision terminée." : "Leçon terminée.", exact: true }),
  ).toBeVisible({ timeout: 20000 });
}
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error("Serveur de test arrêté.");
    try {
      ready = (await fetch(origin)).ok;
    } catch {}
    if (ready) break;
    await nap(200);
  }
  assert(ready);
  browser = await chromium.launch({
    headless: true,
    channel: process.env.TAPOTAM_BROWSER_CHANNEL || (process.platform === "win32" ? "chrome" : undefined),
  });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 940 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.tapotamTestTones = 0;
    const oscillator = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      window.tapotamTestTones++;
      return oscillator.call(this);
    };
  });
  page.setDefaultTimeout(18000);
  await page.goto(origin);
  const accountNav = page.getByRole("navigation", { name: "Compte", exact: true });
  await expect(accountNav.getByRole("link", { name: "Inscription", exact: true })).toHaveAttribute(
    "href",
    "/inscription",
  );
  await expect(accountNav.getByRole("link", { name: "Connexion", exact: true })).toHaveAttribute(
    "href",
    "/connexion",
  );
  await expect(page.getByRole("heading", { level: 1 })).toContainText("regarder");
  for (const key of ["J", "J", "F", "F"])
    await page.getByRole("button", { name: "Taper " + key, exact: true }).click();
  await expect(page.locator(".desk-caption")).toContainText("réussie");
  await page.screenshot({ path: join(tmp, "accueil.png"), fullPage: true });
  const email = "eleve-" + randomBytes(4).toString("hex") + "@example.invalid";
  const pass = randomBytes(18).toString("hex"),
    newPass = randomBytes(18).toString("hex"),
    lastPass = randomBytes(18).toString("hex");
  await page.goto(origin + "/apprendre/les-reperes");
  await expect(page).toHaveURL(/\/connexion\?/);
  await page.getByRole("link", { name: "Créer mon compte", exact: true }).click();
  await auth(page, email, pass, true);
  await expect(page).toHaveURL(origin + "/apprendre/les-reperes", { timeout: 30000 });
  const verify = await linkFor(email, "Confirme ton adresse");
  const check = await ctx.newPage();
  await check.goto(origin + "/compte");
  await rename(mailDir, mailDir + "-held");
  try {
    await writeFile(mailDir, "Simulated delivery outage in this isolated test only.");
    await check.getByRole("button", { name: "Renvoyer le lien" }).click();
    await expect(check.locator("main [role=alert]")).toContainText("pas pu être envoyé");
  } finally {
    await unlink(mailDir);
    await rename(mailDir + "-held", mailDir);
  }
  await check.goto(verify);
  await check.getByLabel("Mot de passe de ton compte").fill(pass);
  await check.getByRole("button", { name: "Confirmer mon adresse" }).click();
  await expect(check.getByRole("status")).toContainText("vérifiée");
  await check.reload();
  await check.getByLabel("Mot de passe de ton compte").fill(pass);
  await check.getByRole("button", { name: "Confirmer mon adresse" }).click();
  await expect(check.locator("main [role=alert]")).toContainText("déjà été utilisé");
  const input = rail(page);
  const guide = page.getByRole("textbox", { name: "Essai guidé" });
  await expect(guide).toBeEditable();
  await page.screenshot({ path: join(tmp, "tutoriel.png"), animations: "disabled" });
  await guide.press("g");
  await expect(page.locator(".trial-feedback")).toContainText("G tapé");
  await expect.poll(() => page.evaluate(() => window.tapotamTestTones)).toBeGreaterThan(0);
  await guide.pressSequentially(lessonDemo(course[0]));
  await page.getByRole("button", { name: "Commencer le passage" }).click();
  await expect(input).toBeEditable();
  const target = await page.locator("#passage-model").textContent();
  assert.ok(target.length >= 110);
  assert.equal(await page.locator(".svg-hand").count(), 2);
  assert.equal(await page.locator(".svg-hand [data-digit]").count(), 10);
  await expect(page.locator('[data-digit="right-index"]')).toHaveAttribute("data-primary", "true");
  await page.getByRole("button", { name: "Son activé" }).click();
  const muted = await page.evaluate(() => window.tapotamTestTones);
  await input.press("g");
  assert.equal(await page.evaluate(() => window.tapotamTestTones), muted);
  await page.getByRole("button", { name: "Son coupé" }).click();
  await page.locator(".finger-reference > summary").click();
  await expect(page.getByRole("button", { name: "Reprendre ici" })).toBeVisible();
  await page.keyboard.press("j");
  assert.equal(await position(page), 0);
  await page.getByRole("button", { name: "Reprendre ici" }).click();
  await page.keyboard.press("j");
  await expect(page.locator(".rail-window")).toHaveAttribute("data-position", "1");
  await page.getByRole("button", { name: "Revoir le geste" }).click();
  await page.getByRole("button", { name: "Reprendre le passage" }).click();
  await input.press("j");
  await expect(page.locator(".rail-window")).toHaveAttribute("data-position", "2");
  await page.getByRole("button", { name: "Recommencer le passage" }).click();
  await expect(page.locator(".rail-window")).toHaveAttribute("data-position", "0");
  assert.equal(db.prepare("SELECT count(*) n FROM LessonAttempt WHERE replacedBy IS NOT NULL").get().n, 1);
  await input.pressSequentially("x".repeat(28));
  await expect(page.locator(".wrong-key")).toHaveText("x");
  await input.press("Backspace");
  assert.equal(await position(page), 0);
  await input.pressSequentially(target.slice(0, 3));
  assert.equal(await position(page), 3);
  await expect(page.locator('[data-digit="left-index"]')).toHaveAttribute("data-primary", "true");
  const tape = page.locator(".rail-tape");
  assert.match(await tape.getAttribute("style"), /-3ch/);
  await expect
    .poll(() =>
      page.locator(".rail-window").evaluate((el) => {
        const active = el.querySelector('[data-char="current"]').getBoundingClientRect();
        const caret = el.querySelector(".fixed-caret").getBoundingClientRect();
        return Math.abs(active.left - caret.right);
      }),
    )
    .toBeLessThan(2);
  const band = await page.locator(".rail-window").boundingBox(),
    hands = await page.locator(".gesture-svg").boundingBox();
  assert(band.y + band.height < hands.y);
  await page.screenshot({ path: join(tmp, "lecon-mains.png"), animations: "disabled" });
  await page.getByRole("button", { name: "Masquer les mains" }).click();
  await expect(page.locator(".svg-hand")).toHaveCount(0);
  await page.getByRole("button", { name: "Afficher les mains" }).click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect
    .poll(
      () =>
        db
          .prepare("SELECT typedCount FROM LessonAttempt WHERE lessonId='les-reperes' AND replacedBy IS NULL")
          .get()?.typedCount,
    )
    .toBe(3);
  await page.reload();
  await expect(input).toBeEditable();
  assert.equal(await position(page), 3);
  const simulateOffline = async (route) => {
    if (route.request().headers()["next-action"]) await route.abort("connectionreset");
    else await route.continue();
  };
  await page.route("**/apprendre/les-reperes", simulateOffline);
  await input.focus();
  await page.keyboard.insertText(target.slice(3));
  await expect(page.locator(".save-error")).toContainText("Enregistrement interrompu");
  await page.unroute("**/apprendre/les-reperes", simulateOffline);
  await page.getByRole("button", { name: "Réessayer", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Leçon terminée.", exact: true })).toBeVisible();
  const first = db
    .prepare(
      "SELECT learnedAt,lastAccuracy,reviewCount,nextReviewAt FROM LessonProgress WHERE lessonId='les-reperes'",
    )
    .get();
  assert(first.learnedAt && first.nextReviewAt);
  assert(first.lastAccuracy < 90);
  assert.equal(first.reviewCount, 0);
  await page.getByRole("link", { name: /Leçon suivante.*Ajouter D et K/ }).click();
  await openPassage(page);
  await expect(input).toBeEditable();
  assert.match(await page.locator("#passage-model").textContent(), /jd dj/);
  await page.goto(origin + "/apprendre/bilan");
  await expect(page).toHaveURL(origin + "/apprendre");
  await page.goto(origin + "/reviser/les-reperes");
  await expect(input).toBeEditable();
  const reviewText = await page.locator("#passage-model").textContent();
  await input.pressSequentially(reviewText.slice(0, 5));
  await expect
    .poll(
      () =>
        db
          .prepare("SELECT typedCount FROM LessonAttempt WHERE kind='practice' AND lessonId='les-reperes'")
          .get()?.typedCount,
    )
    .toBe(5);
  db.prepare("UPDATE LessonProgress SET nextReviewAt=? WHERE lessonId='les-reperes'").run(
    "2020-01-01T00:00:00.000+00:00",
  );
  await page.goto(origin + "/apprendre");
  await expect(page.locator("#path-title")).toHaveText("Ajouter D et K");
  await page.screenshot({ path: join(tmp, "parcours.png"), animations: "disabled" });
  await page
    .getByRole("navigation", { name: "Choisir une phase" })
    .getByRole("link", { name: /Révisions/ })
    .click();
  await page.getByRole("link", { name: "Commencer la révision" }).click();
  await expect(input).toBeEditable();
  assert.equal(await position(page), 5);
  await finishPassage(page, true);
  assert.equal(
    db.prepare("SELECT reviewCount FROM LessonProgress WHERE lessonId='les-reperes'").get().reviewCount,
    1,
  );
  for (const lesson of course.slice(1)) {
    await page.goto(origin + "/apprendre/" + lesson.id);
    await openPassage(page);
    if (lesson.id === "adresses") {
      await expect(rail(page)).toBeEditable();
      await expect(page.locator('[data-key="altgr"]')).toHaveAttribute("data-lit", "modifier");
      await expect(page.locator('[data-digit="right-thumb"]')).toHaveAttribute("data-pressed", "true");
      await page.screenshot({ path: join(tmp, "accord-altgr.png"), animations: "disabled" });
    }
    if (lesson.id === "accents-composes") {
      await expect(rail(page)).toBeEditable();
      await expect(page.locator('[data-key="^"]')).toHaveAttribute("data-lit", "primary");
      await rail(page).dispatchEvent("keydown", { key: "Dead" });
      await expect(page.locator('[data-key="a"]')).toHaveAttribute("data-lit", "primary");
      await rail(page).focus();
      await page.keyboard.insertText("â");
      assert.equal(await position(page), 1);
    }
    if (lesson.id === "au-centre") {
      await expect(rail(page)).toBeEditable();
      await rail(page).press("f");
      await expect(page.locator('[data-key="g"]')).toHaveAttribute("data-lit", "primary");
      const separation = await page.locator(".gesture-svg").evaluate((svg) => {
        const key = svg.querySelector('[data-key="g"] .key-top'),
          tip = svg.querySelector('[data-digit="left-index"] .nail').parentElement;
        const bounds = key.getBBox();
        const center = new DOMPoint(
          bounds.x + bounds.width / 2,
          bounds.y + bounds.height / 2,
        ).matrixTransform(key.getScreenCTM());
        const contact = new DOMPoint(0, 0).matrixTransform(tip.getScreenCTM());
        return Math.hypot(center.x - contact.x, center.y - contact.y);
      });
      assert(separation < 1, "Le bout de l’index doit atteindre G.");
    }
    await finishPassage(page);
  }
  assert.equal(
    db.prepare("SELECT count(*) n FROM LessonProgress WHERE learnedAt IS NOT NULL").get().n,
    course.length,
  );
  console.log(
    "Frappe continue, deux mains, reprise, passage direct et révisions séparées vérifiés · " +
      course.length +
      " leçons.",
  );
  const outside = await browser.newContext();
  const guest = await outside.newPage();
  await guest.goto(origin + "/mot-de-passe/oublie");
  await guest.getByLabel("Adresse e-mail", { exact: true }).fill(email);
  await guest.getByRole("button", { name: "Demander un lien" }).click();
  await expect(guest.getByRole("status")).toContainText("Si un compte");
  const expired = await linkFor(email, "Choisis un nouveau");
  db.prepare("UPDATE AccountToken SET expiresAt=? WHERE purpose='reset'").run(
    "2020-01-01T00:00:00.000+00:00",
  );
  await guest.goto(expired);
  await guest.getByLabel("Nouveau mot de passe", { exact: true }).fill(newPass);
  await guest.getByLabel("Confirmer le mot de passe", { exact: true }).fill(newPass);
  await guest.getByRole("button", { name: "Réinitialiser mon mot de passe" }).click();
  await expect(guest.locator("main [role=alert]")).toContainText("expiré");
  await guest.goto(origin + "/mot-de-passe/oublie");
  await guest.getByLabel("Adresse e-mail", { exact: true }).fill(email);
  await guest.getByRole("button", { name: "Demander un lien" }).click();
  const reset = await linkFor(email, "Choisis un nouveau", expired);
  await guest.goto(reset);
  await guest.getByLabel("Nouveau mot de passe", { exact: true }).fill(newPass);
  await guest.getByLabel("Confirmer le mot de passe", { exact: true }).fill(newPass);
  await guest.getByRole("button", { name: "Réinitialiser mon mot de passe" }).click();
  await expect(guest.getByRole("status")).toContainText("réinitialisé");
  assert(!(await (await page.request.get(origin + "/api/auth/session")).json()).user?.id);
  await guest.goto(origin + "/connexion");
  await auth(guest, email, pass);
  await expect(guest.locator("main [role=alert]")).toContainText("Connexion impossible");
  await auth(guest, email, newPass);
  await expect(guest).toHaveURL(origin + "/apprendre");
  await guest.goto(origin + "/compte");
  const nextEmail = "nouveau-" + email;
  const change = guest
    .locator("details")
    .filter({ has: guest.getByText("Changer mon adresse e-mail", { exact: true }) });
  await change.locator("summary").click();
  await change.getByLabel("Mot de passe actuel").fill(newPass);
  await change.getByLabel("Nouvelle adresse e-mail").fill(nextEmail);
  await change.getByRole("button", { name: "Envoyer la confirmation" }).click();
  await expect(change.getByRole("status")).toContainText("nouvelle adresse");
  await guest.goto(await linkFor(nextEmail, "nouvelle adresse"));
  await guest.getByLabel("Mot de passe de ton compte").fill(newPass);
  await guest.getByRole("button", { name: "Confirmer mon adresse" }).click();
  await expect(guest.getByRole("status")).toContainText("confirmée");
  await guest.goto(origin + "/connexion");
  await auth(guest, nextEmail, newPass);
  await expect(guest).toHaveURL(origin + "/apprendre");
  await guest.goto(origin + "/compte");
  const pwd = guest
    .locator("details")
    .filter({ has: guest.getByText("Changer mon mot de passe", { exact: true }) });
  await pwd.locator("summary").click();
  await pwd.getByLabel("Mot de passe actuel").fill(newPass);
  await pwd.getByLabel("Nouveau mot de passe", { exact: true }).fill(lastPass);
  await pwd.getByLabel("Confirmer le nouveau mot de passe").fill(lastPass);
  await pwd.getByRole("button", { name: "Enregistrer le mot de passe" }).click();
  await expect(pwd.getByRole("status")).toContainText("modifié");
  await guest.goto(origin + "/connexion");
  await auth(guest, nextEmail, lastPass);
  await expect(guest).toHaveURL(origin + "/apprendre");
  const other = await browser.newContext();
  const student = await other.newPage();
  await student.goto(origin + "/inscription");
  await auth(student, "second-" + email, pass, true);
  await expect(student).toHaveURL(origin + "/apprendre");
  await expect(student.locator("#path-title")).toHaveText(course[0].title);
  const serverRendered = await browser.newContext({
    javaScriptEnabled: false,
    storageState: await other.storageState(),
  });
  const initialHeader = await serverRendered.newPage();
  await initialHeader.goto(origin + "/apprendre");
  await expect(
    initialHeader
      .getByRole("navigation", { name: "Compte", exact: true })
      .getByRole("link", { name: "Mon compte" }),
  ).toBeVisible();
  await serverRendered.close();
  const alias = await other.newPage();
  await alias.goto(origin.replace("127.0.0.1", "localhost") + "/apprendre");
  await expect(alias).toHaveURL(origin + "/apprendre");
  await expect(alias.getByRole("link", { name: "Mon compte", exact: true })).toBeVisible();
  await alias.close();
  const bookUrl = origin + "/libre/le-tour-du-monde";
  await student.goto(bookUrl);
  const bookField = student.getByRole("textbox", { name: "Frappe du livre" });
  const book = student.locator(".book-reader");
  await expect(bookField).toBeEditable();
  const opening = await student.locator("#book-model").textContent();
  assert(
    opening.endsWith("attirer l'attention."),
    "Le premier épisode se termine à la fin de la phrase de Jules Verne.",
  );
  await bookField.press("x");
  await expect(student.locator("#book-feedback")).toContainText("Tu as tapé x");
  await expect(student.locator(".book-bookmark")).not.toContainText("Enregistrement…");
  await bookField.pressSequentially(opening.slice(0, 11));
  await expect(book).toHaveAttribute("data-position", "11");
  await student.getByRole("button", { name: "Cinq minutes", exact: true }).click();
  await expect(student.getByRole("button", { name: "Cinq minutes", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(bookField).toBeEditable();
  assert((await student.locator("#book-model").textContent()).startsWith(opening.slice(11, 24)));
  await expect.poll(() => db.prepare("SELECT position FROM BookBookmark").get()?.position).toBe(11);
  const secondDevice = await browser.newContext();
  const reader = await secondDevice.newPage();
  await reader.goto(origin + "/connexion");
  await auth(reader, "second-" + email, pass);
  await expect(reader).toHaveURL(origin + "/apprendre");
  await reader.goto(bookUrl);
  await expect(reader.locator(".book-reader")).toHaveAttribute("data-position", "11");
  await reader.goto(bookUrl + "?chapitre=37");
  await expect(reader.getByRole("heading", { level: 1 })).toHaveText("Chapitre 37");
  await reader
    .getByRole("textbox", { name: "Frappe du livre" })
    .pressSequentially((await reader.locator("#book-model").textContent()).slice(0, 3));
  await reader.getByRole("link", { name: "Retrouver mon marque-page" }).click();
  await expect(reader.locator(".book-reader")).toHaveAttribute("data-position", "11");
  await secondDevice.close();
  const anonymousReader = await browser.newContext();
  const traveler = await anonymousReader.newPage();
  await traveler.goto(bookUrl.replace("127.0.0.1", "localhost"));
  await traveler.getByRole("textbox", { name: "Frappe du livre" }).pressSequentially(opening.slice(0, 19));
  await traveler.getByRole("link", { name: "Garder ma place sur mon compte" }).click();
  await auth(traveler, "second-" + email, pass);
  await expect(traveler).toHaveURL(bookUrl + "?marque=19");
  await traveler.getByRole("button", { name: "Reprendre mon marque-page invité" }).click();
  await expect(traveler.locator(".book-reader")).toHaveAttribute("data-position", "19");
  await expect.poll(() => db.prepare("SELECT position FROM BookBookmark").get()?.position).toBe(19);
  await anonymousReader.close();
  console.log("Compte retrouvé sur les deux adresses locales et marque-page repris sur un autre appareil.");
  await guest.goto(origin + "/compte");
  const del = guest
    .locator("details")
    .filter({ has: guest.getByText("Supprimer mon compte", { exact: true }) });
  await del.locator("summary").click();
  await del.getByLabel("Mot de passe actuel").fill(lastPass);
  await del.getByLabel("Adresse actuelle à recopier").fill(nextEmail);
  await del.getByRole("button", { name: "Supprimer définitivement mon compte" }).click();
  await expect(del.getByRole("status")).toContainText("supprimés");
  assert.equal(db.prepare("SELECT count(*) n FROM LessonProgress").get().n, 0);
  console.log("Vérification, récupération, révocation, changement d’adresse et suppression validés.");
  await page.goto(origin + "/libre?onglet=textes");
  await expect(page.getByRole("heading", { name: "Bibliothèque" })).toBeVisible();
  await page.getByText("Ajouter mon texte", { exact: true }).click();
  await page.getByLabel("Titre", { exact: true }).fill("Mon passage");
  await page.getByLabel("Mon texte", { exact: true }).fill("J’aime écrire. Et je reviens.");
  await page.getByRole("button", { name: "Ajouter à la bibliothèque" }).click();
  await expect(page.locator(".reading-desk h2")).toHaveText("Mon passage");
  const tf = page.getByLabel("Ta frappe", { exact: true });
  const idleTab = await ctx.newPage();
  await idleTab.goto(origin + "/libre?onglet=textes");
  await expect(idleTab.locator(".reading-desk h2")).toHaveText("Mon passage");
  await tf.pressSequentially("J'ai");
  await idleTab.goto(origin + "/aide");
  await page.reload();
  await expect(tf).toHaveValue("J'ai");
  await page.getByRole("button", { name: "Reprendre", exact: true }).click();
  await tf.fill(await page.locator("#free-target .sr-only").innerText());
  await page.getByRole("button", { name: "Terminer le texte" }).click();
  await expect(page.getByRole("heading", { name: "Texte terminé." })).toBeVisible();
  const longTitle = "Bibliothèque".repeat(6);
  await idleTab.goto(origin + "/libre?onglet=textes");
  await idleTab.getByText("Ajouter mon texte", { exact: true }).click();
  await idleTab.getByLabel("Titre", { exact: true }).fill(longTitle);
  await idleTab.getByLabel("Mon texte", { exact: true }).fill("Texte écrit dans le deuxième onglet.");
  await idleTab.getByRole("button", { name: "Ajouter à la bibliothèque" }).click();
  await expect(page.locator(".shelf-items")).toContainText(longTitle);
  await expect(page.locator(".shelf-items")).toContainText("Mon passage");
  await idleTab.setViewportSize({ width: 390, height: 844 });
  assert(await idleTab.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.goto(origin + "/jouer");
  await page.getByRole("button", { name: "Lancer le défi" }).click();
  for (let i = 0; i < 5; i++) {
    await page
      .getByLabel("Ta frappe", { exact: true })
      .fill(await page.locator("#game-target .sr-only").innerText());
    await page.getByRole("button", { name: "Valider le mot" }).click();
  }
  await expect(page.getByRole("heading", { name: "5 / 5 mots du premier coup" })).toBeVisible();
  await page.getByRole("button", { name: "Changer de défi" }).click();
  await page.getByRole("button", { name: /Sprint de frappe/ }).click();
  await page.clock.install();
  await page.getByRole("button", { name: "Lancer le défi" }).click();
  await page.clock.fastForward(35000);
  await page
    .getByLabel("Ta frappe", { exact: true })
    .fill(await page.locator("#game-target .sr-only").innerText());
  await page.getByRole("button", { name: "Valider le mot" }).click();
  await page.getByLabel("Ta frappe", { exact: true }).pressSequentially("?");
  await page.getByLabel("Ta frappe", { exact: true }).press("Backspace");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.clock.fastForward(35000);
  await page.getByRole("button", { name: "Reprendre", exact: true }).click();
  await page.clock.fastForward(31000);
  await expect(page.locator(".game-result h2")).toContainText("1 mot");
  assert(!/^100 %$/.test(await page.locator(".game-result .metric-strip b").first().innerText()));
  console.log("Bibliothèque, texte personnel, reprise, défi et sprint avec pause validés.");
  for (const width of [320, 390, 768, 1440]) {
    await student.setViewportSize({ width, height: 840 });
    for (const route of [
      "/",
      "/apprendre",
      "/reviser",
      "/apprendre/les-reperes",
      "/libre",
      "/libre/le-tour-du-monde",
      "/jouer",
      "/compte",
      "/da",
      "/aide",
    ]) {
      await student.goto(origin + route);
      assert(
        await student.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        width + " " + route,
      );
    }
    if (width === 390) {
      await student.goto(origin + "/apprendre/les-reperes");
      await openPassage(student);
      await expect(rail(student)).toBeEditable();
      await expect(student.locator(".svg-hand")).toHaveCount(2);
      assert(await student.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await student.screenshot({ path: join(tmp, "lecon-mobile.png"), fullPage: true });
      await student.goto(origin);
      await student.screenshot({ path: join(tmp, "mobile.png"), fullPage: true });
    }
  }
  console.log("Dix pages vérifiées à quatre largeurs.");
} finally {
  if (browser) await browser.close();
  db.close();
  server.kill();
  await log.close();
}
