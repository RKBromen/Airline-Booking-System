package com.airline.airline_booking_system.auth.controller;

import com.airline.airline_booking_system.auth.config.RefreshCookieFactory;
import com.airline.airline_booking_system.auth.dto.AuthSession;
import com.airline.airline_booking_system.auth.dto.OAuthExchangeRequest;
import com.airline.airline_booking_system.auth.service.OAuth2Service;
import com.airline.airline_booking_system.user.dto.LoginRequest;
import com.airline.airline_booking_system.user.dto.LoginResponse;
import com.airline.airline_booking_system.user.repository.UserRepository;
import com.airline.airline_booking_system.user.repository.UserRoleRepository;
import com.airline.airline_booking_system.user.service.AuthenticationService;
import com.airline.airline_booking_system.user.service.RegistrationService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.web.csrf.CsrfToken;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthControllerCookieTest {
    @Test
    void loginExchangeAndRefreshPreserveCsrfAlongsideRefreshCookie() {
        var authentication = mock(AuthenticationService.class);
        var oauth = mock(OAuth2Service.class);
        var cookies = mock(RefreshCookieFactory.class);
        var session = new AuthSession(new LoginResponse("access", "Bearer", 3600, "user", "admin@example.com",
                List.of("ADMIN")), "refresh");
        when(cookies.issue("refresh")).thenReturn(ResponseCookie.from("refresh_token", "refresh").httpOnly(true).build());
        when(authentication.login(any())).thenReturn(session);
        when(authentication.refresh("old-refresh")).thenReturn(session);
        when(oauth.exchange("code")).thenReturn(session);
        var controller = new AuthController(mock(RegistrationService.class), authentication, oauth, cookies,
                mock(UserRepository.class), mock(UserRoleRepository.class));
        for (String operation : List.of("login", "exchange", "refresh")) {
            var response = new MockHttpServletResponse();
            response.addHeader(HttpHeaders.SET_COOKIE, "XSRF-TOKEN=csrf; Path=/");
            var csrf = mock(CsrfToken.class);
            when(csrf.getToken()).thenReturn("csrf");
            var result = switch (operation) {
                case "login" -> controller.login(new LoginRequest("admin@example.com", "password"), csrf, response);
                case "exchange" -> controller.exchangeOAuthCode(new OAuthExchangeRequest("code"), csrf, response);
                default -> controller.refresh("old-refresh", response);
            };
            assertEquals(2, response.getHeaders(HttpHeaders.SET_COOKIE).size());
            assertTrue(response.getHeaders(HttpHeaders.SET_COOKIE).stream().anyMatch(value -> value.startsWith("XSRF-TOKEN=")));
            assertTrue(response.getHeaders(HttpHeaders.SET_COOKIE).stream().anyMatch(value -> value.startsWith("refresh_token=")));
            assertNull(result.getHeaders().get(HttpHeaders.SET_COOKIE));
        }
    }
}
