package com.tracker.backend.config;

import java.time.ZoneId;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
        @DefaultValue("http://localhost:5173") String frontendUrl,
        @DefaultValue("UTC") String timezone,
        @DefaultValue("50") int streakThresholdPercent,
        Jwt jwt) {

    public record Jwt(String secret, @DefaultValue("7") int expirationDays) {}

    public ZoneId zone() {
        return ZoneId.of(timezone);
    }
}
