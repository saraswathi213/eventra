package com.eventra.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.eventra.backend.entity.Event;

public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByEventDateAfterOrderByEventDateAsc(
            java.time.LocalDateTime currentDate
    );

    List<Event> findByNameContainingIgnoreCase(String name);
}