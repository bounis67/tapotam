import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, normalizeEmail, verifyPassword } from "../src/features/account/password.ts";

test("Connexion et inscription partagent la même adresse canonique", () => {
  assert.equal(normalizeEmail("  Eleve@Example.invalid "), "eleve@example.invalid");
  assert.equal(normalizeEmail("sans-adresse"), null);
  assert.equal(normalizeEmail("a@example.invalid,b@example.invalid"), null);
  assert.equal(normalizeEmail("a\nCc:b@example.invalid"), null);
});

test("Chaque empreinte possède son sel et seul le bon mot de passe est accepté", async () => {
  const phrase = "une phrase pour le test";
  const first = await hashPassword(phrase);
  const second = await hashPassword(phrase);
  assert.notEqual(first, second);
  assert.equal(await verifyPassword(phrase, first), true);
  assert.equal(await verifyPassword("une autre phrase", first), false);
  assert.equal(await verifyPassword(phrase), false);
});
