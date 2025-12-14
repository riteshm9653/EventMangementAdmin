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

    public void saveUser(String name, String username, String password) {
        User user = User.builder()
                .name(name)
                .username(username)
                .password(encoder.encode(password))
                .role("USER")
                .build();
        repo.save(user);
    }

    public Optional<User> validateUser(String username, String password) {
        Optional<User> u = repo.findByUsername(username);

        if (encoder.matches(password, u.get().getPassword()) && u.isPresent())
            return u;

        return Optional.empty();
    }

}
