// src/db.js
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI; // наприклад: "mongodb+srv://user:pass@cluster0.mongodb.net/mydb?retryWrites=true&w=majority"
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

let db = null;

async function connectDB() {
    if (db) return db;
    await client.connect();
    db = client.db(process.env.DB_NAME || 'mydb');
    return db;
}

function getCollection(collectionName) {
    if (!db) throw new Error('Database not connected yet. Call connectDB() first.');
    return db.collection(collectionName);
}

module.exports = { connectDB, getCollection, client };
