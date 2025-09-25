const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
const dataPath = path.join(__dirname, 'books.json');

router.get('/', (req, res) => {

    fs.readFile(dataPath, 'utf-8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read file' });
        }
        try {
            const books = JSON.parse(data);
            res.json(books);
        } catch (err) {
            res.status(500).json({ error: 'Failed to parse JSON' });
        }
    });

});

router.get('/:id', (req, res) => {
    fs.readFile(dataPath, 'utf-8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read file' });
        }
        try {
            const books = JSON.parse(data);
            const bookId = req.params.id;
            const book = books.find(b => b.id === bookId);
            if (!book) {
                return res.status(404).json({ error: 'Book not found' });
            }
            res.json(book);
        } catch (err) {
            res.status(500).json({ error: 'Failed to parse JSON' });
        }
    });
});


router.post('/', (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ error: 'Name is required' });
    }
    fs.readFile(dataPath, 'utf-8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read file' });
        }
        try {
            const books = JSON.parse(data);
            const newId = uuidv4();
            const newBook = { id: newId, name };
            books.push(newBook);
            fs.writeFile(dataPath, JSON.stringify(books, null, 2), 'utf-8', (writeErr) => {
                if (writeErr) {
                    return res.status(500).json({ error: 'Failed to write file' });
                }
                res.status(201).json(newBook);
            });
        } catch (err) {
            res.status(500).json({ error: 'Failed to parse JSON' });
        }
    });
});

router.patch('/:id', (req, res) => {
    const bookId = req.params.id;
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ error: 'Name is required for update' });
    }
    fs.readFile(dataPath, 'utf-8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read file' });
        }
        try {
            const books = JSON.parse(data);
            const bookIndex = books.findIndex(b => b.id === bookId);
            if (bookIndex === -1) {
                return res.status(404).json({ error: 'Book not found' });
            }
            books[bookIndex].name = name;
            fs.writeFile(dataPath, JSON.stringify(books, null, 2), 'utf-8', (writeErr) => {
                if (writeErr) {
                    return res.status(500).json({ error: 'Failed to write file' });
                }
                res.json(books[bookIndex]);
            });
        } catch (err) {
            res.status(500).json({ error: 'Failed to parse JSON' });
        }
    });
});

router.delete('/:id', (req, res) => {
    const bookId = req.params.id;
    fs.readFile(dataPath, 'utf-8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read file' });
        }
        try {
            let books = JSON.parse(data);
            const initialLength = books.length;
            books = books.filter(b => b.id !== bookId);
            if (books.length === initialLength) {
                return res.status(404).json({ error: 'Book not found' });
            }
            fs.writeFile(dataPath, JSON.stringify(books, null, 2), 'utf-8', (writeErr) => {
                if (writeErr) {
                    return res.status(500).json({ error: 'Failed to write file' });
                }
                res.json({ message: 'Book deleted successfully' });
            });

        } catch (err) {
            res.status(500).json({ error: 'Failed to parse JSON' });
        }
    });
});

module.exports = router;