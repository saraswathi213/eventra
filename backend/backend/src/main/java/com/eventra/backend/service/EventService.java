
package com.eventra.backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.eventra.backend.entity.Event;
import com.eventra.backend.repository.EventRepository;

@Service
public class EventService {

    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    // Create event
    public Event createEvent(Event event) {

        if (event.getName() == null || event.getName().isBlank())
            throw new IllegalArgumentException("Event name is required");

        if (event.getLocation() == null || event.getLocation().isBlank())
            throw new IllegalArgumentException("Event location is required");

        if (event.getEventDate() == null ||
                !event.getEventDate().isAfter(LocalDateTime.now()))
            throw new IllegalArgumentException("Event date must be in the future");

        if (event.getTicketPrice() < 0)
            throw new IllegalArgumentException("Ticket price cannot be negative");

        if (event.getTotalSeats() < 1)
            throw new IllegalArgumentException("At least one seat is required");

        event.setAvailableSeats(event.getTotalSeats());

        return eventRepository.save(event);
    }

    // Get upcoming events
    public List<Event> getUpcomingEvents() {
        return eventRepository.findByEventDateAfterOrderByEventDateAsc(
                LocalDateTime.now());
    }

    // Search events
    public List<Event> searchEvents(String name) {
        return eventRepository.findByNameContainingIgnoreCase(name);
    }

    // Update event
    public Event updateEvent(Long id, Event updatedEvent) {

        Event event = eventRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Event not found"));

        event.setName(updatedEvent.getName());
        event.setDescription(updatedEvent.getDescription());
        event.setLocation(updatedEvent.getLocation());
        event.setEventDate(updatedEvent.getEventDate());
        event.setTicketPrice(updatedEvent.getTicketPrice());

        return eventRepository.save(event);
    }

    // Delete event
    public void deleteEvent(Long id) {

        Event event = eventRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Event not found"));

        eventRepository.delete(event);
    }

    // Manage event seats
    public Event updateSeats(Long eventId, int newTotalSeats) {

        if (newTotalSeats < 1) {
            throw new IllegalArgumentException(
                    "Total seats must be at least 1");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Event not found"));

        int bookedSeats = event.getTotalSeats()
                - event.getAvailableSeats();

        if (newTotalSeats < bookedSeats) {
            throw new IllegalArgumentException(
                    "Cannot reduce seats below booked seats");
        }

        event.setTotalSeats(newTotalSeats);
        event.setAvailableSeats(newTotalSeats - bookedSeats);

        return eventRepository.save(event);
    }
}
