import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { afterAll, test } from "vitest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";

const createdEmails = new Set<string>();

afterAll(async () => {
  await prisma.user.deleteMany({
    where: { email: { in: [...createdEmails] } },
  });
  await prisma.$disconnect();
});

test("register_rejects_duplicate_email", async () => {
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  const email = `duplicate-${Date.now()}-${Math.random()}@example.com`;
  createdEmails.add(email);

  try {
    const body = {
      name: "Duplicate User",
      email,
      password: "correct-horse-battery-staple",
    };

    const first = await fetch(`http://127.0.0.1:${port}/api/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(first.status, 201);

    const duplicate = await fetch(`http://127.0.0.1:${port}/api/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(duplicate.status, 409);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
