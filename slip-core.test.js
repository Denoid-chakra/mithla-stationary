"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { borders, renderSlip, positions, createPdf } = require("./slip-core");
const measure = (value, size) => Array.from(value).length * size * .6;

test("all artistic and clean borders produce eight uniquely identified, escaped photo slips", () => {
  const data = { student: '<A & "B">', school: "A very long school name that should fit across two lines without crossing into the photo", photo: "data:image/jpeg;base64,AA==" };
  assert.equal(borders.length, 11);
  for (let border = 0; border < borders.length; border++) {
    for (let index = 0; index < 8; index++) {
      const svg = renderSlip(data, border, measure, `slip-${index}`);
      assert.ok(svg.includes('&lt;A &amp; &quot;B&quot;&gt;'));
      assert.ok(svg.includes(`id="slip-${index}-photo"`));
      assert.ok(svg.includes(`clip-path="url(#slip-${index}-photo)"`));
      assert.ok(svg.includes("Stationary"));
      assert.ok(!svg.includes('<A & "B">'));
      assert.ok(svg.includes('y="338"'));
    }
  }
  assert.throws(() => renderSlip({}, 11, measure), /valid border/);
});

test("clean style has a single thin border and a faint watermark rather than edge ornaments", () => {
  const svg = renderSlip({}, borders.findIndex(border => border.clean), measure);
  assert.ok(svg.includes('width="590" height="410"'));
  assert.ok(svg.includes('opacity=".065"'));
  assert.ok(!svg.includes('stroke-dasharray="2 3"'));
  assert.ok(!svg.includes('translate(48 23)'));
});

test("shop name and phone appear together at the bottom, not beneath the photo", () => {
  for (let border = 0; border < borders.length; border++) {
    const svg = renderSlip({ school: "A long school name that needs two lines in the available space" }, border, measure);
    assert.equal((svg.match(/Mithila Stationary/g) || []).length, 1);
    assert.equal((svg.match(/9810068441/g) || []).length, 1);
    assert.ok(svg.includes('<text x="300" y="370"'));
    assert.ok(!svg.includes('<text x="477" y="253"'));
    assert.ok(!svg.includes('translate(477 315)'));
    assert.ok(svg.includes('y="338"'));
  }
});

test("custom backgrounds stay behind details with a default 30 percent opacity and bounded values", () => {
  const image = "data:image/jpeg;base64,AA==";
  const svg = renderSlip({ background: image, student: "Example" }, 10, measure);
  assert.ok(svg.includes('opacity="0.3"'));
  assert.ok(svg.indexOf(`href="${image}"`) < svg.indexOf("THIS BOOK BELONGS TO"));
  assert.ok(renderSlip({ background: image, opacity: -1 }, 10, measure).includes('opacity="0"'));
  assert.ok(renderSlip({ background: image, opacity: 150 }, 10, measure).includes('opacity="1"'));
});

test("eight print positions fit on A4 with 8 mm margins and 3 mm gutters", () => {
  const slots = positions();
  assert.equal(slots.length, 8);
  for (const slot of slots) {
    assert.ok(slot.x >= 8 && slot.y >= 8);
    assert.ok(slot.x + slot.width <= 202);
    assert.ok(slot.y + slot.height <= 289);
  }
  assert.equal(slots[1].x - slots[0].x - slots[0].width, 3);
  assert.equal(slots[2].y - slots[0].y - slots[0].height, 3);
});

test("smaller counts fill the top slots without resizing or moving any slips", () => {
  const fullSheet = positions();
  for (let count = 1; count <= 8; count++) {
    assert.deepEqual(positions(count), fullSheet.slice(0, count));
  }
  for (const invalid of [0, 9, -1, 1.5, "2", null, NaN]) {
    assert.throws(() => positions(invalid), /between 1 and 8/);
  }
});

test("PDF has one A4 page, byte-accurate xrefs, and an intact JPEG stream", () => {
  const jpeg = Uint8Array.from([255, 216, 0, 128, 10, 255, 217]);
  const bytes = createPdf(jpeg, 2480, 3508);
  const content = Buffer.from(bytes).toString("latin1");
  assert.ok(content.startsWith("%PDF-1.4"));
  assert.ok(content.includes("/Count 1"));
  assert.ok(content.includes("/MediaBox [0 0 595.275591 841.889764]"));
  assert.ok(content.includes("/Width 2480 /Height 3508"));
  const xrefStart = Number(content.match(/startxref\n(\d+)/)[1]);
  assert.equal(content.slice(xrefStart, xrefStart + 4), "xref");
  const entries = content.slice(xrefStart).split("\n").slice(3, 8);
  entries.forEach((entry, index) => {
    const offset = Number(entry.slice(0, 10));
    assert.ok(content.slice(offset).startsWith(`${index + 1} 0 obj\n`));
  });
  const imageStart = content.indexOf("stream\n") + 7;
  assert.deepEqual(bytes.slice(imageStart, imageStart + jpeg.length), jpeg);
});

test("PDF rejects missing JPEG data and invalid pixel dimensions", () => {
  assert.throws(() => createPdf(new Uint8Array(), 100, 100), /encoded/);
  assert.throws(() => createPdf(Uint8Array.from([255, 216, 255, 217]), 0, 100), /dimensions/);
});
