// Node.js HTTP Module Proxy Server
// Requirements: Users, Posts, Todos - GET endpoints, Welcome page, 404 handler

const http = require('http');
const https = require('https');
const url = require('url');

// ---------------------- Helper Fetch Functions ---------------------- //
function fetchFromAPI(path, callback) {
  https
    .get(`https://jsonplaceholder.typicode.com${path}`, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          callback(null, json);
        } catch (err) {
          callback(err, null);
        }
      });
    })
    .on('error', (err) => {
      callback(err, null);
    });
}

function fetchUserData(id, callback) {
  fetchFromAPI(`/users/${id}`, callback);
}

function fetchPostData(id, callback) {
  fetchFromAPI(`/posts/${id}`, callback);
}

function fetchTodoData(id, callback) {
  fetchFromAPI(`/todos/${id}`, callback);
}

// ---------------------- Server ---------------------- //
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const query = parsedUrl.query;

  // ---------- Welcome Page ---------- //
  if (req.method === 'GET' && path === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <h1>Welcome to the JSONPlaceholder Proxy Server</h1>
      <p>Available Endpoints:</p>
      <ul>
        <li>/users?id={userId}</li>
        <li>/posts?id={postId}</li>
        <li>/todos?id={todoId}</li>
      </ul>
      <p>Example: <a href="/users?id=1">/users?id=1</a></p>
    `);
    return;
  }

  // Utility to validate id
  function validateId(callback) {
    const id = query.id;
    if (!id) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Missing required query parameter: id' }));
      return null;
    }
    return id;
  }

  // ---------- /users ---------- //
  if (req.method === 'GET' && path === '/users') {
    const id = validateId();
    if (!id) return;

    fetchUserData(id, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to fetch user data' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    });
    return;
  }

  // ---------- /posts ---------- //
  if (req.method === 'GET' && path === '/posts') {
    const id = validateId();
    if (!id) return;

    fetchPostData(id, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to fetch post data' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    });
    return;
  }

  // ---------- /todos ---------- //
  if (req.method === 'GET' && path === '/todos') {
    const id = validateId();
    if (!id) return;

    fetchTodoData(id, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to fetch todo data' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    });
    return;
  }

  // ---------- 404 Handler ---------- //
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(
    JSON.stringify({
      error: 'Route not found',
      available_endpoints: [
        '/',
        '/users?id={userId}',
        '/posts?id={postId}',
        '/todos?id={todoId}'
      ]
    })
  );
});

// Start Server
server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
