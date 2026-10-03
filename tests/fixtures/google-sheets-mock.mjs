import assert from "node:assert/strict";
import { createPublicKey, verify } from "node:crypto";

const originalFetch = globalThis.fetch;
let attempts = 0;
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === "string" ? input : (input.url ?? input));
  if (url.hostname === "oauth2.googleapis.com") {
    assert.equal(url.pathname, "/token");
    const request = new Request(input, init);
    const body = new URLSearchParams(await request.text());
    assert.equal(
      body.get("grant_type"),
      "urn:ietf:params:oauth:grant-type:jwt-bearer",
    );
    const assertion = body.get("assertion");
    assert.ok(assertion);
    const [header, payload, signature] = assertion.split(".");
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
    assert.equal(claims.iss, process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL);
    assert.equal(claims.scope, "https://www.googleapis.com/auth/spreadsheets");
    assert.equal(
      verify(
        "RSA-SHA256",
        Buffer.from(`${header}.${payload}`),
        createPublicKey(process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY),
        Buffer.from(signature, "base64url"),
      ),
      true,
    );
    process.send?.({ type: "feedback-auth" });
    return Response.json({
      access_token: "test-feedback-token",
      expires_in: 3600,
      token_type: "Bearer",
    });
  }
  if (url.hostname === "sheets.googleapis.com") {
    assert.ok(
      url.pathname.startsWith(
        `/v4/spreadsheets/${process.env.GOOGLE_FEEDBACK_SPREADSHEET_ID}/values/`,
      ),
    );
    assert.equal(
      decodeURIComponent(url.pathname.split("/values/")[1]),
      "'Masukan Kiki''s'!A:E:append",
    );
    assert.equal(url.searchParams.get("valueInputOption"), "RAW");
    assert.equal(url.searchParams.get("insertDataOption"), "INSERT_ROWS");
    const request = new Request(input, init);
    assert.equal(request.method, "POST");
    assert.equal(
      request.headers.get("authorization"),
      "Bearer test-feedback-token",
    );
    const body = await request.json();
    assert.equal(body.majorDimension, "ROWS");
    assert.equal(body.values.length, 1);
    assert.equal(body.values[0].length, 5);
    attempts += 1;
    process.send?.({ type: "feedback-attempt" });
    await new Promise((resolve) => setTimeout(resolve, 250));
    if (attempts === 1)
      return Response.json(
        { error: { message: "Test unavailable" } },
        { status: 503 },
      );
    process.send?.({ type: "feedback-row", row: body.values[0] });
    return Response.json({
      spreadsheetId: process.env.GOOGLE_FEEDBACK_SPREADSHEET_ID,
      updates: { updatedRows: 1 },
    });
  }
  return originalFetch(input, init);
};
