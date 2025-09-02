// server.js

const express = require('express'); // Imports Express, the library we use to create a web server and handle routes.
const path = require('path'); // Node module that helps manage file and folder paths, e.g., todos.json or public folder.
const fs = require('fs').promises; // Node module for working with the file system using promises (async/await).

const app = express(); // Creates an Express app — this is your server object.
const PORT = process.env.PORT || 3000; // Port number for the server. Uses environment variable if available, otherwise 3000.
const DATA_FILE = path.join(__dirname, 'todos.json'); // Full path to the file where To-Do items will be stored.

app.use(express.json()); // Middleware that allows the server to parse JSON in request bodies (needed for POST and PUT requests).
app.use(express.static(path.join(__dirname, 'public'))); // Serves static frontend files (HTML, CSS, JS) from the 'public' folder.

// Function to read all To-Do items from the data file
async function readTodos() {
  try {
    const text = await fs.readFile(DATA_FILE, 'utf8'); // Read the file as text
    return JSON.parse(text); // Convert JSON string to JavaScript array
  } catch (err) {
    if (err.code === 'ENOENT') return []; // If file doesn't exist, return an empty array
    throw err; // Otherwise, throw the error
  }
}

// Function to write the updated To-Do items array to the data file
async function writeTodos(todos) {
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2), 'utf8'); 
  // Convert array to JSON string with indentation for readability and save it
}

// API route to get all To-Do items
app.get('/api/todos', async (req, res, next) => {
  try { 
    res.json(await readTodos()); // Send the list of todos as JSON
  } catch (err) { 
    next(err); // Pass any errors to the error handler
  }
});

// API route to add a new To-Do item
app.post('/api/todos', async (req, res, next) => {
  try {
    const { title } = req.body; // Get 'title' from the request body
    if (!title) return res.status(400).json({ error: 'Title required' }); // Validation: title must exist
    const todos = await readTodos(); // Read existing todos
    const newTodo = { id: Date.now().toString(), title, completed: false }; // Create a new todo object
    todos.push(newTodo); // Add it to the array
    await writeTodos(todos); // Save the updated array
    res.status(201).json(newTodo); // Return the new todo with 201 Created status
  } catch (err) { 
    next(err); // Pass any errors to the error handler
  }
});

// API route to update an existing To-Do item
app.put('/api/todos/:id', async (req, res, next) => {
  try {
    const { id } = req.params; // Get the ID from the URL parameter
    const todos = await readTodos(); // Read existing todos
    const todo = todos.find(t => t.id === id); // Find the todo with the given ID
    if (!todo) return res.status(404).json({ error: 'Not found' }); // Return 404 if not found
    if (req.body.title !== undefined) todo.title = req.body.title; // Update title if provided
    if (req.body.completed !== undefined) todo.completed = req.body.completed; // Update completed status if provided
    await writeTodos(todos); // Save updated todos
    res.json(todo); // Return updated todo
  } catch (err) { 
    next(err); // Pass any errors to the error handler
  }
});

// API route to delete a To-Do item
app.delete('/api/todos/:id', async (req, res, next) => {
  try {
    const { id } = req.params; // Get the ID from the URL parameter
    const todos = await readTodos(); // Read existing todos
    const newTodos = todos.filter(t => t.id !== id); // Remove the todo with matching ID
    if (newTodos.length === todos.length) return res.status(404).json({ error: 'Not found' }); // Return 404 if no todo was removed
    await writeTodos(newTodos); // Save the updated array
    res.status(204).end(); // Return 204 No Content status
  } catch (err) { 
    next(err); // Pass any errors to the error handler
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err); // Log error to console
  res.status(500).json({ error: 'Server error' }); // Send 500 Server Error response
});

// Start the server
app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`)); 
// Listens on PORT and prints a message when the server is ready
