package com.evpoint.backend.service;

import com.evpoint.backend.dto.ApiResponse;
import com.evpoint.backend.dto.AuthResponse;
import com.evpoint.backend.dto.ForgotPasswordRequest;
import com.evpoint.backend.dto.LoginRequest;
import com.evpoint.backend.dto.RegisterRequest;
import com.evpoint.backend.dto.UserSummary;
import com.evpoint.backend.entity.Role;
import com.evpoint.backend.entity.User;
import com.evpoint.backend.exception.BadRequestException;
import com.evpoint.backend.exception.DuplicateEmailException;
import com.evpoint.backend.exception.InvalidCredentialsException;
import com.evpoint.backend.repository.UserRepository;
import com.evpoint.backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    @Transactional
    public ApiResponse<Void> registerUser(RegisterRequest request) {
        String email = normalizeEmail(request.getEmail());

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match");
        }

        if (userRepository.existsByEmail(email)) {
            throw new DuplicateEmailException("Email is already registered");
        }

        User user = User.builder()
                .fullName(request.getFullName().trim())
                .email(email)
                .phoneNumber(request.getPhoneNumber().trim())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .build();

        userRepository.save(user);

        return ApiResponse.success("User registered successfully");
    }

    @Transactional(readOnly = true)
    public AuthResponse loginUser(LoginRequest request) {
        String email = normalizeEmail(request.getEmail());

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );
        } catch (BadCredentialsException ex) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        String token = jwtUtil.generateToken(user);

        return AuthResponse.builder()
                .success(true)
                .message("Login successful")
                .token(token)
                .user(toSummary(user))
                .build();
    }

    public ApiResponse<Void> forgotPassword(ForgotPasswordRequest request) {
        return ApiResponse.success("Password reset link would be sent to the registered email");
    }

    private String normalizeEmail(String email) {
        return email.toLowerCase().trim();
    }

    private UserSummary toSummary(User user) {
        return UserSummary.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .build();
    }
}
