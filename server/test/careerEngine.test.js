import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canonicalSkills,
  careerRoles,
  getLearningPath,
} from "../src/careerEngine.js";

test("learning paths include every missing role skill with a YouTube resource", () => {
  assert.deepEqual(canonicalSkills(["REST APIs."]), ["REST APIs"]);

  for (const role of careerRoles) {
    const modules = getLearningPath(role.name, []).modules;

    assert.deepEqual(
      modules.map(({ skill }) => skill).sort(),
      [...role.skills].sort(),
      `${role.name} should have a module for every required skill`,
    );

    for (const { skill, resource } of modules) {
      assert.ok(resource, `${role.name} / ${skill} should have a resource`);
      assert.ok(resource.title);
      assert.ok(resource.channel);
      assert.ok(["Beginner", "Intermediate", "Advanced"].includes(resource.difficulty));
      assert.match(resource.duration, /^\d+:\d{2}(?::\d{2})?$/);
      assert.match(resource.url, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/);
    }

    const [recognizedSkill] = role.skills;
    const personalizedModules = getLearningPath(role.name, [recognizedSkill]).modules;
    assert.equal(
      personalizedModules.some(({ skill }) => skill === recognizedSkill),
      false,
      `${role.name} should omit skills already in the student's profile`,
    );
  }
});
