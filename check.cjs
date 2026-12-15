const fs = require("node:fs");
const assert = require("node:assert/strict");
global.window = {};
const { join } = require("node:path");
process.chdir(join(__dirname, "dist"));
for (const name of ["early", "worlds", "finale", "clips", "guide", "credits"]) {
  if (name === "guide") Object.assign(global, window);
  require("./dist/" + name + ".js");
}
const { guide, terms, clips, people, faces, credits } = window;
assert.equal(guide.length, 10);
assert.equal(faces.length, 40);
assert.equal(new Set(clips.map((c) => c.id)).size, 10);
const artwork = new Set();
for (const [i, c] of guide.entries()) {
  assert.equal(c.scenes.length, 4);
  assert.equal(c.stages.length, 4);
  assert.equal(c.imgs.length, 4);
  artwork.add(c.cover);
  assert.equal(c.choices.length, 3);
  assert(c.choices[c.correct]);
  assert(c.answer && c.question);
  assert(c.sources.length > 0);
  for (const { url } of c.sources) assert.equal(new URL(url).protocol, "https:");
  assert.match(c.clip.id, /^[\w-]{11}$/);
  for (const [j, { title, body }] of c.scenes.entries()) {
    assert(title && body.split(/\s+/).length >= 135);
    assert.equal(body.split("\n\n").length, 3);
    artwork.add(c.imgs[j]);
    for (const idx of faces[i * 4 + j]) assert(people[idx]);
  }
}
for (const [name, alias, group, img, c, s, txt] of people) {
  assert(name && alias && group && guide[c].scenes[s] && txt);
  artwork.add(img);
}
for (const [term, meaning, c] of terms) assert(term && meaning && guide[c]);
for (const key of artwork) {
  assert.equal(new URL(credits[key]).protocol, "https:");
  assert(fs.statSync("media/" + key + ".webp").size > 2000);
}
for (const src of fs.readFileSync("index.html", "utf8").matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (!src[1].startsWith("https:")) assert(fs.existsSync(src[1]), src[1]);
}
console.log(
  guide.length +
    " chapters, " +
    faces.length +
    " scenes, " +
    people.length +
    " profiles, " +
    terms.length +
    " terms, " +
    artwork.size +
    " credited images. All checks passed.",
);
