package com.airline.airline_booking_system.user.repository;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.airline.airline_booking_system.user.entity.Users;

public interface UserRepository extends JpaRepository<Users, String> {
    boolean existsByEmailIgnoreCase(String email);

    Optional<Users> findByEmailIgnoreCase(String email);

    Page<Users> findAllByStatus(Users.UserStatus status, Pageable pageable);

    @Query(value = """
            select u from Users u
             where (:status is null or u.status = :status)
               and (:role is null or exists (
                   select ur.id from UserRoles ur
                    where ur.user = u and ur.role.name = :role
               ))
            """,
            countQuery = """
            select count(u) from Users u
             where (:status is null or u.status = :status)
               and (:role is null or exists (
                   select ur.id from UserRoles ur
                    where ur.user = u and ur.role.name = :role
               ))
            """)
    Page<Users> findAllFiltered(@Param("status") Users.UserStatus status,
            @Param("role") String role, Pageable pageable);
}
