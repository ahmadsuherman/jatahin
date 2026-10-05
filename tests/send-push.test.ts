import { test } from "node:test";
import assert from "node:assert/strict";
import https from "node:https";
import { IncomingMessage, type ClientRequest, type OutgoingHttpHeaders } from "node:http";
import { Socket } from "node:net";
import { EventEmitter } from "node:events";
import { createECDH, createPublicKey, randomBytes, verify } from "node:crypto";
import { sendPush } from "../src/server/notifications/send-push";

test("sender mengenkripsi payload, menandatangani VAPID, menangani 410 dan 429 tanpa request ke host lain", async (t) => {
  const vapid = createECDH("prime256v1"); vapid.generateKeys();
  const device = createECDH("prime256v1"); device.generateKeys();
  const previous = { ...process.env };
  Object.assign(process.env, {
    VAPID_PUBLIC_KEY: vapid.getPublicKey().toString("base64url"),
    VAPID_PRIVATE_KEY: vapid.getPrivateKey().toString("base64url"),
    VAPID_SUBJECT: "https://jatahin.example",
  });
  let statusCode = 201, requests = 0;
  const message = { title: "Kiki", body: "Pengingat tanpa saldo pribadi", url: "/hari-ini", tag: "jatahin-daily-2026-10-04" };
  const recipient = { endpoint: "https://fcm.googleapis.com/wp/test-only", p256dh: device.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") };
  t.mock.method(https, "request", (options: https.RequestOptions, callback: (response: IncomingMessage) => void) => {
    requests++;
    assert.equal(options.hostname, "fcm.googleapis.com");
    assert.equal(options.method, "POST");
    assert.equal(options.timeout, 5000);
    assert.ok(options.headers && !Array.isArray(options.headers));
    const headers = options.headers as OutgoingHttpHeaders;
    assert.equal(headers["Content-Encoding"], "aes128gcm");
    assert.equal(headers.TTL, 3600);
    const token = String(headers.Authorization).match(/t=([^,]+)/)?.[1];
    assert.ok(token);
    const [header, payload, signature] = token.split(".");
    assert.equal(JSON.parse(Buffer.from(payload, "base64url").toString()).aud, "https://fcm.googleapis.com");
    const publicKey = vapid.getPublicKey();
    const jwk = { kty: "EC", crv: "P-256", x: publicKey.subarray(1, 33).toString("base64url"), y: publicKey.subarray(33).toString("base64url") };
    assert.equal(verify("sha256", Buffer.from(`${header}.${payload}`), { key: createPublicKey({ key: jwk, format: "jwk" }), dsaEncoding: "ieee-p1363" }, Buffer.from(signature, "base64url")), true);
    const request = new EventEmitter();
    return Object.assign(request, {
      write: (body: Buffer) => { assert.equal(body.includes(message.body), false); assert.ok(body.length > 100); },
      end: () => {
        const response = new IncomingMessage(new Socket());
        response.statusCode = statusCode; response.headers = { "retry-after": "600" };
        callback(response);
        queueMicrotask(() => { response.emit("end"); response.destroy(); });
      },
      destroy: (error: Error) => request.emit("error", error),
    }) as unknown as ClientRequest;
  });
  try {
    assert.deepEqual(await sendPush(recipient, message, 3600), { status: "accepted" });
    statusCode = 410;
    assert.deepEqual(await sendPush(recipient, message, 3600), { status: "expired" });
    statusCode = 429;
    assert.deepEqual(await sendPush(recipient, message, 3600), { status: "retry", statusCode: 429, retryAfterSeconds: 600 });
    assert.deepEqual(await sendPush({ ...recipient, endpoint: "https://127.0.0.1/private" }, message, 3600), { status: "expired" });
    assert.equal(requests, 3);
  } finally {
    for (const name of ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT"]) {
      if (previous[name] === undefined) delete process.env[name]; else process.env[name] = previous[name];
    }
  }
});
