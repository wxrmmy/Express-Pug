const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

// Middleware
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// In-memory book data (replace with database in production)
let books = [
    { title: 'Metamorphosis',  author: 'Franz Kafka',      publisher: 'Bantam Classics',        isbn: '9780553213690' },
    { title: 'The Bell Jar',   author: 'Sylvia Plath',     publisher: 'Heinemann',              isbn: '9780060174903' },
    { title: 'Frankenstein',   author: 'Mary Shelley',     publisher: 'Mavor & Jones',          isbn: '9780141439471' },
    { title: 'The Hobbit',     author: 'J.R.R. Tolkien',   publisher: 'George Allen & Unwin',   isbn: '9780547928227' },
    { title: 'Dracula',        author: 'Bram Stoker',      publisher: 'Archibald Constable',    isbn: '9780141439525' },
    { title: 'Scar Tissue',    author: 'Anthony Kiedis',   publisher: 'Hachette Books',         isbn: '9781401301011' },
    { title: 'Einstein',       author: 'Walter Isaacson',  publisher: 'Simon & Schuster',       isbn: '9780743264747' },
    { title: 'Brave New World',author: 'Aldous Huxley',    publisher: 'Chatto & Windus',        isbn: '9780060850524' },
    { title: 'Perfume',        author: 'Patrick Süskind',  publisher: 'Diogenes Verlag',        isbn: '9780375725845' },
    { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565' }
  ];


let nextId = 4;

// Routes
app.get('/', (req, res) => {
  res.redirect('/books');
});

app.get('/books', (req, res) => {
  const search = req.query.search || '';
  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(search.toLowerCase()) ||
    book.author.toLowerCase().includes(search.toLowerCase())
  );
  res.render('books', { books: filteredBooks, search });
});

app.get('/books/new', (req, res) => {
  res.render('book-form', { book: {}, action: '/books', method: 'POST' });
});

app.get('/books/:id/edit', (req, res) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  if (!book) {
    return res.status(404).render('error', { message: 'Book not found' });
  }
  res.render('book-form', { book, action: `/books/${id}`, method: 'PUT' });
});

app.get('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  if (!book) {
    return res.status(404).render('error', { message: 'Book not found' });
  }
  res.render('book-detail', { book });
});

// Form handling
app.post('/books', (req, res) => {
  const { title, author, isbn } = req.body;
  const newBook = {
    id: nextId++,
    title,
    author,
    isbn,
    available: true
  };
  books.push(newBook);
  res.redirect('/books');
});

app.put('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const bookIndex = books.findIndex(b => b.id === id);
  if (bookIndex === -1) {
    return res.status(404).render('error', { message: 'Book not found' });
  }
  
  books[bookIndex] = {
    ...books[bookIndex],
    title: req.body.title,
    author: req.body.author,
    isbn: req.body.isbn
  };
  res.redirect(`/books/${id}`);
});

app.post('/books/:id/checkout', (req, res) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  if (book) {
    book.available = false;
  }
  res.redirect(`/books/${id}`);
});

app.post('/books/:id/checkin', (req, res) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  if (book) {
    book.available = true;
  }
  res.redirect(`/books/${id}`);
});

app.post('/books/:id/delete', (req, res) => {
  const id = parseInt(req.params.id);
  books = books.filter(b => b.id !== id);
  res.redirect('/books');
});

app.listen(port, () => {
  console.log(`Library server running at http://localhost:${port}`);
});