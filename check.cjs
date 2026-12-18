const fs = require("node:fs");
const assert = require("node:assert/strict");
global.window = {};
const { join } = require("node:path");
process.chdir(join(__dirname, "dist"));
for (const name of ["early", "worlds", "finale", "clips", "guide", "credits", "episodes"]) {
  if (name === "guide") Object.assign(global, window);
  require("./dist/" + name + ".js");
}
const { guide, terms, clips, people, faces, credits } = window;
assert.equal(guide.length, 10);
assert.equal(faces.length, 40);
assert.equal(new Set(clips.map((c) => c.id)).size, 10);
let seconds = 0, cuts = 0;
assert.equal(window.episodes.length, guide.length);
const page = fs.readFileSync("index.html","utf8");
assert.equal((page.match(/type="range"/g) || []).length, 1);
assert.match(page, /id="shortPlay" data-panel="short"/);
const styles = fs.readFileSync("style.css", "utf8");
const worker = fs.readFileSync("sw.js", "utf8");
for (const [, path] of styles.matchAll(/url\((media\/[^)]+)\)/g)) {
  assert(fs.existsSync(path), "Missing background or font " + path);
  assert(worker.includes('"./' + path + '"'), "Missing offline asset " + path);
}
const artwork = new Set();
for (const [i, c] of guide.entries()) {
  const id = String(i + 1).padStart(2,"0");
  const name = "media/episode-" + id + ".m4a";
  const episode = window.episodes[i];
  const src = fs.readFileSync("../shorts/scripts/"+id+".txt","utf8").trim().split(/\r?\n/).filter(Boolean);
  assert.deepEqual(episode, require("./shorts/timing/"+id+".json"));
  assert.equal(episode.scenes.length,4);
  assert(episode.duration>90);
  seconds += episode.duration;
  let last = -1;
  for (const [j, part] of episode.scenes.entries()){
    assert.equal(part.at,part.beats[0][0]);
    if(!j) assert.equal(part.at,0);
    assert.equal(src.shift(),"@"+[part.film,part.title,part.reason].join("|"));
    assert.equal(part.title,c.scenes[j].title, "reader/animation title mismatch");
    assert(part.beats.length >= 6 && part.reason.length >= 38);
    for(const [at,key,tag,line] of part.beats){
      assert.equal(src.shift(),[key,tag,line].join("|"));
      assert(at > last && at<episode.duration);
      assert(!/[\u0900-\u097f]|\bmeera\b/i.test(line));
      assert(key&&tag&&line);
      last=at;
      cuts++;
    }
  }
  assert.equal(src.length,0);
  const film = fs.readFileSync(name);
  assert.equal(film.toString("ascii", 4, 8), "ftyp", name);
  assert(film.includes("mp4a"), name + " needs AAC narration");
  assert(film.indexOf("moov") < film.indexOf("mdat"), name + " needs fast start");
  assert.equal(c.scenes.length, 4);
  assert.equal(c.stages.length, 4);
  assert.equal(c.imgs.length, 4);
  artwork.add(c.cover);
  const thumb="media/covers/"+c.cover+".webp";
  assert(fs.statSync(thumb).size < fs.statSync("media/"+c.cover+".webp").size);
  assert(fs.readFileSync("sw.js","utf8").includes("./"+thumb), "Missing cached thumbnail "+thumb);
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
assert.equal(new Set(terms.map(t => t[0])).size, terms.length, "Duplicate glossary term");
assert.equal(new Set(terms.map(t => t[3])).size, terms.length, "Glossary images should be distinct");
for (const [term, caption, group, img, c, s, meaning, alt] of terms) {
  assert(term && caption && group && guide[c]?.scenes[s] && meaning && alt, "Incomplete term " + term);
  artwork.add(img);
}
for (const key of artwork) {
  assert.equal(new URL(credits[key]).protocol, "https:");
  assert(fs.statSync("media/" + key + ".webp").size > 2000);
}
for (const src of fs.readFileSync("index.html", "utf8").matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (!src[1].startsWith("https:")) assert(fs.existsSync(src[1]), src[1]);
}
console.log(cuts+" animated cues across "+seconds.toFixed(2)+" seconds of English narration.");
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
