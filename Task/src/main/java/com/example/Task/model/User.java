package com.example.Task.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    public static final String ROLE_ADMIN = "ADMIN";
    public static final String ROLE_USER = "USER";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "name cannot be blank")
    @Size(min = 2, max = 50, message = "Name must be between 2 and 50 characters")
    @Column(nullable = false, length = 50)
    private String name;

    @NotBlank(message = "Username cannot be blank")
    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @NotBlank(message = "Password cannot be blank")
    @Size(min = 3, message = "Password must be at least 3 characters long")
    @Column(nullable = false, length = 255)
    private String password;

    @Builder.Default
    @Column(nullable = false, length = 20)
    private String role = ROLE_USER; // "ADMIN" or "USER"

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PreUpdate
    private void normalize() {
        if (name != null) {
            name = name.trim();
        }
        if (username != null) {
            username = username.trim();
        }
        if (role == null || role.isBlank()) {
            role = ROLE_USER;
        }
    }

    @PrePersist
    private void onCreate() {
        // Set registration timestamp only when inserting new row
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        // Also normalize on create
        normalize();
    }
}
