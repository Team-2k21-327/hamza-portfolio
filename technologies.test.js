import test from "node:test";
import assert from "node:assert/strict";
import { technologies } from "./technologies.js";

test("technology cards contain all nine requested technologies with distinct symbols", () => {
  assert.deepEqual(technologies.map(t => t.name), ["HTML", "CSS", "JavaScript", "Tailwind CSS", "React", "Node.js", "Express.js", "MongoDB", "Python"]);
  assert.equal(new Set(technologies.map(t => t.id)).size, 9);
  assert.ok(technologies.every(t => typeof t.path === "string" && t.path.startsWith("M")));
});
