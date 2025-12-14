package com.example.Task.payload;

public record ValidateCaptchaRequest(String username, String captchaId, String captchaText) {}