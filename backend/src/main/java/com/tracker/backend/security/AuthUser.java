package com.tracker.backend.security;

import java.util.UUID;

/** Principal placed in the SecurityContext for JWT-authenticated requests. */
public record AuthUser(UUID id, String email) {}
