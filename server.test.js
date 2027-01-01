import test from "node:test";
import assert from "node:assert/strict";
import { appFor } from "./server.js";
test("Only public fields and approved repositories are exposed", async (t) => {
  let error = false;
  const server = appFor(async () => {
    if (error) throw Error("internal detail");
    return [{ repo: "hamza-portfolio", internal: 123 }, { repo: "hidden" }];
  }).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));
  const url = "http://127.0.0.1:" + server.address().port + "/api/projects";
  const r = await fetch(url);
  assert.deepEqual(await r.json(), [{ repo: "hamza-portfolio" }]);
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.equal((await fetch(url, { method: "POST" })).status, 404);
  error = true;
  const failed = await fetch(url);
  assert.equal(failed.status, 503);
  assert.doesNotMatch(await failed.text(), /internal detail/);
});
