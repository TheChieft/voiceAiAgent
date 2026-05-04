import { writeFile } from "node:fs/promises";

const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:8787";
const persistenceFile = new URL("./.persistence.json", import.meta.url);

const failures = [];

const headers = { "Content-Type": "application/json" };

const logStep = (title) => {
  console.log(`\n[STEP] ${title}`);
};

const fail = (message) => {
  failures.push(message);
  console.error(`  FAIL: ${message}`);
};

const pass = (message) => {
  console.log(`  OK: ${message}`);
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

const expectStatus = (actual, expected, label) => {
  if (actual !== expected) {
    fail(`${label}: expected ${expected}, got ${actual}`);
    return false;
  }

  pass(`${label}: status ${actual}`);
  return true;
};

const ensureEnvelope = (body, label) => {
  if (
    !body ||
    typeof body !== "object" ||
    !("data" in body) ||
    !("error" in body)
  ) {
    fail(`${label}: response does not follow { data, error } envelope`);
    return false;
  }

  pass(`${label}: envelope shape is valid`);
  return true;
};

const unique = Date.now().toString().slice(-4);
const phone = (suffix) => `415555${suffix}`;
const createPayload = {
  first_name: "Console",
  last_name: "Tester",
  date_of_birth: "1991-02-10",
  sex: "Male",
  phone_number: phone(unique),
  address_line_1: "456 Oak St",
  city: "San Jose",
  state: "CA",
  zip_code: "95112",
};

const validationCases = [
  {
    name: "future DOB",
    payload: {
      ...createPayload,
      date_of_birth: "2999-01-01",
      phone_number: phone((Number(unique) + 1).toString().padStart(4, "0")),
    },
  },
  {
    name: "invalid phone",
    payload: { ...createPayload, phone_number: "123" },
  },
  {
    name: "invalid state",
    payload: {
      ...createPayload,
      state: "California",
      phone_number: phone((Number(unique) + 2).toString().padStart(4, "0")),
    },
  },
  {
    name: "invalid zip",
    payload: {
      ...createPayload,
      zip_code: "94",
      phone_number: phone((Number(unique) + 3).toString().padStart(4, "0")),
    },
  },
  {
    name: "invalid email",
    payload: {
      ...createPayload,
      email: "not-an-email",
      phone_number: phone((Number(unique) + 4).toString().padStart(4, "0")),
    },
  },
  {
    name: "invalid first name",
    payload: {
      ...createPayload,
      first_name: "1234",
      phone_number: phone((Number(unique) + 5).toString().padStart(4, "0")),
    },
  },
];

logStep("GET /health");
const health = await request("/health");
if (expectStatus(health.status, 200, "GET /health")) {
  ensureEnvelope(health.body, "GET /health");
}

logStep("POST /patients");
const created = await request("/patients", {
  method: "POST",
  headers,
  body: JSON.stringify(createPayload),
});
let patientId = null;
if (
  expectStatus(created.status, 201, "POST /patients") &&
  ensureEnvelope(created.body, "POST /patients")
) {
  patientId = created.body?.data?.patient_id ?? null;
  if (!patientId) {
    fail("POST /patients: missing patient_id in response");
  } else {
    pass(`POST /patients: patient_id ${patientId}`);
  }
}

if (patientId) {
  logStep("GET /patients");
  const listed = await request("/patients");
  if (
    expectStatus(listed.status, 200, "GET /patients") &&
    ensureEnvelope(listed.body, "GET /patients")
  ) {
    const list = Array.isArray(listed.body?.data) ? listed.body.data : [];
    const found = list.some((row) => row.patient_id === patientId);
    if (!found) fail("GET /patients: created patient not found in list");
    else pass("GET /patients: created patient present");
  }

  logStep("GET /patients/:id");
  const byId = await request(`/patients/${patientId}`);
  if (
    expectStatus(byId.status, 200, "GET /patients/:id") &&
    ensureEnvelope(byId.body, "GET /patients/:id")
  ) {
    const foundId = byId.body?.data?.patient_id;
    if (foundId !== patientId)
      fail("GET /patients/:id: returned patient_id mismatch");
    else pass("GET /patients/:id: patient_id matches");
  }

  logStep("PUT /patients/:id");
  const updated = await request(`/patients/${patientId}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ preferred_language: "Spanish" }),
  });
  if (
    expectStatus(updated.status, 200, "PUT /patients/:id") &&
    ensureEnvelope(updated.body, "PUT /patients/:id")
  ) {
    const language = updated.body?.data?.preferred_language;
    if (language !== "Spanish")
      fail("PUT /patients/:id: preferred_language was not updated");
    else pass("PUT /patients/:id: preferred_language updated");
  }
}

logStep("Validation checks (expect 422)");
for (const testCase of validationCases) {
  const result = await request("/patients", {
    method: "POST",
    headers,
    body: JSON.stringify(testCase.payload),
  });

  if (expectStatus(result.status, 422, `Validation ${testCase.name}`)) {
    ensureEnvelope(result.body, `Validation ${testCase.name}`);
  }
}

if (patientId) {
  logStep("DELETE /patients/:id and verify soft delete");
  const deleted = await request(`/patients/${patientId}`, { method: "DELETE" });
  if (
    expectStatus(deleted.status, 200, "DELETE /patients/:id") &&
    ensureEnvelope(deleted.body, "DELETE /patients/:id")
  ) {
    pass("DELETE /patients/:id: soft delete response ok");
  }

  const getDeleted = await request(`/patients/${patientId}`);
  if (expectStatus(getDeleted.status, 404, "GET deleted /patients/:id")) {
    ensureEnvelope(getDeleted.body, "GET deleted /patients/:id");
  }
}

logStep("Create persistence candidate");
const persistencePayload = {
  ...createPayload,
  first_name: "Persist",
  last_name: "Check",
  phone_number: phone((Number(unique) + 6).toString().padStart(4, "0")),
};

const persistenceCreated = await request("/patients", {
  method: "POST",
  headers,
  body: JSON.stringify(persistencePayload),
});

if (
  expectStatus(persistenceCreated.status, 201, "POST persistence patient") &&
  ensureEnvelope(persistenceCreated.body, "POST persistence patient")
) {
  const persistenceId = persistenceCreated.body?.data?.patient_id;
  if (!persistenceId) {
    fail("POST persistence patient: missing patient_id");
  } else {
    await writeFile(
      persistenceFile,
      JSON.stringify(
        {
          baseUrl,
          patient_id: persistenceId,
          created_at: new Date().toISOString(),
        },
        null,
        2,
      ),
      "utf8",
    );
    pass(
      `Persistence candidate saved in tests/console/.persistence.json (${persistenceId})`,
    );
    pass("Now restart the backend and run: pnpm test:console:persistence");
  }

  logStep("APPOINTMENTS: POST/GET/PUT/DELETE flow");
  const uniqueA = Date.now().toString().slice(-4);
  const colPhone = (suffix) =>
    `3${String(suffix).padStart(9, "0")}`.slice(0, 10);
  const createApptPayload = {
    first_name: "Console",
    last_name: "Appointment",
    phone_number: colPhone(uniqueA),
    appointment_type: "general_medicine",
    reason: "Consulta general por malestar",
    preferred_date: new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10),
    preferred_time_window: "morning",
  };

  const apptCreated = await request("/appointments", {
    method: "POST",
    headers,
    body: JSON.stringify(createApptPayload),
  });
  let apptId = null;
  if (
    expectStatus(apptCreated.status, 201, "POST /appointments") &&
    ensureEnvelope(apptCreated.body, "POST /appointments")
  ) {
    apptId = apptCreated.body?.data?.appointment_id ?? null;
    if (!apptId) {
      fail("POST /appointments: missing appointment_id in response");
    } else {
      pass(`POST /appointments: appointment_id ${apptId}`);
    }
  }

  if (apptId) {
    logStep("GET /appointments");
    const listedA = await request("/appointments");
    if (
      expectStatus(listedA.status, 200, "GET /appointments") &&
      ensureEnvelope(listedA.body, "GET /appointments")
    ) {
      const list = Array.isArray(listedA.body?.data) ? listedA.body.data : [];
      const found = list.some((row) => row.appointment_id === apptId);
      if (!found)
        fail("GET /appointments: created appointment not found in list");
      else pass("GET /appointments: created appointment present");
    }

    logStep("GET /appointments/:id");
    const byIdA = await request(`/appointments/${apptId}`);
    if (
      expectStatus(byIdA.status, 200, "GET /appointments/:id") &&
      ensureEnvelope(byIdA.body, "GET /appointments/:id")
    ) {
      const foundId = byIdA.body?.data?.appointment_id;
      if (foundId !== apptId)
        fail("GET /appointments/:id: returned appointment_id mismatch");
      else pass("GET /appointments/:id: appointment_id matches");
    }

    logStep("PUT /appointments/:id");
    const updatedA = await request(`/appointments/${apptId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ notes: "Paciente prefiere llamada por la tarde" }),
    });
    if (
      expectStatus(updatedA.status, 200, "PUT /appointments/:id") &&
      ensureEnvelope(updatedA.body, "PUT /appointments/:id")
    ) {
      const notes = updatedA.body?.data?.notes;
      if (notes !== "Paciente prefiere llamada por la tarde")
        fail("PUT /appointments/:id: notes was not updated");
      else pass("PUT /appointments/:id: notes updated");
    }

    logStep("DELETE /appointments/:id and verify soft delete");
    const deletedA = await request(`/appointments/${apptId}`, {
      method: "DELETE",
    });
    if (
      expectStatus(deletedA.status, 200, "DELETE /appointments/:id") &&
      ensureEnvelope(deletedA.body, "DELETE /appointments/:id")
    ) {
      pass("DELETE /appointments/:id: soft delete response ok");
    }

    const getDeletedA = await request(`/appointments/${apptId}`);
    if (
      expectStatus(getDeletedA.status, 404, "GET deleted /appointments/:id")
    ) {
      ensureEnvelope(getDeletedA.body, "GET deleted /appointments/:id");
    }
  }

  logStep("APPOINTMENTS validation checks (expect 422)");
  const apptValidationCases = [
    {
      name: "invalid colombian phone",
      payload: { ...createApptPayload, phone_number: "123" },
    },
    {
      name: "past preferred date",
      payload: { ...createApptPayload, preferred_date: "2000-01-01" },
    },
    { name: "empty reason", payload: { ...createApptPayload, reason: "" } },
  ];

  for (const testCase of apptValidationCases) {
    const result = await request("/appointments", {
      method: "POST",
      headers,
      body: JSON.stringify(testCase.payload),
    });

    if (expectStatus(result.status, 422, `Validation ${testCase.name}`)) {
      ensureEnvelope(result.body, `Validation ${testCase.name}`);
    }
  }
}

console.log("\n========================================");
if (failures.length > 0) {
  console.error(`FAILURES: ${failures.length}`);
  for (const item of failures) console.error(`- ${item}`);
  process.exit(1);
}

console.log("All console API checks passed.");
