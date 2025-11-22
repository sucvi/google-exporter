require('dotenv').config();

const fetch = (...args) =>
    import('node-fetch').then(({ default: fetch }) => fetch(...args));

const express = require('express');
const path = require('path');
const app = express();

// Slouží frontend index.html
app.use(express.static(path.join(__dirname, '../frontend')));

// API route volající Google Custom Search
app.get('/api/search', async (req, res) => {
    const query = req.query.q;

    if (!query) {
        return res.status(400).json({ error: "Missing search query (q parameter)" });
    }

    const apiKey = process.env.GOOGLE_API_KEY;
    const cx = process.env.GOOGLE_CX;

    if (!apiKey || !cx) {
        return res.status(500).json({ error: "Missing GOOGLE_API_KEY or GOOGLE_CX in .env" });
    }

    try {
        const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${encodeURIComponent(query)}`;

        const response = await fetch(url);
        const data = await response.json();

        if (!data.items) {
            return res.json([]);
        }

        const results = data.items.map((item, index) => ({
            position: index + 1,
            title: item.title || "",
            link: item.link || "",
            snippet: item.snippet || "",
            displayLink: item.displayLink || ""
        }));

        res.json(results);

    } catch (error) {
        console.error("API ERROR:", error);
        res.status(500).json({ error: "Server error", details: error.message });
    }
});

// Spuštění serveru
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server běží na portu ${PORT}`);
});
