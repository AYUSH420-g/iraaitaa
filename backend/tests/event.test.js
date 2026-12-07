import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { Admin } from "../src/models/Admin.model.js";
import { AdminSession } from "../src/models/AdminSession.model.js";
import { Event } from "../src/models/Event.model.js";
import { hashPassword } from "../src/utils/password.js";

let server;
let baseUrl;
let cookiePair;
let csrfToken;
let testAdminId;
const createdEventIds = [];

function getOffsetDateString(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

test.before(async () => {
  await connectDatabase();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const testEmail = `test-event-admin-${Date.now()}@iraaitaa.local`;
  const testPassword = "TestEventPassword!123";
  const passwordHash = await hashPassword(testPassword);
  const testAdmin = await Admin.create({
    email: testEmail,
    passwordHash,
    isActive: true,
    twoFactorEnabled: false,
  });
  testAdminId = testAdmin._id;

  const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  assert.equal(loginRes.status, 200, "Test event admin login must succeed");
  cookiePair = loginRes.headers.get("set-cookie").split(";")[0];
  const body = await loginRes.json();
  csrfToken = body.data.csrfToken;
});

test.after(async () => {
  if (cookiePair && csrfToken) {
    await fetch(`${baseUrl}/api/admin/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    }).catch(() => {});
  }

  for (const id of createdEventIds) {
    await Event.deleteMany({ _id: id }).catch(() => {});
  }
  if (testAdminId) {
    await AdminSession.deleteMany({ adminId: testAdminId }).catch(() => {});
    await Admin.deleteMany({ _id: testAdminId }).catch(() => {});
  }

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
});

test("GET /api/admin/events rejects unauthenticated requests", async () => {
  const res = await fetch(`${baseUrl}/api/admin/events`);
  assert.equal(res.status, 401);
});

test("Event CRUD lifecycle and public upcoming events filtering", async () => {
  const futureDate = getOffsetDateString(7);
  const pastDate = getOffsetDateString(-7);

  // 1. Invalid event payload rejected
  const badRes = await fetch(`${baseUrl}/api/admin/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: "Incomplete Event",
      location: "Ahmedabad",
      eventDate: "not-a-date",
      eventTime: "",
    }),
  });
  assert.equal(badRes.status, 400);

  // 2. Create upcoming active event
  const createUpcomingRes = await fetch(`${baseUrl}/api/admin/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: "Bridal Jewellery Trunk Show",
      location: "Taj Skyline, Ahmedabad",
      eventDate: futureDate,
      eventTime: "11:00 AM - 7:00 PM",
      description: "Private bridal showcase.",
      isActive: true,
    }),
  });
  assert.equal(createUpcomingRes.status, 201);
  const upcomingEvent = (await createUpcomingRes.json()).data;
  createdEventIds.push(upcomingEvent.id);
  assert.equal(upcomingEvent.name, "Bridal Jewellery Trunk Show");
  assert.equal(upcomingEvent.location, "Taj Skyline, Ahmedabad");
  assert.equal(upcomingEvent.eventDate, futureDate);
  assert.equal(upcomingEvent.eventTime, "11:00 AM - 7:00 PM");

  // 3. Create past event (should not appear in public upcoming events)
  const createPastRes = await fetch(`${baseUrl}/api/admin/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: "Past Pop-Up Showcase",
      location: "Navrangpura Atelier",
      eventDate: pastDate,
      eventTime: "10:00 AM - 5:00 PM",
      isActive: true,
    }),
  });
  assert.equal(createPastRes.status, 201);
  const pastEvent = (await createPastRes.json()).data;
  createdEventIds.push(pastEvent.id);

  // 4. Create inactive future event (should not appear in public upcoming events)
  const createHiddenRes = await fetch(`${baseUrl}/api/admin/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: "Hidden Future Event",
      location: "Mumbai",
      eventDate: futureDate,
      eventTime: "4:00 PM",
      isActive: false,
    }),
  });
  assert.equal(createHiddenRes.status, 201);
  const hiddenEvent = (await createHiddenRes.json()).data;
  createdEventIds.push(hiddenEvent.id);

  // 5. Public GET /api/events returns active upcoming event only
  const publicRes = await fetch(`${baseUrl}/api/events`);
  assert.equal(publicRes.status, 200);
  const publicItems = (await publicRes.json()).data;
  assert.ok(publicItems.some((e) => e.id === upcomingEvent.id));
  assert.ok(!publicItems.some((e) => e.id === pastEvent.id));
  assert.ok(!publicItems.some((e) => e.id === hiddenEvent.id));

  // 6. Update location and time
  const updateRes = await fetch(
    `${baseUrl}/api/admin/events/${upcomingEvent.id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiePair,
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({
        location: "Courtyard Marriott, Sindhu Bhavan Road",
        eventTime: "12:00 PM - 8:00 PM",
      }),
    }
  );
  assert.equal(updateRes.status, 200);
  const updatedEvent = (await updateRes.json()).data;
  assert.equal(
    updatedEvent.location,
    "Courtyard Marriott, Sindhu Bhavan Road"
  );
  assert.equal(updatedEvent.eventTime, "12:00 PM - 8:00 PM");

  // 7. Public endpoint reflects updated details
  const publicAfterUpdateRes = await fetch(`${baseUrl}/api/events`);
  assert.equal(publicAfterUpdateRes.status, 200);
  const publicAfterUpdate = (await publicAfterUpdateRes.json()).data;
  const matched = publicAfterUpdate.find((e) => e.id === upcomingEvent.id);
  assert.ok(matched);
  assert.equal(matched.location, "Courtyard Marriott, Sindhu Bhavan Road");
  assert.equal(matched.eventTime, "12:00 PM - 8:00 PM");

  // 8. Delete event removes it from public endpoint
  const deleteRes = await fetch(
    `${baseUrl}/api/admin/events/${upcomingEvent.id}`,
    {
      method: "DELETE",
      headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    }
  );
  assert.equal(deleteRes.status, 200);

  const publicAfterDeleteRes = await fetch(`${baseUrl}/api/events`);
  assert.equal(publicAfterDeleteRes.status, 200);
  const publicAfterDelete = (await publicAfterDeleteRes.json()).data;
  assert.ok(!publicAfterDelete.some((e) => e.id === upcomingEvent.id));
});
