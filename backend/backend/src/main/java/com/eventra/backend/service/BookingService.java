package com.eventra.backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.eventra.backend.entity.Booking;
import com.eventra.backend.entity.Event;
import com.eventra.backend.entity.User;
import com.eventra.backend.repository.BookingRepository;
import com.eventra.backend.repository.EventRepository;
import com.eventra.backend.repository.UserRepository;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    public BookingService(BookingRepository bookingRepository,
                          EventRepository eventRepository,
                          UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Booking bookTickets(String email, Long eventId, int ticketCount) {

        if (ticketCount < 1) {
            throw new IllegalArgumentException(
                    "Ticket count must be at least 1");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Event not found"));

        if (!event.getEventDate().isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "Cannot book tickets for past events");
        }

        if (ticketCount > event.getAvailableSeats()) {
            throw new IllegalArgumentException(
                    "Not enough seats available");
        }

        double totalPrice = event.getTicketPrice() * ticketCount;

        event.setAvailableSeats(
                event.getAvailableSeats() - ticketCount);

        eventRepository.save(event);

        Booking booking = new Booking(
                user, event, ticketCount, totalPrice);

        return bookingRepository.save(booking);
    }

    public List<Booking> getUserBookings(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        return bookingRepository.findByUserId(user.getId());
    }

    @Transactional
    public void cancelBooking(Long bookingId, String email) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Booking not found"));

        if (!booking.getUser().getEmail().equals(email)) {
            throw new IllegalArgumentException(
                    "You cannot cancel another user's booking");
        }

        if (!booking.getStatus().equals("CONFIRMED")) {
            throw new IllegalArgumentException(
                    "Booking is already cancelled");
        }

        if (!booking.getEvent().getEventDate()
                .isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "Cannot cancel after the event starts");
        }

        Event event = booking.getEvent();

        event.setAvailableSeats(
                event.getAvailableSeats() + booking.getTicketCount());

        eventRepository.save(event);

        booking.setStatus("CANCELLED");

        bookingRepository.save(booking);
    }
}