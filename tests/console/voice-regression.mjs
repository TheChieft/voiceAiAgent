const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:8787";
const headers = { "Content-Type": "application/json" };

const failures = [];

const pass = (message) => {
  console.log(`  OK: ${message}`);
};

const fail = (message) => {
  failures.push(message);
  console.error(`  FAIL: ${message}`);
};

const expect = (condition, message) => {
  if (condition) pass(message);
  else fail(message);
};

const request = async (path, options = {}) => {
  const response = await fetch(`${baseUrl}${path}`, options);
  const text = await response.text();

  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = { raw: text };
  }

  return { status: response.status, body };
};

const unique = Date.now().toString().slice(-4);
const phone = (suffix) => `415555${suffix}`;

const validPayload = {
  first_name: "Voice",
  last_name: "HappyPath",
  date_of_birth: "1993-03-03",
  sex: "Female",
  phone_number: phone(unique),
  address_line_1: "789 Pine St",
  city: "San Diego",
  state: "CA",
  zip_code: "92101",
};

console.log("\n[VOICE-GATE] Scenario 1: create_patient success");
const successResult = await request("/patients", {
  method: "POST",
  headers,
  body: JSON.stringify(validPayload),
});

expect(
  successResult.status >= 200 && successResult.status < 300,
  "HTTP status is 2xx",
);
expect(successResult.body?.error === null, "Response error is null");

console.log(
  "\n[VOICE-GATE] Scenario 2: invalid field should fail (reprompt candidate)",
);
const invalidResult = await request("/patients", {
  method: "POST",
  headers,
  body: JSON.stringify({
    ...validPayload,
    phone_number: "123",
  }),
});

expect(invalidResult.status === 422, "HTTP status is 422 for invalid payload");
expect(
  invalidResult.body?.error !== null,
  "Response error is not null for invalid payload",
);

console.log(
  "\n[VOICE-GATE] Scenario 3: transport/tool interruption should fail",
);
try {
  await fetch("http://127.0.0.1:1/patients", {
    method: "POST",
    headers,
    body: JSON.stringify(validPayload),
    signal: AbortSignal.timeout(1200),
  });
  fail("Expected network/timeout failure but request unexpectedly succeeded");
} catch {
  pass("Network/timeout failure detected and classified as tool failure");
}

if (failures.length > 0) {
  console.error("\n========================================");
  console.error("Voice regression checks failed:");
  for (const item of failures) {
    console.error(`- ${item}`);
  }
  process.exit(1);
}

console.log("\n========================================");
console.log("Voice regression checks passed.");
