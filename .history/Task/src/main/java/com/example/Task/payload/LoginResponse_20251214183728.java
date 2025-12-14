package com.example.Task.payload;

public record LoginResponse(boolean success, String message, String role, String name, String username, Integer id) {
}
