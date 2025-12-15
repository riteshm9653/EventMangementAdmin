package com.example.Task.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDate;
import java.time.Period;

@Entity
@Table(name = "user_profile")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProfile {

  public static final String ROLE_ADMIN = "ADMIN";
  public static final String ROLE_USER = "USER";

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "user_id", nullable = false, unique = true)
  private Long userId;

  @NotBlank(message = "Username cannot be blank")
  @Column(nullable = false, unique = true, length = 50)
  private String username;

  @NotBlank(message = "First name cannot be blank")
  @Size(min = 1, max = 50, message = "First name must be between 1 and 50 characters")
  @Column(name = "first_name", nullable = false, length = 50)
  private String firstName;

  @Column(name = "middle_name", length = 50)
  private String middleName;

  @Column(name = "last_name", length = 50)
  private String lastName;

  @Column(name = "dob")
  private LocalDate dob;

  @Column(name = "gender", length = 10)
  private String gender;

  @Pattern(regexp = "^[0-9]{10}$", message = "Mobile number must be exactly 10 digits")
  @Column(name = "mobile_no", length = 10)
  private String mobileNo;

  @Builder.Default
  @Column(name = "country_code", length = 5)
  private String countryCode = "+91";

  @Column(name = "pincode", length = 6)
  private String pincode;

  @Column(name = "address1", length = 255)
  private String address1;

  @Column(name = "address2", length = 255)
  private String address2;

  @Column(name = "city", length = 100)
  private String city;

  @Column(name = "state", length = 100)
  private String state;

  @Builder.Default
  @Column(name = "role", nullable = false, length = 20)
  private String role = ROLE_USER;

  @Builder.Default
  @Column(name = "active", nullable = false)
  private Boolean active = true;

  @PrePersist
  @PreUpdate
  private void normalize() {
    if (username != null) {
      username = username.trim();
    }
    if (firstName != null) {
      firstName = firstName.trim();
    }
    if (middleName != null) {
      middleName = middleName.trim();
    }
    if (lastName != null) {
      lastName = lastName.trim();
    }
    if (role == null || role.isBlank()) {
      role = ROLE_USER;
    }
    if (active == null) {
      active = true;
    }
    if (countryCode == null || countryCode.isBlank()) {
      countryCode = "+91";
    }
  }

  @Transient
  public Integer getAge() {
    if (dob == null) {
      return null;
    }
    return Period.between(dob, LocalDate.now()).getYears();
  }

  public boolean isAgeValid() {
    Integer age = getAge();
    return age != null && age >= 15;
  }
}
