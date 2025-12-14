package com.example.Task.service;

import com.example.Task.model.User;
import com.example.Task.model.UserProfile;
import com.example.Task.repository.UserRepository;
import com.example.Task.repository.UserProfileRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository repo;
    private final UserProfileRepository userProfileRepository;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public UserService(UserRepository repo, UserProfileRepository userProfileRepository) {
        this.repo = repo;
        this.userProfileRepository = userProfileRepository;
    }

    @Transactional
    public User saveUser(String name, String username, String password) {
        // Create and save user
        User user = User.builder()
                .name(name)
                .username(username)
                .password(encoder.encode(password))
                .role("USER")
                .active(true)
                .build();
        User savedUser = repo.save(user);

        // Create and save user profile automatically
        String[] nameParts = name.trim().split(" ", 2);
        String firstName = nameParts.length > 0 ? nameParts[0] : "";
        String lastName = nameParts.length > 1 ? nameParts[1] : "";

        UserProfile userProfile = UserProfile.builder()
                .userId(savedUser.getId())
                .username(username)
                .firstName(firstName)
                .lastName(lastName)
                .role("USER")
                .active(true)
                .build();
        userProfileRepository.save(userProfile);

        return savedUser;
    }

    public Optional<User> validateUser(String username, String password) {
        Optional<User> u = repo.findByUsername(username);

        if (u.isPresent() && encoder.matches(password, u.get().getPassword())) {
            return u;
        }

        return Optional.empty();
    }

    public boolean usernameExists(String username) {
        return repo.findByUsername(username).isPresent();
    }

    @Transactional
    public void setActive(String username, boolean active) {
        repo.findByUsername(username).ifPresent(user -> {
            user.setActive(active);
            repo.save(user);
        });

        userProfileRepository.findByUsername(username).ifPresent(profile -> {
            profile.setActive(active);
            userProfileRepository.save(profile);
        });
    }

    @Transactional
    public void syncNameFromProfile(String username, String firstName, String lastName) {
        repo.findByUsername(username).ifPresent(user -> {
            String fullName = (firstName + " " + (lastName != null ? lastName : "")).trim();
            user.setName(fullName);
            repo.save(user);
        });
    }

}
