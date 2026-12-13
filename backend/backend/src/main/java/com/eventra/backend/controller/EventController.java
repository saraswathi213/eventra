
package com.eventra.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.eventra.backend.entity.Event;
import com.eventra.backend.service.EventService;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    // Create event
    @PostMapping
    public ResponseEntity<Event> createEvent(@RequestBody Event event) {

        Event createdEvent = eventService.createEvent(event);

        return ResponseEntity.status(HttpStatus.CREATED).body(createdEvent);
    }

    // Get upcoming events
    @GetMapping
    public ResponseEntity<List<Event>> getUpcomingEvents() {
        return ResponseEntity.ok(eventService.getUpcomingEvents());
    }

    // Search events
    @GetMapping("/search")
    public ResponseEntity<List<Event>> searchEvents(
            @RequestParam String name) {

        return ResponseEntity.ok(eventService.searchEvents(name));
    }

    // Update event
    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(
            @PathVariable Long id,
            @RequestBody Event event) {

        return ResponseEntity.ok(eventService.updateEvent(id, event));
    }

    // Delete event
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteEvent(@PathVariable Long id) {

        eventService.deleteEvent(id);

        return ResponseEntity.ok("Event deleted successfully");
    }

    // Manage event seats
    @PutMapping("/{id}/seats")
    public ResponseEntity<Event> updateSeats(
            @PathVariable Long id,
            @RequestParam int totalSeats) {

        return ResponseEntity.ok(
                eventService.updateSeats(id, totalSeats));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleInvalidEvent(
            IllegalArgumentException exception) {

        return ResponseEntity.badRequest().body(exception.getMessage());
    }
}
