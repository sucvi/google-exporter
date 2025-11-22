// tests/search.test.js

const request = require("supertest");
const express = require("express");
const fetch = require("node-fetch");      // používáme node-fetch@2
require("dotenv").config();

// Vytvoříme testovací express app (oddělené od server.js)
const app = express();

app.get("/api/search", async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.status(400).json({ error: "Missing query" });

    const apiKey = process.env.GOOGLE_API_KEY;
    const cx = process.env.GOOGLE_CX;

    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${encodeURIComponent(q)}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data.items) return res.json([]);

    const results = data.items.map((item, i) => ({
      position: i + 1,
      title: item.title || "",
      link: item.link || "",
      snippet: item.snippet || "",
      displayLink: item.displayLink || ""
    }));

    return res.json(results);

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});


// ------- TEST --------
describe("GET /api/search", () => {
  it("should return an array of results with correct structure", async () => {

    const res = await request(app).get("/api/search?q=test");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    if (res.body.length > 0) {
      const item = res.body[0];

      expect(item).toHaveProperty("position");
      expect(item).toHaveProperty("title");
      expect(item).toHaveProperty("link");
      expect(item).toHaveProperty("snippet");
      expect(item).toHaveProperty("displayLink");

      expect(typeof item.position).toBe("number");
    }
  }, 20000); // timeout 20 sekund kvůli Google API
});
