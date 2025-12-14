package com.example.Task.controller;

import com.example.Task.model.User;
import com.example.Task.payload.*;
import com.example.Task.service.CaptchaService;
import com.example.Task.service.UserService;

import java.util.Optional;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin
public class AuthController {

    private final CaptchaService captchaService;
    private final UserService userService;

    public AuthController(CaptchaService captchaService, UserService userService) {
        this.captchaService = captchaService;
        this.userService = userService;
    }

    @GetMapping("/check-username")
    public CheckUsernameResponse checkUsername(@RequestParam String username) {
        boolean exists = userService.usernameExists(username);
        String message = exists ? "Username found" : "Username not found";
        return new CheckUsernameResponse(exists, message);
    }

    @GetMapping("/generate-captcha")
    public CaptchaResponse generateCaptcha() {
        String captchaId = captchaService.generateCaptchaId();
        String code = captchaService.getCaptchaCode(captchaId);
        String image = captchaService.generateCaptchaImage(code);
        return new CaptchaResponse(captchaId, image);
    }

    @PostMapping("/validate-captcha")
    public LoginResponse validateCaptcha(@RequestBody ValidateCaptchaRequest req) {
        boolean ok = captchaService.validateCaptcha(req.captchaId(), req.captchaText());
        if (ok)
            return new LoginResponse(true, "Captcha Valid", null, null, null, null);

        return new LoginResponse(false, "Invalid Captcha", null, null, null, null);
    }

    @PostMapping("/register")
    public LoginResponse register(@RequestBody RegisterRequest req) {
        try {
            // Check if username already exists
            if (userService.usernameExists(req.username())) {
                return new LoginResponse(false, "Username already exists. Please choose a different username.", null,
                        null, null, null);
            }

            User savedUser = userService.saveUser(req.name(), req.username(), req.password());
            return new LoginResponse(true, "User registered successfully", "USER", req.name(), req.username(),
                    savedUser.getId());
        } catch (Exception e) {
            return new LoginResponse(false, "Registration failed: " + e.getMessage(), null, null, null, null);
        }
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest req) {
        System.out.println("Login attempt for username: " + req.username());

        Optional<User> u = userService.validateUser(req.username(), req.password());

        if (u.isPresent()) {
            User user = u.get();
            System.out.println("User found: " + user.getUsername() + ", Role: " + user.getRole());

            // Check if user profile is active (from user_profile table, not users table)
            boolean isActive = userService.isUserProfileActive(user.getUsername());
            System.out.println("User profile active status: " + isActive);

            if (!isActive) {
                System.out.println("User profile for " + user.getUsername() + " is inactive. Rejecting login.");
                return new LoginResponse(false,
                        "Your account is inactive. Please contact the administrator to activate your account.",
                        null, null, null, null);
            }

            System.out.println("Login successful for: " + user.getUsername());
            return new LoginResponse(true, "Login Successful", user.getRole(), user.getName(), user.getUsername(),
                    user.getId());
        }
        System.out.println("Invalid credentials for username: " + req.username());

        return new LoginResponse(false, "Invalid username or password", null, null, null, null);
    }
}
