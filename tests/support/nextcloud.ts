import type { APIRequestContext } from "@playwright/test";
import { randomBytes } from "node:crypto";

export interface User {
  userId: string;
  password: string;
}

export const admin: User = { userId: "admin", password: "admin" };

export function basicAuth(user: User): Record<string, string> {
  return {
    Authorization: `Basic ${Buffer.from(`${user.userId}:${user.password}`).toString("base64")}`,
  };
}

/** Create a user with a unique id through the provisioning API */
export async function createRandomUser(
  request: APIRequestContext,
): Promise<User> {
  const user: User = {
    userId: `user-${randomBytes(4).toString("hex")}`,
    password: randomBytes(12).toString("hex"),
  };
  const response = await request.post("/ocs/v2.php/cloud/users", {
    headers: {
      ...basicAuth(admin),
      "OCS-APIRequest": "true",
      Accept: "application/json",
    },
    form: { userid: user.userId, password: user.password },
  });
  if (!response.ok()) {
    throw new Error(
      `Creating user ${user.userId} failed: ${response.status()} ${await response.text()}`,
    );
  }
  return user;
}

/** Set a user's email address through the provisioning API */
export async function setEmail(
  request: APIRequestContext,
  user: User,
  email: string,
): Promise<void> {
  const response = await request.put(
    `/ocs/v2.php/cloud/users/${encodeURIComponent(user.userId)}`,
    {
      headers: {
        ...basicAuth(admin),
        "OCS-APIRequest": "true",
        Accept: "application/json",
      },
      form: { key: "email", value: email },
    },
  );
  if (!response.ok()) {
    throw new Error(
      `Setting the email of ${user.userId} failed: ${response.status()} ${await response.text()}`,
    );
  }
}

/** Delete a user through the provisioning API */
export async function deleteUser(
  request: APIRequestContext,
  user: User,
): Promise<void> {
  await request.delete(
    `/ocs/v2.php/cloud/users/${encodeURIComponent(user.userId)}`,
    {
      headers: { ...basicAuth(admin), "OCS-APIRequest": "true" },
    },
  );
}

/**
 * Log in with the browser context's cookie jar, as @nextcloud/e2e-test-server's login() does.
 * Nextcloud answers a rejected login with a redirect back to the login page, so the redirect is checked.
 */
export async function login(
  request: APIRequestContext,
  user: User,
): Promise<void> {
  const tokenResponse = await request.get("/index.php/csrftoken", {
    failOnStatusCode: true,
  });
  const { token: requesttoken } = (await tokenResponse.json()) as {
    token: string;
  };

  const response = await request.post("/index.php/login", {
    form: { user: user.userId, password: user.password, requesttoken },
    headers: { Origin: new URL(tokenResponse.url()).origin },
    maxRedirects: 0,
  });
  const location = response.headers().location ?? "";
  if (response.status() !== 303 || /\/login(\?|$)/.test(location)) {
    throw new Error(
      `Login as ${user.userId} failed: ${response.status()} redirecting to "${location}"`,
    );
  }
}
