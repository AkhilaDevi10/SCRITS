package com.scitrs.controller;

import com.scitrs.model.Role;
import com.scitrs.model.User;
import com.scitrs.repository.UserRepository;
import com.scitrs.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");
        String fullName = body.getOrDefault("fullName", "").trim();

        if (fullName.isEmpty() || email.isEmpty() || password.length() < 6) {
            throw new IllegalArgumentException("Full name, valid email, and password (min 6 chars) are required.");
        }
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setPhone(body.getOrDefault("phone", ""));
        user.setAddress(body.getOrDefault("address", ""));
        user.setWard(body.getOrDefault("ward", ""));
        user.setRole(Role.CITIZEN);
        user = userRepository.save(user);

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name(), user.getFullName());
        return ResponseEntity.ok(Map.of("token", token, "user", sanitizeUser(user)));
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name(), user.getFullName());
        return ResponseEntity.ok(Map.of("token", token, "user", sanitizeUser(user)));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getProfile(@AuthenticationPrincipal User user) {
        if (user == null) {
            throw new SecurityException("Authentication required.");
        }
        return ResponseEntity.ok(sanitizeUser(user));
    }

    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(@AuthenticationPrincipal User currentUser,
                                                             @RequestBody Map<String, String> body) {
        if (currentUser == null) throw new SecurityException("Authentication required.");

        if (body.containsKey("fullName") && !body.get("fullName").isBlank()) {
            currentUser.setFullName(body.get("fullName").trim());
        }
        if (body.containsKey("phone")) currentUser.setPhone(body.get("phone").trim());
        if (body.containsKey("address")) currentUser.setAddress(body.get("address").trim());
        if (body.containsKey("ward")) currentUser.setWard(body.get("ward").trim());
        if (body.containsKey("newPassword") && !body.get("newPassword").isBlank()) {
            if (body.get("newPassword").length() < 6) {
                throw new IllegalArgumentException("New password must be at least 6 characters.");
            }
            currentUser.setPassword(passwordEncoder.encode(body.get("newPassword")));
        }

        User saved = userRepository.save(currentUser);
        return ResponseEntity.ok(sanitizeUser(saved));
    }

    public static Map<String, Object> sanitizeUser(User u) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", u.getId());
        map.put("fullName", u.getFullName());
        map.put("email", u.getEmail());
        map.put("phone", u.getPhone() != null ? u.getPhone() : "");
        map.put("address", u.getAddress() != null ? u.getAddress() : "");
        map.put("ward", u.getWard() != null ? u.getWard() : "");
        map.put("department", u.getDepartment() != null ? u.getDepartment() : "");
        map.put("role", u.getRole().name());
        map.put("createdAt", u.getCreatedAt());
        return map;
    }
}
