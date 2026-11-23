import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { v2 as cloudinary } from "cloudinary";
import { neon } from "@neondatabase/serverless";
import type { Category, ProductTier } from "../lib/utilities";

const {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  DATABASE_URL,
} = process.env;

if (
  !CLOUDINARY_CLOUD_NAME ||
  !CLOUDINARY_API_KEY ||
  !CLOUDINARY_API_SECRET ||
  !DATABASE_URL
) {
  console.error(
    "Missing CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET or DATABASE_URL in .env.local",
  );
  process.exit(1);
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
});

const sql = neon(DATABASE_URL);

const CLOUDINARY_FOLDER = "genius-ideas/";

interface ParsedProduct {
  name: string;
  tier: ProductTier;
  price_ngn: number;
  category: Exclude<Category, "ALL">;
  tag: string | null;
}

function parseProductMetadata(publicId: string): ParsedProduct {
  const filename = publicId.split("/").pop() || publicId;
  const upper = filename.toUpperCase();

  let category: Exclude<Category, "ALL"> = "T-SHIRTS";
  let tier: ProductTier = "STANDARD";
  let price_ngn = 20000;
  if (upper.includes("__TEE__")) {
    category = "T-SHIRTS";
    tier = "STANDARD";
    price_ngn = 20000;
  } else if (upper.includes("__HOODIE__")) {
    category = "HOODIES";
    tier = "PREMIUM";
    price_ngn = 35000;
  } else if (upper.includes("__SWEATSHIRT__")) {
    category = "HOODIES";
    tier = "PREMIUM";
    price_ngn = 30000;
  } else if (upper.includes("__CAP__")) {
    category = "CAPS";
    tier = "STANDARD";
    price_ngn = 12000;
  } else if (upper.includes("__CASE__")) {
    category = "CASES";
    tier = "STANDARD";
    price_ngn = 10000;
  } else if (upper.includes("__FRAME__")) {
    category = "WALL ART";
    tier = "EDITION";
    price_ngn = 25000;
  }

  const rawSlug = filename
    .replace(/^PHOTO_MOCKUP__[A-Z]+__/i, "")
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();

  const name = rawSlug
    ? `GI ${rawSlug.replace(/\b\w/g, (char) => char.toUpperCase())}`
    : `Genius Ideas ${category} Edition`;

  return { name, tier, price_ngn, category, tag: null };
}

interface CloudinaryPage {
  resources: Array<{ public_id: string }>;
  next_cursor?: string;
}

async function fetchAllCloudinaryImages(folder: string) {
  const allResources: Array<{ public_id: string }> = [];
  let nextCursor: string | undefined = undefined;

  do {
    const response = (await cloudinary.api.resources_by_asset_folder(folder, {
      max_results: 500,
      next_cursor: nextCursor,
    })) as CloudinaryPage;

    allResources.push(...response.resources);
    nextCursor = response.next_cursor;
  } while (nextCursor);

  return allResources;
}
async function seedCatalog() {
  console.log("1. Ensuring 'products' table exists in Neon Postgres...");
  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      public_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      tier TEXT NOT NULL,
      price_ngn INTEGER NOT NULL,
      category TEXT NOT NULL,
      tag TEXT,
      image TEXT NOT NULL,
      in_stock BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `;

  console.log(
    `2. Fetching images from Cloudinary folder '${CLOUDINARY_FOLDER}'...`,
  );
  const resources = await fetchAllCloudinaryImages(CLOUDINARY_FOLDER);

  if (resources.length === 0) {
    console.warn(`No images found under '${CLOUDINARY_FOLDER}'.`);
    return;
  }

  console.log(`3. Found ${resources.length} mockups. Upserting into Neon...`);

  let imported = 0;
  for (const file of resources) {
    const { name, tier, price_ngn, category, tag } = parseProductMetadata(
      file.public_id,
    );

    const image = cloudinary.url(file.public_id, {
      secure: true,
      fetch_format: "auto",
      quality: "auto",
    });

    await sql`
      INSERT INTO products (
        public_id,
        name,
        tier,
        price_ngn,
        category,
        tag,
        image
      )
      VALUES (
        ${file.public_id},
        ${name},
        ${tier},
        ${price_ngn},
        ${category},
        ${tag},
        ${image}
      )
      ON CONFLICT (public_id) DO UPDATE SET
        category = EXCLUDED.category,
        image = EXCLUDED.image;
    `;

    imported++;
    if (imported % 50 === 0) {
      console.log(`   ...processed ${imported}/${resources.length}`);
    }
  }

  console.log(`4. Complete! ${imported} products synced to Neon Postgres.`);
}

seedCatalog().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
