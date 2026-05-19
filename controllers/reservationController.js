const fs         = require('fs');
const path       = require('path');
const nodemailer = require('nodemailer');

const reservationsPath = path.join(__dirname, '../data/reservations.json');

const getReservations = () => JSON.parse(fs.readFileSync(reservationsPath, 'utf-8'));
const saveReservations = (data) => fs.writeFileSync(reservationsPath, JSON.stringify(data, null, 2));

// email
const sendEmail = async (reservation) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
    await transporter.sendMail({
      from: `"Aurum Fine Dining" <${process.env.EMAIL_USER}>`,
      to: reservation.email,
      subject: 'Reservation Confirmed — Aurum Fine Dining',
      html: `
        <div style="font-family:Georgia,serif;max-width:580px;margin:0 auto;background:#07060A;color:#f0ece0;padding:48px 40px">
          <h1 style="font-size:34px;font-style:italic;color:#C8A96B;margin:0 0 6px">Aurum</h1>
          <p style="font-size:10px;letter-spacing:4px;text-transform:uppercase;color:rgba(200,169,107,0.5);margin:0 0 36px">Fine Dining</p>
          <h2 style="font-size:22px;font-weight:300;margin:0 0 28px">Your reservation is confirmed.</h2>
          <div style="border:1px solid rgba(200,169,107,0.15);padding:28px;margin-bottom:28px">
            <table style="width:100%;font-size:14px;border-collapse:collapse">
              <tr><td style="color:rgba(255,255,255,0.4);padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05)">Guest</td><td style="color:#f0ece0;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05)">${reservation.name}</td></tr>
              <tr><td style="color:rgba(255,255,255,0.4);padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05)">Date</td><td style="color:#f0ece0;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05)">${reservation.date}</td></tr>
              <tr><td style="color:rgba(255,255,255,0.4);padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05)">Time</td><td style="color:#f0ece0;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05)">${reservation.time}</td></tr>
              <tr><td style="color:rgba(255,255,255,0.4);padding:10px 0">Guests</td><td style="color:#f0ece0;padding:10px 0">${reservation.guests}</td></tr>
              ${reservation.occasion ? `<tr><td style="color:rgba(255,255,255,0.4);padding:10px 0">Occasion</td><td style="color:#C8A96B;padding:10px 0">${reservation.occasion}</td></tr>` : ''}
            </table>
          </div>
          <p style="color:rgba(255,255,255,0.35);font-size:13px;line-height:1.8;margin:0 0 40px">For changes please call <span style="color:#C8A96B">+1 (212) 555-0198</span></p>
          <p style="color:rgba(255,255,255,0.15);font-size:10px;letter-spacing:2px;margin:0">© 2025 AURUM FINE DINING · NEW YORK</p>
        </div>
      `,
    });
  } catch (err) {
    console.log('Email not sent:', err.message);
  }
};

// POST /api/reservations
const createReservation = async (req, res) => {
  try {
    const { name, email, phone, date, time, guests, occasion, specialRequests } = req.body;

    if (!name || !email || !date || !time || !guests) {
      return res.status(400).json({ success: false, message: 'Please fill all required fields' });
    }

    const reservations = getReservations();

    const newReservation = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || '',
      date,
      time,
      guests: Number(guests),
      occasion: occasion || '',
      specialRequests: specialRequests || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    reservations.push(newReservation);
    saveReservations(reservations);

    // send email (don't await — non-blocking)
    sendEmail(newReservation);

    res.status(201).json({
      success: true,
      message: 'Reservation confirmed! Check your email.',
      reservation: newReservation,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reservations (admin)
const getAllReservations = (req, res) => {
  try {
    const reservations = getReservations();
    const sorted = reservations.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, count: sorted.length, reservations: sorted });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/reservations/:id (admin)
const updateReservation = (req, res) => {
  try {
    const reservations = getReservations();
    const index = reservations.findIndex(r => r.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    reservations[index] = { ...reservations[index], ...req.body };
    saveReservations(reservations);

    res.json({ success: true, reservation: reservations[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/reservations/:id (admin)
const deleteReservation = (req, res) => {
  try {
    let reservations = getReservations();
    reservations = reservations.filter(r => r.id !== req.params.id);
    saveReservations(reservations);
    res.json({ success: true, message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createReservation,
  getAllReservations,
  updateReservation,
  deleteReservation,
};