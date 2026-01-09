const express = require("express");
const app = express();
const port = 3000;

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

const requestMap = new Map();

const rateLimitCounts = 5;
const rateLimitWindowMs = 60000; // 1 minute

const rateLimitMiddleware = (req, res, next) => {
  const currentTime = Date.now();
  const requesterIP = req.ip;

  const windowStart = currentTime - rateLimitWindowMs;

  const userLog = requestMap.get(requesterIP) || [];

  const recentRequests = userLog.filter((timestamp) => timestamp > windowStart);

  if (recentRequests.length >= rateLimitCounts) {
    return res.status(429).send("Too Many Requests - try again later");
  }
  recentRequests.push(currentTime);
  requestMap.set(requesterIP, recentRequests);
  next();
};

app.use(rateLimitMiddleware);

app.get("/protected", (req, res) => {
  res.send("This is a rate-limited endpoint.");
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
