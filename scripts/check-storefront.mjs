import assert from "node:assert/strict";
const base = process.env.TEST_ORIGIN || "http://127.0.0.1:3100";
async function check(path, ...patterns) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  for (const pattern of patterns) assert.ok(html.includes(pattern), path + " missing " + pattern);
  console.log("PASS", path);
}
await check("/", "/collections/new-arrivals", "contact[email]", "form_type");
await check("/collections/new-arrivals", "New Arrivals", "/products/");
await check("/collections/all", "/products/");
await check("/products/ahmed-al-maghribi-kaaf", "Kaaf", "₹199", "Add to Cart");
await check("/pages/contact", "contact[body]", "contact[phone]", "contact[email]");
for (const body of [{action:"read"}, {action:"add", qty:-1}, {action:"discount",codes:[1]}]) {
  const response = await fetch(base + "/api/cart", {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body),
  });
  assert.equal(response.status, 400);
}
console.log("PASS invalid cart requests");
