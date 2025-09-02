// public/app.js

// Get DOM elements
const todoList = document.getElementById('todo-list'); // UL element where To-Dos will be displayed
const newTodoInput = document.getElementById('new-todo'); // Input field for new To-Do
const addBtn = document.getElementById('add-btn'); // Button to add new To-Do

// Function to fetch and display all To-Dos
async function fetchTodos() {
  const res = await fetch('/api/todos'); // Call backend API to get todos
  const todos = await res.json(); // Parse response as JSON
  todoList.innerHTML = ''; // Clear current list

  // Loop through todos and create list items
  todos.forEach(todo => {
    const li = document.createElement('li'); // Create a list item
    li.textContent = todo.title; // Set the text to To-Do title

    const delBtn = document.createElement('button'); // Create delete button
    delBtn.textContent = 'Delete'; // Button label
    delBtn.onclick = () => deleteTodo(todo.id); // Attach click handler to delete this To-Do

    li.appendChild(delBtn); // Add delete button to list item
    todoList.appendChild(li); // Add list item to UL
  });
}

// Function to add a new To-Do
addBtn.onclick = async () => {
  const title = newTodoInput.value.trim(); // Get text from input and remove spaces
  if (!title) return; // Do nothing if input is empty

  // Call backend API to add new To-Do
  await fetch('/api/todos', {
    method: 'POST', // HTTP method
    headers: { 'Content-Type': 'application/json' }, // Send JSON data
    body: JSON.stringify({ title }) // Convert JS object to JSON string
  });

  newTodoInput.value = ''; // Clear input field
  fetchTodos(); // Refresh the list to include new To-Do
}

// Function to delete a To-Do
async function deleteTodo(id) {
  await fetch(`/api/todos/${id}`, { method: 'DELETE' }); // Call backend API to delete by ID
  fetchTodos(); // Refresh the list
}

// Initial fetch to display existing To-Dos when page loads
fetchTodos();
