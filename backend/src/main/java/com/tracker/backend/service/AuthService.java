package com.tracker.backend.service;

import com.tracker.backend.dto.AuthResponse;
import com.tracker.backend.dto.LoginRequest;
import com.tracker.backend.dto.SignupRequest;
import com.tracker.backend.entity.AuthProvider;
import com.tracker.backend.entity.Commitment;
import com.tracker.backend.entity.User;
import com.tracker.backend.exception.ApiException;
import com.tracker.backend.repository.CommitmentRepository;
import com.tracker.backend.repository.UserRepository;
import com.tracker.backend.security.JwtService;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    /** {timeSlot, activity}. The last three are the empty custom slots. */
    private static final String[][] DEFAULT_SCHEDULE = {
            {"6:00 AM – 6:30 AM", "Wake up & hydrate"},
            {"6:30 AM – 7:30 AM", "Exercise & shower"},
            {"7:30 AM – 8:30 AM", "Breakfast & daily planning"},
            {"8:30 AM – 11:30 AM", "Deep work block 1"},
            {"11:30 AM – 12:30 PM", "Admin & communication"},
            {"12:30 PM – 1:30 PM", "Lunch & mental reset"},
            {"1:30 PM – 4:00 PM", "Deep work block 2"},
            {"4:00 PM – 5:00 PM", "Wrap-up & lighter tasks"},
            {"5:00 PM – 7:00 PM", "Personal time & hobbies"},
            {"7:00 PM – 8:00 PM", "Dinner"},
            {"8:00 PM – 9:00 PM", "Tomorrow's prep & reflection"},
            {"9:00 PM – 10:00 PM", "Wind down"},
            {"10:00 PM – 6:00 AM", "Sleep"},
            {"", ""},
            {"", ""},
            {"", ""}
    };

    private final UserRepository userRepository;
    private final CommitmentRepository commitmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, CommitmentRepository commitmentRepository,
                       PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.commitmentRepository = commitmentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse signup(SignupRequest req) {
        String email = normalize(req.email());
        if (userRepository.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        User user = new User();
        user.setEmail(email);
        user.setFullName(req.fullName().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setProvider(AuthProvider.LOCAL);
        user = userRepository.save(user);
        seedDefaultCommitments(user);
        return new AuthResponse(jwtService.generateToken(user), user.getEmail(), user.getFullName());
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(normalize(req.email()))
                .filter(u -> u.getPasswordHash() != null
                        && passwordEncoder.matches(req.password(), u.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        return new AuthResponse(jwtService.generateToken(user), user.getEmail(), user.getFullName());
    }

    /** Used by the Google OAuth2 success handler. Seeds the 16 default rows for brand-new users. */
    @Transactional
    public User findOrCreateGoogleUser(String email, String fullName) {
        String normalized = normalize(email);
        return userRepository.findByEmail(normalized).orElseGet(() -> {
            User user = new User();
            user.setEmail(normalized);
            user.setFullName(fullName == null || fullName.isBlank() ? normalized : fullName.trim());
            user.setProvider(AuthProvider.GOOGLE);
            user = userRepository.save(user);
            seedDefaultCommitments(user);
            return user;
        });
    }

    /** Inserts the 16 default commitments (13 scheduled + 3 empty custom slots), sortOrder 1..16. */
    @Transactional
    public List<Commitment> seedDefaultCommitments(User user) {
        List<Commitment> rows = new ArrayList<>(DEFAULT_SCHEDULE.length);
        for (int i = 0; i < DEFAULT_SCHEDULE.length; i++) {
            Commitment c = new Commitment();
            c.setUser(user);
            c.setTimeSlot(DEFAULT_SCHEDULE[i][0]);
            c.setActivity(DEFAULT_SCHEDULE[i][1]);
            c.setSortOrder(i + 1);
            c.setIsActive(true);
            rows.add(c);
        }
        return commitmentRepository.saveAll(rows);
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
