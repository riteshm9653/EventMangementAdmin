package com.example.Task.service;

import com.example.Task.model.UserProfile;
import com.example.Task.repository.UserProfileRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserProfileService {

  private final UserProfileRepository userProfileRepository;
  private final UserService userService;

  public UserProfileService(UserProfileRepository userProfileRepository, UserService userService) {
    this.userProfileRepository = userProfileRepository;
    this.userService = userService;
  }

  public Optional<UserProfile> getProfileByUsername(String username) {
    return userProfileRepository.findByUsername(username);
  }

  public UserProfile saveOrUpdateProfile(UserProfile profile) {
    UserProfile saved = userProfileRepository.save(profile);
    // Sync name to users table
    userService.syncNameFromProfile(saved.getUsername(), saved.getFirstName(), saved.getLastName());
    return saved;
  }

  public UserProfile createProfile(UserProfile profile) {
    return userProfileRepository.save(profile);
  }

  public Optional<UserProfile> getProfileByUserId(Long userId) {
    return userProfileRepository.findByUserId(userId);
  }

  public List<UserProfile> getAllUsers() {
    return userProfileRepository.findAll();
  }

  public Optional<UserProfile> getProfileById(Long id) {
    return userProfileRepository.findById(id);
  }

  public void deleteProfile(Long id) {
    userProfileRepository.deleteById(id);
  }

  public UserProfile updateUserStatus(Long id, boolean active) {
    Optional<UserProfile> profileOpt = userProfileRepository.findById(id);
    if (profileOpt.isPresent()) {
      UserProfile profile = profileOpt.get();
      // Use UserService.setActive to sync both users and user_profile tables
      userService.setActive(profile.getUsername(), active);
      // Reload from DB to get updated state
      return userProfileRepository.findById(id)
          .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }
    throw new RuntimeException("User not found with id: " + id);
  }
}
