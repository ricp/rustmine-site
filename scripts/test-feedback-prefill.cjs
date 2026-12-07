const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const script = fs.readFileSync(path.join(__dirname, "../feedback/prefill.js"), "utf8");

function run(fragment, editedDetails = "") {
  const fields = {
    source: {value: ""},
    build: {value: editedDetails},
    "prefill-note": {hidden: true},
  };
  let cleared = false;
  const window = {
    location: {hash: fragment, pathname: "/feedback/", search: ""},
    history: {replaceState(_a, _b, url) { assert.equal(url, "/feedback/"); cleared = true; }},
  };
  const document = {getElementById: name => fields[name]};
  vm.runInNewContext(script, {URLSearchParams, window, document});
  return {source: fields.source.value, details: fields.build.value, shown: !fields["prefill-note"].hidden, cleared};
}
assert.deepEqual(run(""), {source: "", details: "", shown: false, cleared: false});
assert.deepEqual(run("#source=demo&page=issues&sort=priority%3Adesc%2Csubject%3Aasc"), {
  source: "demo", details: "Issues · Priority descending, then Title ascending", shown: true, cleared: true,
});
assert.equal(run("#source=demo&page=issues&sort=priority:asc,subject:asc").details,
  "Issues · Priority ascending, then Title ascending");
assert.equal(run("#source=local&page=wiki&sort=priority:asc").details, "Wiki");
assert.equal(run("#source=demo&page=issues&sort=private:asc,subject:asc&token=secret&url=http://localhost/secret").details, "Issues");
assert.equal(run("#source=demo&page=issues&sort=priority:desc,private:asc,subject:asc").details, "Issues · Priority descending");
assert.equal(run("#source=local&page=issues&sort=priority:desc,priority:asc").details, "Issues · Priority descending");
assert.equal(run("#source=demo&source=local&page=issues").details, "");
assert.equal(run("#source=demo&page=__proto__").details, "");
assert.equal(run("#source=demo&page=issues", "my edits").details, "my edits");
console.log("Feedback draft, both Priority directions, manual edits and context allowlist passed");
