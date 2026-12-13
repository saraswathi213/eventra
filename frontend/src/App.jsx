
import { useEffect, useState } from 'react';
import './App.css';

const API = 'http://localhost:8080';

function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginMessage, setLoginMessage] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  const [ticketCounts, setTicketCounts] = useState({});
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookings, setBookings] = useState([]);
  const [historyMessage, setHistoryMessage] = useState('');
  const [search, setSearch] = useState('');

  const [eventForm, setEventForm] = useState({
    name: '',
    description: '',
    location: '',
    eventDate: '',
    ticketPrice: '',
    totalSeats: ''
  });

  const [editingId, setEditingId] = useState(null);
  const [adminMessage, setAdminMessage] = useState('');
  const [seatValues, setSeatValues] = useState({});

  const isAdmin = email === 'admin@example.com';

  const credentials = () =>
    'Basic ' + btoa(`${email}:${password}`);

  const loadEvents = async () => {
    try {
      const response = await fetch(`${API}/api/events`);
      if (!response.ok) throw new Error();
      setEvents(await response.json());
      setError('');
    } catch {
      setError('Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    try {
      const response = await fetch(`${API}/api/bookings/my`, {
        headers: { Authorization: credentials() }
      });

      if (!response.ok) throw new Error(await response.text());

      setBookings(await response.json());
      setHistoryMessage('');
    } catch (err) {
      setHistoryMessage(err.message);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginMessage('');

    try {
      const endpoint = isRegister ? 'register' : 'login';

      const body = isRegister
        ? { name, email, password }
        : { email, password };

      const response = await fetch(`${API}/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const message = await response.text();

      if (!response.ok) {
        setLoginMessage(message || 'Request failed.');
        return;
      }

      if (isRegister) {
        setLoginMessage('Registration successful! Please login.');
        setIsRegister(false);
        setName('');
        setPassword('');
      } else {
        setLoggedIn(true);
        setLoginMessage('Login successful!');
      }
    } catch {
      setLoginMessage('Could not connect to the server.');
    }
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setEmail('');
    setPassword('');
    setName('');
    setBookings([]);
    setLoginMessage('Logged out successfully.');
    setBookingMessage('');
    setHistoryMessage('');
    setAdminMessage('');
  };

  const handleBooking = async (eventId) => {
    setBookingMessage('');

    if (!loggedIn) {
      setBookingMessage('Please login before booking tickets.');
      return;
    }

    const count = Number(ticketCounts[eventId] || 1);

    if (!Number.isInteger(count) || count < 1) {
      setBookingMessage('Enter a valid ticket quantity.');
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/bookings?eventId=${eventId}&ticketCount=${count}`,
        {
          method: 'POST',
          headers: { Authorization: credentials() }
        }
      );

      if (!response.ok) {
        setBookingMessage(await response.text());
        return;
      }

      const booking = await response.json();

      setBookingMessage(
        `Booking successful! ID: ${booking.id}. Total: ₹${booking.totalPrice}`
      );

      await loadEvents();
      await loadBookings();
    } catch {
      setBookingMessage('Could not connect to the server.');
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      const response = await fetch(`${API}/api/bookings/${bookingId}`, {
        method: 'DELETE',
        headers: { Authorization: credentials() }
      });

      if (!response.ok) {
        setHistoryMessage(await response.text());
        return;
      }

      setHistoryMessage('Booking cancelled successfully!');
      await loadBookings();
      await loadEvents();
    } catch {
      setHistoryMessage('Could not connect to the server.');
    }
  };

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    setAdminMessage('');

    const payload = {
      ...eventForm,
      eventDate: eventForm.eventDate.length === 16
        ? eventForm.eventDate + ':00'
        : eventForm.eventDate,
      ticketPrice: Number(eventForm.ticketPrice),
      totalSeats: Number(eventForm.totalSeats)
    };

    try {
      const response = await fetch(
        editingId
          ? `${API}/api/events/${editingId}`
          : `${API}/api/events`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: credentials()
          },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
        setAdminMessage(await response.text() || 'Operation failed.');
        return;
      }

      setAdminMessage(editingId ? 'Event updated!' : 'Event created!');
      resetEventForm();
      await loadEvents();
    } catch {
      setAdminMessage('Could not connect to the server.');
    }
  };

  const resetEventForm = () => {
    setEventForm({
      name: '',
      description: '',
      location: '',
      eventDate: '',
      ticketPrice: '',
      totalSeats: ''
    });
    setEditingId(null);
  };

  const editEvent = (event) => {
    setEditingId(event.id);

    setEventForm({
      name: event.name,
      description: event.description || '',
      location: event.location,
      eventDate: event.eventDate.slice(0, 16),
      ticketPrice: event.ticketPrice,
      totalSeats: event.totalSeats
    });

    document.getElementById('admin')?.scrollIntoView();
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Delete this event?')) return;

    try {
      const response = await fetch(`${API}/api/events/${id}`, {
        method: 'DELETE',
        headers: { Authorization: credentials() }
      });

      if (!response.ok) {
        setAdminMessage(await response.text() || 'Delete failed.');
        return;
      }

      setAdminMessage('Event deleted successfully.');
      await loadEvents();
    } catch {
      setAdminMessage('Could not connect to the server.');
    }
  };

  const updateSeats = async (id) => {
    const totalSeats = Number(seatValues[id]);

    if (!Number.isInteger(totalSeats) || totalSeats < 1) {
      setAdminMessage('Enter a valid seat count.');
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/events/${id}/seats?totalSeats=${totalSeats}`,
        {
          method: 'PUT',
          headers: { Authorization: credentials() }
        }
      );

      if (!response.ok) {
        setAdminMessage(await response.text() || 'Seat update failed.');
        return;
      }

      setAdminMessage('Seat count updated.');
      await loadEvents();
    } catch {
      setAdminMessage('Could not connect to the server.');
    }
  };

  const filteredEvents = events.filter(event =>
    event.name.toLowerCase().includes(search.toLowerCase()) ||
    event.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <nav className="navbar">
        <h2>Eventra<span>.</span></h2>
        <div>
          <a href="#home">Home</a>
          <a href="#events">Events</a>
          {loggedIn ? (
            <>
              <a href="#bookings">My Bookings</a>
              {isAdmin && <a href="#admin">Admin</a>}
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <a href="#login">Login</a>
          )}
        </div>
      </nav>

      <section className="hero" id="home">
        <div>
          <p className="tagline">YOUR EVENTS, YOUR EXPERIENCE</p>
          <h1>Discover. Book.<br /><span>Experience.</span></h1>
          <p>
            Find exciting events, reserve your seats and
            make every moment memorable with Eventra.
          </p>
          <a className="explore-btn" href="#events">Explore Events</a>
        </div>
      </section>

      <section className="events" id="events">
        <p className="tagline">WHAT'S HAPPENING</p>
        <h2>Explore Events</h2>
        <p>Discover events and book your tickets with ease.</p>

        <input
          type="text"
          placeholder="Search events by name or location"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {loading && <p>Loading events...</p>}
        {error && <p>{error}</p>}

        <div className="event-list">
          {filteredEvents.map(event => (
            <div className="event-card" key={event.id}>
              <div className="event-icon">🎟️</div>
              <h3>{event.name}</h3>
              <p>{event.description}</p>
              <p>📍 {event.location}</p>
              <p>📅 {new Date(event.eventDate).toLocaleString()}</p>
              <p>Available seats: {event.availableSeats}</p>
              <h3>₹{event.ticketPrice} <small>/ ticket</small></h3>

              <label htmlFor={`tickets-${event.id}`}>
                Number of tickets
              </label>

              <input
                id={`tickets-${event.id}`}
                type="number"
                min="1"
                max={event.availableSeats}
                value={ticketCounts[event.id] || 1}
                onChange={e => setTicketCounts({
                  ...ticketCounts,
                  [event.id]: e.target.value
                })}
              />

              <button
                onClick={() => handleBooking(event.id)}
                disabled={event.availableSeats < 1}
              >
                Book Tickets
              </button>
            </div>
          ))}
        </div>

        {!loading && filteredEvents.length === 0 &&
          <p>No matching events found.</p>}
        {bookingMessage && <p>{bookingMessage}</p>}
      </section>

      <section className="events" id="login">
        <p className="tagline">WELCOME TO EVENTRA</p>
        <h2>
          {loggedIn ? 'You are logged in!' :
            isRegister ? 'Create an Account' : 'Login to Your Account'}
        </h2>

        {!loggedIn ? (
          <>
            <form onSubmit={handleLogin} className="login-form">
              {isRegister && (
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              )}

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Enter your password (minimum 8 characters)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength="8"
                required
              />

              <button type="submit">
                {isRegister ? 'Register' : 'Login'}
              </button>
            </form>

            <button onClick={() => {
              setIsRegister(!isRegister);
              setLoginMessage('');
            }}>
              {isRegister ? 'Already registered? Login' :
                'New user? Register'}
            </button>
          </>
        ) : (
          <p>Welcome, {email}!</p>
        )}

        {loginMessage && <p>{loginMessage}</p>}
      </section>

      {loggedIn && (
        <section className="events" id="bookings">
          <p className="tagline">YOUR TICKETS</p>
          <h2>My Bookings</h2>
          <button onClick={loadBookings}>View My Bookings</button>

          {historyMessage && <p>{historyMessage}</p>}

          {bookings.map(booking => (
            <div className="event-card" key={booking.id}>
              <h3>{booking.event.name}</h3>
              <p>Booking ID: {booking.id}</p>
              <p>Tickets: {booking.ticketCount}</p>
              <p>Total: ₹{booking.totalPrice}</p>
              <p>
                Event date: {new Date(
                  booking.event.eventDate
                ).toLocaleString()}
              </p>
              <p>Status: {booking.status}</p>

              {booking.status === 'CONFIRMED' && (
                <button onClick={() => cancelBooking(booking.id)}>
                  Cancel Booking
                </button>
              )}
            </div>
          ))}

          {bookings.length === 0 &&
            <p>No bookings to display. Click View My Bookings.</p>}
        </section>
      )}

      {loggedIn && isAdmin && (
        <section className="events" id="admin">
          <p className="tagline">EVENT MANAGEMENT</p>
          <h2>Admin Dashboard</h2>

          <form className="login-form" onSubmit={handleEventSubmit}>
            <input
              placeholder="Event name"
              value={eventForm.name}
              onChange={e => setEventForm({
                ...eventForm, name: e.target.value
              })}
              required
            />

            <input
              placeholder="Description"
              value={eventForm.description}
              onChange={e => setEventForm({
                ...eventForm, description: e.target.value
              })}
            />

            <input
              placeholder="Location"
              value={eventForm.location}
              onChange={e => setEventForm({
                ...eventForm, location: e.target.value
              })}
              required
            />

            <label>Event date and time</label>
            <input
              type="datetime-local"
              value={eventForm.eventDate}
              onChange={e => setEventForm({
                ...eventForm, eventDate: e.target.value
              })}
              required
            />

            <input
              type="number"
              placeholder="Ticket price"
              min="0"
              value={eventForm.ticketPrice}
              onChange={e => setEventForm({
                ...eventForm, ticketPrice: e.target.value
              })}
              required
            />

            <input
              type="number"
              placeholder="Total seats"
              min="1"
              value={eventForm.totalSeats}
              onChange={e => setEventForm({
                ...eventForm, totalSeats: e.target.value
              })}
              required
            />

            <button type="submit">
              {editingId ? 'Update Event' : 'Create Event'}
            </button>

            {editingId && (
              <button type="button" onClick={resetEventForm}>
                Stop Editing
              </button>
            )}
          </form>

          {adminMessage && <p>{adminMessage}</p>}

          <h3>Manage Existing Events</h3>

          {events.map(event => (
            <div className="event-card" key={event.id}>
              <h3>{event.name}</h3>
              <p>Total seats: {event.totalSeats}</p>
              <p>Available seats: {event.availableSeats}</p>

              <button onClick={() => editEvent(event)}>Edit</button>
              <button onClick={() => deleteEvent(event.id)}>Delete</button>

              <input
                type="number"
                min="1"
                placeholder="New total seats"
                value={seatValues[event.id] || ''}
                onChange={e => setSeatValues({
                  ...seatValues, [event.id]: e.target.value
                })}
              />

              <button onClick={() => updateSeats(event.id)}>
                Update Seats
              </button>
            </div>
          ))}
        </section>
      )}

      <footer>© 2026 Eventra. All rights reserved.</footer>
    </div>
  );
}

export default App;
