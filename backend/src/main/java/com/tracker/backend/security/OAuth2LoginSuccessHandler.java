package com.tracker.backend.security;

import com.tracker.backend.config.AppProperties;
import com.tracker.backend.entity.User;
import com.tracker.backend.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

/** After Google login: find/create the user (seeding 16 rows if new), issue a JWT, redirect to the SPA. */
@Component
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    private final AuthService authService;
    private final JwtService jwtService;
    private final AppProperties props;

    public OAuth2LoginSuccessHandler(AuthService authService, JwtService jwtService, AppProperties props) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.props = props;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User principal = (OAuth2User) authentication.getPrincipal();
        String email = principal.getAttribute("email");
        String name = principal.getAttribute("name");
        Boolean verified = principal.getAttribute("email_verified");

        String target;
        if (email == null || email.isBlank() || Boolean.FALSE.equals(verified)) {
            target = failureUrl();
        } else {
            User user = authService.findOrCreateGoogleUser(email, name);
            target = UriComponentsBuilder.fromUriString(props.frontendUrl())
                    .path("/dashboard")
                    .queryParam("token", jwtService.generateToken(user))
                    .build().toUriString();
        }

        // The JWT is the session from here on; drop the temporary OAuth2 session.
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        response.sendRedirect(target);
    }

    String failureUrl() {
        return UriComponentsBuilder.fromUriString(props.frontendUrl())
                .path("/login").queryParam("error", "oauth_failed").build().toUriString();
    }
}
