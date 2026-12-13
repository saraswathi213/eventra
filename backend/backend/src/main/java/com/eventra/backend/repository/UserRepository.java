
package com.eventra.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.eventra.backend.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    boolean existsByEmail(String email);
}

