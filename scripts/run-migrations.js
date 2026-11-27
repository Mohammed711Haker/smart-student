#!/usr/bin/env node
/**
 * Smart Student — Database Setup Script
 *
 * يُشغّل كل ملفات migration ثم بيانات التجربة على Supabase مباشرة.
 *
 * الاستخدام:
 *   node scripts/run-migrations.js
 *
 * المتطلبات:
 *   - .env.local يحتوي على NEXT_PUBLIC_SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY
 *   - npm install (node_modules موجود)
 */

const fs = require("fs");
const path = require("path");
const https = require("https");

// Read .env.local manually (no external dotenv dependency needed)
function loadEnv() {
  const envPath = path.join(__dirname, "../.env.local");
  if (!fs.existsSync(envPath)) {
    console.error("❌ .env.local not found! Copy .env.example to .env.local and fill in your keys.");
    process.exit(1);
  }
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [key, ...rest] = trimmed.split("=");
    if (key && rest.length) {
      process.env[key.trim()] = rest.join("=").trim();
    }
  }
}

loadEnv();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

if (!SUPABASE_URL.includes("supabase.co")) {
  console.error("❌ NEXT_PUBLIC_SUPABASE_URL doesn't look like a valid Supabase URL");
  process.exit(1);
}

// Extract project ref from URL: https://xxx.supabase.co
const projectRef = SUPABASE_URL.replace("https://", "").replace(".supabase.co", "");

async function runSQL(sql, label) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ query: sql });
    const url = new URL(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`);
    
    // Use the REST API management endpoint
    const options = {
      hostname: `${projectRef}.supabase.co`,
      port: 443,
      path: `/rest/v1/`,
      method: "POST",
    };

    // Actually use the Postgres API directly via service role
    const apiUrl = new URL(`https://api.supabase.com/v1/projects/${projectRef}/database/query`);
    
    const req = https.request({
      hostname: "api.supabase.com",
      port: 443,
      path: `/v1/projects/${projectRef}/database/query`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${SERVICE_ROLE_KEY}`,
        "Content-Length": Buffer.byteLength(body),
      },
    }, (res) => {
      let data = "";
      res.on("data", (chunk) => data += chunk);
      res.on("end", () => {
        if (res.statusCode >= 400) {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`));
        } else {
          resolve(data);
        }
      });
    });
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  console.log(`\n🚀 Smart Student — Database Setup`);
  console.log(`📡 Supabase Project: ${projectRef}\n`);

  const migrationsDir = path.join(__dirname, "../supabase/migrations");
  const seedFile = path.join(__dirname, "../supabase/seed/seed.sql");

  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith(".sql") && !f.includes("verification"))
    .sort();

  console.log(`📦 Found ${files.length} migration files + 1 seed file\n`);
  console.log("━".repeat(50));
  console.log("\n📋 MANUAL SETUP REQUIRED:\n");
  console.log("The Supabase Management API requires a special token for running SQL.");
  console.log("Please run these SQL files manually in Supabase SQL Editor:\n");
  console.log(`URL: ${SUPABASE_URL.replace(".supabase.co", "")}.supabase.com/project/${projectRef}/sql/new\n`);
  
  for (const file of files) {
    const num = file.split("_")[0];
    const name = file.replace(num + "_", "").replace(".sql", "").replace(/_/g, " ");
    console.log(`  ${num}. ${name}`);
  }
  console.log(`  └─ seed/seed.sql (بيانات التجربة)\n`);
  
  console.log("━".repeat(50));
  console.log("\n⚡ Quick way: Copy & paste the combined SQL below into SQL Editor:\n");

  // Generate a combined SQL file for easy copy-paste
  let combined = "-- Smart Student: Combined Migrations + Seed\n";
  combined += "-- Copy this entire content into Supabase SQL Editor and Run\n\n";
  
  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    const content = fs.readFileSync(filePath, "utf-8");
    combined += `\n-- ============================================\n`;
    combined += `-- ${file}\n`;
    combined += `-- ============================================\n`;
    combined += content + "\n";
  }

  if (fs.existsSync(seedFile)) {
    combined += `\n-- ============================================\n`;
    combined += `-- seed/seed.sql\n`;
    combined += `-- ============================================\n`;
    combined += fs.readFileSync(seedFile, "utf-8") + "\n";
  }

  // Save combined SQL
  const outputPath = path.join(__dirname, "../supabase/combined_setup.sql");
  fs.writeFileSync(outputPath, combined);
  
  console.log(`✅ Combined SQL saved to: supabase/combined_setup.sql`);
  console.log(`\n📌 Steps to run:`);
  console.log(`   1. Open: ${SUPABASE_URL.replace("https://", "https://supabase.com/dashboard/project/")}/sql/new`);
  console.log(`   2. Copy content of: supabase/combined_setup.sql`);
  console.log(`   3. Paste in SQL Editor and click Run`);
  console.log(`   4. Run: npm run dev\n`);
}

main().catch(err => {
  console.error("❌ Error:", err.message);
  process.exit(1);
});
