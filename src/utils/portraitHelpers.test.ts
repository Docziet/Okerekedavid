import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_PORTRAIT_ITEMS,
  normalizePortraitImages,
  PORTRAIT_ASSET_PATHS,
  resolveBuiltInPortraitSrc,
} from "./portraitHelpers";

test("resolveBuiltInPortraitSrc repairs dev /src/assets/ and hashed Vite /assets/ URLs to stable /portraits/ paths", () => {
  assert.equal(
    resolveBuiltInPortraitSrc("/src/assets/dopics.jpg?import", "executive"),
    PORTRAIT_ASSET_PATHS.portraitSuit
  );
  assert.equal(
    resolveBuiltInPortraitSrc("/assets/datame-C8a1x9.jpg", "founder"),
    PORTRAIT_ASSET_PATHS.portraitDatame
  );
  assert.equal(
    resolveBuiltInPortraitSrc("/src/assets/In%20Igbo%20Attire%20.jpg", "custom"),
    PORTRAIT_ASSET_PATHS.portraitIgboStanding
  );
  assert.equal(
    resolveBuiltInPortraitSrc("https://cdn.example.com/david-new.jpg", "custom-1"),
    "https://cdn.example.com/david-new.jpg"
  );
  assert.equal(resolveBuiltInPortraitSrc("javascript:alert(1)", "bad"), null);
});

test("normalizePortraitImages preserves built-in portraits saved with dev/hashed paths alongside custom uploads", () => {
  const staleFirestore = [
    {
      id: "executive",
      label: "Technologist",
      src: "/src/assets/dopics.jpg?import",
      caption: "Okereke David Chidozie · Software, Product & AI",
    },
    {
      id: "founder",
      label: "Founder",
      src: "/assets/datame-old123.jpg",
      caption: "Founder & CEO, Datamesolution Technologies",
    },
    {
      id: "heritage",
      label: "Heritage",
      src: "/src/assets/sitigbo.jpg",
      caption: "Grounded in Nigerian roots & servant leadership",
    },
    {
      id: "custom-upload",
      label: "Conference",
      src: "/uploads/conference-look.jpg",
      caption: "Speaking on product engineering",
    },
  ];

  const result = normalizePortraitImages(staleFirestore);
  assert.equal(result.length, 4);
  assert.deepEqual(
    result.map((p) => p.src),
    [
      "/portraits/dopics.jpg",
      "/portraits/datame.jpg",
      "/portraits/sitigbo.jpg",
      "/uploads/conference-look.jpg",
    ]
  );
});

test("normalizePortraitImages restores default gallery items when a stale remote save reduced portraits to one image", () => {
  const singleSaved = [
    {
      id: "custom-only",
      label: "Updated",
      src: "https://blob.vercel-storage.com/portrait-1.jpg",
      caption: "Updated portrait",
    },
  ];

  const result = normalizePortraitImages(singleSaved);
  assert.equal(result.length, 4);
  assert.equal(result[0].src, "https://blob.vercel-storage.com/portrait-1.jpg");
  assert.deepEqual(
    result.slice(1).map((p) => p.id),
    DEFAULT_PORTRAIT_ITEMS.map((d) => d.id)
  );
});
