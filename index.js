require("dotenv").config();
const express = require('express');
const app = express();
const connectdb = require('./config/db');
const authroute = require('./router/authRouter');
const galleryRoute = require('./router/galleryRouter');

// Middleware
app.use(express.json());

// DB connection
connectdb();

// Routes
app.use('/auth', authroute);
app.use('/api/v1/gallery', galleryRoute);

app.get('/', (req, res) => {
  res.send('Space Gallery API is running 🚀');
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
