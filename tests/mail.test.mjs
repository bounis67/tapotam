import assert from "node:assert/strict";
import { createServer } from "node:net";
import test from "node:test";
import { deliverMail } from "../src/lib/delivery.mjs";

test("Le transport SMTP remet un véritable message à un relais isolé", async () => {
  let payload = "";
  const server = createServer((connection) => {
    connection.write("220 localhost ESMTP\r\n");
    connection.setEncoding("utf8");
    let buffer = "",
      data = false;
    connection.on("data", (chunk) => {
      buffer += chunk;
      let end;
      while ((end = buffer.indexOf("\r\n")) !== -1) {
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (data) {
          if (line === ".") {
            data = false;
            connection.write("250 OK\r\n");
          } else payload += line + "\n";
        } else if (line === "DATA") {
          data = true;
          connection.write("354 Send message\r\n");
        } else if (line === "QUIT") connection.end("221 Bye\r\n");
        else connection.write("250 OK\r\n");
      }
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const oldUrl = process.env.SMTP_URL,
    oldFrom = process.env.MAIL_FROM;
  process.env.SMTP_URL = "smtp://127.0.0.1:" + server.address().port;
  process.env.MAIL_FROM = "Tapotam <atelier@example.invalid>";
  try {
    await deliverMail({ to: "lecteur@example.invalid", subject: "Essai SMTP", body: "Un message de test." });
    assert.match(payload, /lecteur@example\.invalid/);
    assert.match(payload, /Subject: Essai SMTP/);
    assert.match(payload, /Un message de test\./);
  } finally {
    if (oldUrl === undefined) delete process.env.SMTP_URL;
    else process.env.SMTP_URL = oldUrl;
    if (oldFrom === undefined) delete process.env.MAIL_FROM;
    else process.env.MAIL_FROM = oldFrom;
    await new Promise((resolve) => server.close(resolve));
  }
});
