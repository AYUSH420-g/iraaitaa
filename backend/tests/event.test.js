import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { Admin } from "../src/models/Admin.model.js";
import { AdminSession } from "../src/models/AdminSession.model.js";
import { Event } from "../src/models/Event.model.js";
import { PastEvent } from "../src/models/PastEvent.model.js";
import { hashPassword } from "../src/utils/password.js";

let server;
let baseUrl;
let cookiePair;
let csrfToken;
let testAdminId;
const createdEventIds = [];
const createdPastEventIds = [];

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
  for (const id of createdPastEventIds) {
    await PastEvent.deleteMany({ _id: id }).catch(() => {});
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

test("GET /api/admin/events/past rejects unauthenticated requests", async () => {
  const res = await fetch(`${baseUrl}/api/admin/events/past`);
  assert.equal(res.status, 401);
});

test("Past events enforce max 2 photos per location, max 5 locations, and public visibility", async () => {
  // 1. Rejects 0 photos or >2 photos per location
  const emptyPhotosRes = await fetch(`${baseUrl}/api/admin/events/past`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      title: "Invalid Past Event",
      location: "Ahmedabad",
      images: [],
    }),
  });
  assert.equal(emptyPhotosRes.status, 400);

  const threePhotosRes = await fetch(`${baseUrl}/api/admin/events/past`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      title: "Too Many Photos Event",
      location: "Ahmedabad",
      images: [
        { imageUrl: "/images/hero-main.jpg" },
        { imageUrl: "/images/editorial-flatlay.jpg" },
        { imageUrl: "/images/cat-necklaces.jpg" },
      ],
    }),
  });
  assert.equal(threePhotosRes.status, 400);

  // 2. Rejects unsafe image URL
  const unsafeUrlRes = await fetch(`${baseUrl}/api/admin/events/past`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      title: "Unsafe URL Event",
      location: "Surat",
      images: [{ imageUrl: "javascript:alert(1)" }],
    }),
  });
  assert.equal(unsafeUrlRes.status, 400);

  // 3. Create up to 5 total locations (accounting for any existing ones)
  const existingCount = await PastEvent.countDocuments();
  const slotsToFill = Math.max(0, 5 - existingCount);

  for (let i = 0; i < slotsToFill; i += 1) {
    const isHidden = i === slotsToFill - 1;
    const res = await fetch(`${baseUrl}/api/admin/events/past`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiePair,
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({
        title: `Past Showcase ${i + 1}`,
        location: `Location ${i + 1}`,
        images:
          i === 0
            ? [
                { imageUrl: "/images/hero-main.jpg", altText: "Photo 1" },
                { imageUrl: "/images/editorial-flatlay.jpg", altText: "Photo 2" },
              ]
            : [{ imageUrl: "/images/hero-main.jpg", altText: "Single Photo" }],
        isActive: !isHidden,
      }),
    });
    assert.equal(res.status, 201);
    const created = (await res.json()).data;
    createdPastEventIds.push(created.id);
  }

  // 4. Attempting to add a 6th location must be rejected
  const sixthRes = await fetch(`${baseUrl}/api/admin/events/past`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      title: "Overflow Location",
      location: "Sixth City",
      images: [{ imageUrl: "/images/hero-main.jpg" }],
    }),
  });
  assert.equal(sixthRes.status, 400);

  if (createdPastEventIds.length >= 2) {
    const firstId = createdPastEventIds[0];
    const hiddenId = createdPastEventIds[createdPastEventIds.length - 1];

    // 5. Updating with >2 photos fails; valid update succeeds
    const badUpdateRes = await fetch(
      `${baseUrl}/api/admin/events/past/${firstId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookiePair,
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({
          images: [
            { imageUrl: "/images/hero-main.jpg" },
            { imageUrl: "/images/editorial-flatlay.jpg" },
            { imageUrl: "/images/cat-necklaces.jpg" },
          ],
        }),
      }
    );
    assert.equal(badUpdateRes.status, 400);

    const goodUpdateRes = await fetch(
      `${baseUrl}/api/admin/events/past/${firstId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookiePair,
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({
          title: "Updated Past Showcase 1",
        }),
      }
    );
    assert.equal(goodUpdateRes.status, 200);
    assert.equal((await goodUpdateRes.json()).data.title, "Updated Past Showcase 1");

    // 6. Public GET /api/events/past returns active items only
    const publicRes = await fetch(`${baseUrl}/api/events/past`);
    assert.equal(publicRes.status, 200);
    const publicItems = (await publicRes.json()).data;
    assert.ok(publicItems.some((item) => item.id === firstId));
    assert.ok(!publicItems.some((item) => item.id === hiddenId));

    // 7. Delete frees slot and removes from public
    const deleteRes = await fetch(
      `${baseUrl}/api/admin/events/past/${firstId}`,
      {
        method: "DELETE",
        headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
      }
    );
    assert.equal(deleteRes.status, 200);

    const publicAfterDeleteRes = await fetch(`${baseUrl}/api/events/past`);
    const publicAfterDelete = (await publicAfterDeleteRes.json()).data;
    assert.ok(!publicAfterDelete.some((item) => item.id === firstId));
  }
});
