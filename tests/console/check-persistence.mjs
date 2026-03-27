import { readFile } from "node:fs/promises";

const persistenceFile = new URL("./.persistence.json", import.meta.url);

const usage = () => {
  console.log("Usage: pnpm test:console:persistence");
  console.log(
    "Requires tests/console/.persistence.json from pnpm test:console",
  );
};

let persisted;
try {
  const raw = await readFile(persistenceFile, "utf8");
  persisted = JSON.parse(raw);
} catch {
  console.error("Missing persistence file.");
  usage();
  process.exit(1);
}

const baseUrl =
  process.env.BASE_URL ?? persisted.baseUrl ?? "http://127.0.0.1:8787";
const patientId = persisted.patient_id;

if (!patientId) {
  console.error("Invalid persistence file: patient_id is missing.");
  process.exit(1);
}

const response = await fetch(`${baseUrl}/patients/${patientId}`);
const text = await response.text();
let body = null;

try {
  body = text ? JSON.parse(text) : null;
} catch {
  body = { raw: text };
}

console.log(`GET /patients/${patientId} => ${response.status}`);
console.log(JSON.stringify(body, null, 2));

if (response.status !== 200) {
  console.error(
    "Persistence check failed. Record is not available after restart.",
  );
  process.exit(1);
}

if (
  !body ||
  body.error !== null ||
  !body.data ||
  body.data.patient_id !== patientId
) {
  console.error("Persistence check failed. Unexpected response envelope/data.");
  process.exit(1);
}

console.log("Persistence check passed.");
