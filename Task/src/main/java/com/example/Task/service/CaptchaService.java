package com.example.Task.service;

import org.apache.commons.lang3.RandomStringUtils;
import org.springframework.stereotype.Service;

import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import javax.imageio.ImageIO;

@Service
public class CaptchaService {

    private Map<String, String> captchaStore = new ConcurrentHashMap<>();

    public String generateCaptchaId() {
        String captchaId = UUID.randomUUID().toString();
        String code = RandomStringUtils.randomAlphanumeric(6).toUpperCase();
        captchaStore.put(captchaId, code);
        return captchaId;
    }

    public String getCaptchaCode(String captchaId) {
        return captchaStore.get(captchaId);
    }

    public String generateCaptchaImage(String code) {
        try {
            int width = 200, height = 60;
            BufferedImage img = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = img.createGraphics();
            g.setColor(Color.WHITE);
            g.fillRect(0, 0, width, height);
            g.setFont(new Font("Arial", Font.BOLD, 32));
            g.setColor(Color.BLACK);
            g.drawString(code, 40, 40);
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(img, "png", baos);
            return Base64.getEncoder().encodeToString(baos.toByteArray());

        } catch (Exception e) {
            throw new RuntimeException("Captcha image creation failed");
        }
    }

    public boolean validateCaptcha(String captchaId, String userInput) {
        String real = captchaStore.get(captchaId);

        if (real != null && real.equalsIgnoreCase(userInput)) {
            captchaStore.remove(captchaId);
            return true;
        }
        return false;
    }
}
