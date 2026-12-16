package com.floodveya.config;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class FrontendOriginTest {
    @Test void allowsOnlyTwoExplicitOriginsDuringMigration() {
        var origins = new FrontendOrigin("https://hydrogrid-response.vercel.app",
                "https://floodveya-response.vercel.app");
        assertArrayEquals(new String[]{"https://hydrogrid-response.vercel.app",
                "https://floodveya-response.vercel.app"}, origins.allowedOrigins());
        assertTrue(origins.matches("https://floodveya-response.vercel.app"));
        assertTrue(origins.matches("https://hydrogrid-response.vercel.app"));
        assertFalse(origins.matches("https://floodveya-response.vercel.app.evil.example"));
        assertFalse(origins.matches("http://floodveya-response.vercel.app"));
        assertFalse(origins.matches(null));
        assertFalse(origins.matches("https://evil.example"));
    }

    @Test void emptyAndDuplicateOriginsAreHandled() {
        var origin = "https://floodveya-response.vercel.app";
        assertEquals(0, new FrontendOrigin("", "").allowedOrigins().length);
        assertArrayEquals(new String[]{origin}, new FrontendOrigin(origin, origin).allowedOrigins());
        assertArrayEquals(new String[]{origin}, new FrontendOrigin("", origin).allowedOrigins());
    }

    @Test void invalidOriginsAreRejected() {
        for (String invalid : new String[]{"*", "http://example.com", "https://example.com/path",
                "https://example.com:8443", "https://example.com,https://other.com", "https://user@example.com"}) {
            assertThrows(IllegalArgumentException.class, () -> new FrontendOrigin("", invalid));
        }
    }
}
