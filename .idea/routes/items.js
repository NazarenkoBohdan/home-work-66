// src/routes/items.js
const express = require('express');
const router = express.Router();
const { getCollection } = require('../db'); // шлях під ваш проєкт

const COLLECTION = 'items'; // змініть на вашу назву колекції

// Helper to get collection (assumes db connected)
function col() {
    return getCollection(COLLECTION);
}

/**
 * POST /items/insertOne
 * body: { document: { ... } }
 */
router.post('/insertOne', async (req, res) => {
    try {
        const doc = req.body.document;
        if (!doc || typeof doc !== 'object') {
            return res.status(400).json({ error: 'document is required in body' });
        }
        const result = await col().insertOne(doc);
        return res.status(201).json({ insertedId: result.insertedId });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
});

/**
 * POST /items/insertMany
 * body: { documents: [ {...}, {...} ] }
 */
router.post('/insertMany', async (req, res) => {
    try {
        const docs = req.body.documents;
        if (!Array.isArray(docs) || docs.length === 0) {
            return res.status(400).json({ error: 'documents must be a non-empty array' });
        }
        const result = await col().insertMany(docs);
        return res.status(201).json({ insertedCount: result.insertedCount, insertedIds: result.insertedIds });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
});

/**
 * GET /items
 * Query params:
 *   filter (optional, JSON string) — filter query
 *   projection (optional, JSON string) — projection fields
 *   limit, skip, sort (optional)
 * Example: /items?filter={"category":"books"}&projection={"title":1,"price":1}&limit=10
 */
router.get('/', async (req, res) => {
    try {
        const filter = req.query.filter ? JSON.parse(req.query.filter) : {};
        const projection = req.query.projection ? JSON.parse(req.query.projection) : null;
        const limit = req.query.limit ? parseInt(req.query.limit, 10) : 0;
        const skip = req.query.skip ? parseInt(req.query.skip, 10) : 0;
        const sort = req.query.sort ? JSON.parse(req.query.sort) : null;

        let cursor = col().find(filter);

        if (projection) cursor = cursor.project(projection);
        if (sort) cursor = cursor.sort(sort);
        if (skip) cursor = cursor.skip(skip);
        if (limit) cursor = cursor.limit(limit);

        const items = await cursor.toArray();
        return res.json({ count: items.length, items });
    } catch (err) {
        console.error(err);
        return res.status(400).json({ error: 'Invalid query parameters: ' + err.message });
    }
});

/**
 * PATCH /items/updateOne
 * body: { filter: {...}, update: {...}, options: {...} }
 */
router.patch('/updateOne', async (req, res) => {
    try {
        const { filter, update, options } = req.body;
        if (!filter || !update) return res.status(400).json({ error: 'filter and update are required' });

        const result = await col().updateOne(filter, update, options || {});
        return res.json({ matchedCount: result.matchedCount, modifiedCount: result.modifiedCount, upsertedId: result.upsertedId });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
});

/**
 * PATCH /items/updateMany
 * body: { filter: {...}, update: {...}, options: {...} }
 */
router.patch('/updateMany', async (req, res) => {
    try {
        const { filter, update, options } = req.body;
        if (!filter || !update) return res.status(400).json({ error: 'filter and update are required' });

        const result = await col().updateMany(filter, update, options || {});
        return res.json({ matchedCount: result.matchedCount, modifiedCount: result.modifiedCount });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
});

/**
 * PUT /items/replaceOne
 * body: { filter: {...}, replacement: {...}, options: {...} }
 */
router.put('/replaceOne', async (req, res) => {
    try {
        const { filter, replacement, options } = req.body;
        if (!filter || !replacement) return res.status(400).json({ error: 'filter and replacement are required' });

        const result = await col().replaceOne(filter, replacement, options || {});
        return res.json({ matchedCount: result.matchedCount, modifiedCount: result.modifiedCount, upsertedId: result.upsertedId });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
});

/**
 * DELETE /items/deleteOne
 * body: { filter: {...} }
 */
router.delete('/deleteOne', async (req, res) => {
    try {
        const { filter } = req.body;
        if (!filter) return res.status(400).json({ error: 'filter is required' });

        const result = await col().deleteOne(filter);
        return res.json({ deletedCount: result.deletedCount });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
});

/**
 * DELETE /items/deleteMany
 * body: { filter: {...} }
 */
router.delete('/deleteMany', async (req, res) => {
    try {
        const { filter } = req.body;
        if (!filter) return res.status(400).json({ error: 'filter is required' });

        const result = await col().deleteMany(filter);
        return res.json({ deletedCount: result.deletedCount });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
});

module.exports = router;
