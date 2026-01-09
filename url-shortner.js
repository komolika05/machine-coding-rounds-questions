const express = require("express");
const app = express();

const port = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("server is running healthy");
});

const linkStorage = new Map();

//helper function

const generateCode = (originalURL) => {
  const shortCode = Math.random().toString(36).substr(2, 6);
  return shortCode;
};

app.post("/get-short-ling", (req, res) => {
  const { originalURL } = req.body;

  if (!originalURL) {
    return res.status(400).json({ message: "URL is required" });
  }

  const code = generateCode(originalURL);

  linkStorage.set(code, originalURL);

  return res
    .status(200)
    .json({ message: "Code for link generated successfully", code: code });
});

app.get("/:code", (req, res) => {
  const { code } = req.params;

  const originalURL = linkStorage.get(code);

  if (!originalURL) {
    return res.status(404).json({ message: "URL not found" });
  }

  return res.status(302).redirect(originalURL);
});

app.listen(port, () => {
  console.log(`Sever is running on Port ${port}`);
});
