package com.example.Task.controller;

import com.example.Task.model.UserProfile;
import com.example.Task.payload.PincodeRequest;
import com.example.Task.payload.PincodeResponse;
import com.example.Task.service.UserProfileService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin
public class UserProfileController {

  private final UserProfileService userProfileService;
  private final RestTemplate restTemplate;

  public UserProfileController(UserProfileService userProfileService) {
    this.userProfileService = userProfileService;
    this.restTemplate = new RestTemplate();
  }

  @GetMapping("/usersinfo")
  public ResponseEntity<?> getProfileByUsername(@RequestParam String username) {
    Optional<UserProfile> profile = userProfileService.getProfileByUsername(username);
    if (profile.isPresent()) {
      return ResponseEntity.ok(profile.get());
    }
    return ResponseEntity.status(HttpStatus.NOT_FOUND)
        .body(Map.of("message", "Profile not found"));
  }

  @PostMapping("/usersinfo")
  public ResponseEntity<?> createProfile(@RequestBody UserProfile profile) {
    try {
      UserProfile savedProfile = userProfileService.createProfile(profile);
      return ResponseEntity.ok(savedProfile);
    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body(Map.of("message", "Failed to create profile: " + e.getMessage()));
    }
  }

  @PutMapping("/usersinfo/{id}")
  public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody UserProfile profile) {
    try {
      profile.setId(id);
      UserProfile updatedProfile = userProfileService.saveOrUpdateProfile(profile);
      return ResponseEntity.ok(updatedProfile);
    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body(Map.of("message", "Failed to update profile: " + e.getMessage()));
    }
  }

  @GetMapping("/admin/users")
  public ResponseEntity<?> getAllUsers() {
    try {
      List<UserProfile> users = userProfileService.getAllUsers();
      return ResponseEntity.ok(users);
    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body(Map.of("message", "Failed to fetch users: " + e.getMessage()));
    }
  }

  @GetMapping("/admin/users/{id}")
  public ResponseEntity<?> getUserById(@PathVariable Long id) {
    try {
      Optional<UserProfile> user = userProfileService.getProfileById(id);
      if (user.isPresent()) {
        return ResponseEntity.ok(user.get());
      }
      return ResponseEntity.status(HttpStatus.NOT_FOUND)
          .body(Map.of("message", "User not found"));
    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body(Map.of("message", "Failed to fetch user: " + e.getMessage()));
    }
  }

  @DeleteMapping("/admin/users/{id}")
  public ResponseEntity<?> deleteUser(@PathVariable Long id) {
    try {
      Optional<UserProfile> user = userProfileService.getProfileById(id);
      if (!user.isPresent()) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of("message", "User not found"));
      }
      userProfileService.deleteProfile(id);
      return ResponseEntity.ok(Map.of("message", "User deleted successfully", "success", true));
    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body(Map.of("message", "Failed to delete user: " + e.getMessage()));
    }
  }

  @PatchMapping("/admin/users/{id}/status")
  public ResponseEntity<?> updateUserStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> statusUpdate) {
    try {
      Boolean active = statusUpdate.get("active");
      if (active == null) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(Map.of("message", "Active status is required"));
      }
      UserProfile updatedUser = userProfileService.updateUserStatus(id, active);
      return ResponseEntity.ok(updatedUser);
    } catch (RuntimeException e) {
      return ResponseEntity.status(HttpStatus.NOT_FOUND)
          .body(Map.of("message", e.getMessage()));
    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body(Map.of("message", "Failed to update user status: " + e.getMessage()));
    }
  }

  @PostMapping("/postalpincode")
  public ResponseEntity<?> fetchCityStateFromPincode(@RequestBody PincodeRequest request) {
    try {
      String url = "https://api.postalpincode.in/pincode/" + request.getPincode();
      Map<String, Object>[] response = restTemplate.getForObject(url, Map[].class);

      if (response != null && response.length > 0) {
        Map<String, Object> data = response[0];
        String status = (String) data.get("Status");

        if ("Success".equals(status)) {
          List<Map<String, String>> postOffices = (List<Map<String, String>>) data.get("PostOffice");
          if (postOffices != null && !postOffices.isEmpty()) {
            Map<String, String> postOffice = postOffices.get(0);
            String city = postOffice.get("District");
            String state = postOffice.get("State");
            return ResponseEntity.ok(new PincodeResponse(city, state));
          }
        }
      }

      return ResponseEntity.status(HttpStatus.NOT_FOUND)
          .body(Map.of("message", "Invalid pincode or data not found"));

    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body(Map.of("message", "Failed to fetch pincode data: " + e.getMessage()));
    }
  }
}
