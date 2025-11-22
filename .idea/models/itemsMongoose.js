
const express = require('express');
const Item = require('../models/Item');
const router = express.Router();

router.post('/insertOne', async (req, res) => {
    const doc = req.body.document;
    const item = new Item(doc);
    await item.save();
    res.status(201).json({ id: item._id });
});

router.post('/insertMany', async (req, res) => {
    const docs = req.body.documents;
    const items = await Item.insertMany(docs);
    res.status(201).json({ insertedCount: items.length, insertedIds: items.map(i=>i._id) });
});



module.exports = router;
