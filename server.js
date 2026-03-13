const express  = require('express');
const path     = require('path');
const mongoose = require('mongoose');

const app  = express();
const PORT = 3000;

// ══ CONNECT TO MONGODB ══════════════════
mongoose.connect('mongodb://localhost:27017/portfolioDB')
  .then(() => console.log('✅ MongoDB Connected!'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// ══ FEEDBACK SCHEMA (Structure of data) ══
const feedbackSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  email:   { type: String, required: true },
  rating:  { type: Number, required: true },
  message: { type: String, required: true },
  date:    { type: Date,   default: Date.now }
});

// ══ FEEDBACK MODEL (Table in database) ══
const Feedback = mongoose.model('Feedback', feedbackSchema);

// ══ MIDDLEWARE ═══════════════════════════
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// ══ EXISTING CONTACT ROUTE ═══════════════
app.post('/contact', (req, res) => {
  const { name, email, message } = req.body;
  console.log(`📩 New message from ${name} (${email}): ${message}`);
  res.json({ success: true, message: 'Message received!' });
});

// ══ NEW FEEDBACK ROUTE — SAVE TO DB ══════
app.post('/feedback', async (req, res) => {
  try {
    const { name, email, rating, message } = req.body;

    // Create new feedback entry
    const newFeedback = new Feedback({
      name,
      email,
      rating,
      message
    });

    // Save to MongoDB
    await newFeedback.save();

    console.log(`⭐ New feedback from ${name} — Rating: ${rating}`);
    res.json({ success: true, message: 'Feedback saved!' });

  } catch (error) {
    console.log('❌ Error:', error);
    res.json({ success: false, message: 'Something went wrong!' });
  }
});

// ══ GET ALL FEEDBACKS (View stored data) ══
app.get('/feedbacks', async (req, res) => {
  try {
    const feedbacks = await Feedback.find();
    res.json(feedbacks);
  } catch (error) {
    res.json({ success: false, message: 'Error fetching feedbacks' });
  }
});

// ══ CATCH ALL ROUTES ═════════════════════
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✅ Portfolio running at http://localhost:${PORT}`);
});