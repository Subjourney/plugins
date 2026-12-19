#!/usr/bin/env node
// Subjourney's connector: lets the cloud browsers of one project's runs reach
// an app running on this computer, with no public address. It holds a socket
// open to Subjourney, and answers each request sent down it by fetching it
// from the app here, on the ports it was started with and nowhere else.
//
//   node tunnel.mjs --server https://cloud.subjourney.com --token <token> --port 5173 [--port 3000]
//
// Stop it (Ctrl-C, or kill the process) and the app can't be reached again.

const CHUNK_BYTES = 512 * 1024;
const MAX_BODY_BYTES = 10 * 1024 * 1024;
/** Headers about one hop of a connection, not the request itself. */
const HOP = new Set([
  "connection",
  "keep-alive",
  "proxy-connection",
  "transfer-encoding",
  "upgrade",
  "te",
  "trailer",
  "host",
  "content-length",
]);

const args = process.argv.slice(2);
const option = (name) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 ? args[at + 1] : undefined;
};
const server = option("server");
const token = option("token");
const ports = new Set(
  args.flatMap((arg, at) => (args[at - 1] === "--port" ? [Number(arg)] : [])).filter(Boolean),
);
if (!server || !token || ports.size === 0) {
  console.error(
    "Usage: node tunnel.mjs --server <address> --token <token> --port <port> [--port …]",
  );
  process.exit(2);
}
if (typeof WebSocket !== "function") {
  console.error(`Subjourney's connector needs Node 22 or later (this is ${process.version}).`);
  process.exit(2);
}

/** Bodies go as binary frames: the request's id (36 characters), then the bytes. */
const ID_BYTES = 36;
const framed = (id, bytes) => Buffer.concat([Buffer.from(id, "ascii"), bytes]);

/** Requests still arriving in parts, by id. */
const arriving = new Map();

const answer = async (socket, request) => {
  const send = (message) => {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
  };
  if (!ports.has(request.port)) {
    send({
      type: "error",
      id: request.id,
      error: "not-allowed",
      message: "Not a port this connector serves.",
    });
    return;
  }
  const body = request.parts.length > 0 ? Buffer.concat(request.parts) : undefined;
  const headers = Object.fromEntries(
    Object.entries(request.headers ?? {}).filter(([name]) => !HOP.has(name.toLowerCase())),
  );
  // The answer comes back as it is: nothing to unpack twice in the browser.
  headers["accept-encoding"] = "identity";
  let response;
  try {
    response = await fetch(`http://localhost:${request.port}${request.path}`, {
      method: request.method,
      headers,
      body: request.method === "GET" || request.method === "HEAD" ? undefined : body,
      redirect: "manual",
    });
  } catch (error) {
    send({
      type: "error",
      id: request.id,
      error: "app-down",
      message: `Nothing answered on localhost:${request.port}: ${error?.cause?.code ?? error?.message ?? error}`,
    });
    return;
  }
  let bytes;
  try {
    bytes = new Uint8Array(await response.arrayBuffer());
  } catch (error) {
    send({
      type: "error",
      id: request.id,
      error: "app-down",
      message: `localhost:${request.port} stopped part way through its answer: ${error?.message ?? error}`,
    });
    return;
  }
  if (bytes.length > MAX_BODY_BYTES) {
    send({
      type: "error",
      id: request.id,
      error: "too-large",
      message: "The app's answer is too large.",
    });
    return;
  }
  const replyHeaders = [];
  response.headers.forEach((value, name) => {
    if (name === "set-cookie" || HOP.has(name) || name === "content-encoding") return;
    replyHeaders.push([name, value]);
  });
  for (const cookie of response.headers.getSetCookie()) replyHeaders.push(["set-cookie", cookie]);
  send({ type: "response", id: request.id, status: response.status, headers: replyHeaders });
  for (let at = 0; at < bytes.length; at += CHUNK_BYTES) {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(framed(request.id, bytes.subarray(at, at + CHUNK_BYTES)));
    }
  }
  send({ type: "end", id: request.id });
};

let wait = 1000;
let announced = false;

const connect = () => {
  const url = new URL("/api/tunnel/connect", server);
  url.protocol = url.protocol === "http:" ? "ws:" : "wss:";
  url.searchParams.set("token", token);
  // The runs' browsers keep this computer's clock, so times read as they do here.
  url.searchParams.set("timeZone", Intl.DateTimeFormat().resolvedOptions().timeZone ?? "");
  const socket = new WebSocket(url);
  socket.binaryType = "arraybuffer";
  socket.addEventListener("message", (event) => {
    if (typeof event.data !== "string") {
      const frame = Buffer.from(event.data);
      const id = frame.subarray(0, ID_BYTES).toString("ascii");
      arriving.get(id)?.parts.push(frame.subarray(ID_BYTES));
      return;
    }
    const message = JSON.parse(event.data);
    if (message.type === "ready") {
      wait = 1000;
      if (!announced) {
        console.log(
          `Connected: Subjourney's runs for this project can now open localhost on port${ports.size > 1 ? "s" : ""} ${[...ports].join(", ")}. Leave this running; stop it when you're done.`,
        );
        announced = true;
      }
    } else if (message.type === "request") {
      arriving.set(message.id, { ...message, parts: [] });
    } else if (message.type === "end") {
      const request = arriving.get(message.id);
      arriving.delete(message.id);
      // Whatever goes wrong answering one request, the connector keeps going.
      if (request) answer(socket, request).catch(() => {});
    }
  });
  socket.addEventListener("close", (event) => {
    if (event.code === 4000) {
      console.log("Another connector took over this project's tunnel. Stopping.");
      process.exit(0);
    }
    // Refused outright: a token that's expired or wrong won't work on a retry.
    if (!announced && event.code === 1006 && wait >= 8000) {
      console.error(
        "Couldn't connect to Subjourney. The token may have expired: ask the agent to connect again.",
      );
      process.exit(1);
    }
    setTimeout(connect, wait);
    wait = Math.min(wait * 2, 30_000);
  });
  socket.addEventListener("error", () => {});
};

connect();
