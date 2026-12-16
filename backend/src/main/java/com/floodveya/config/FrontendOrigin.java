/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║              ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗              ║
 *  ║              ████╗ ████║██╔══██╗████╗  ██║██║   ██║              ║
 *  ║              ██╔████╔██║███████║██╔██╗ ██║██║   ██║              ║
 *  ║              ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║              ║
 *  ║              ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝              ║
 *  ║              ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝               ║
 *  ║                                                                  ║
 *  ║                            FLOODVEYA                             ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR     : Manu Bharadwaj                                     ║
 *  ║  GITHUB     : https://github.com/Manu577228                      ║
 *  ║  YOUTUBE    : https://www.youtube.com/@code-with-Bharadwaj       ║
 *  ║  PORTFOLIO  : https://manu-bharadwaj-portfolio.vercel.app/       ║
 *  ║  DEPLOYMENT : https://floodveya-response.vercel.app/             ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

package com.floodveya.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.util.Locale;

@Component
public final class FrontendOrigin {
    private final String[] origins;

    FrontendOrigin(@Value("${floodveya.frontend-origin}") String configured,
                   @Value("${floodveya.additional-frontend-origin:}") String additional) {
        String primary = validate(configured);
        String secondary = validate(additional);
        if (primary.isEmpty()) origins = secondary.isEmpty() ? new String[0] : new String[]{secondary};
        else if (secondary.isEmpty() || primary.equals(secondary)) origins = new String[]{primary};
        else origins = new String[]{primary, secondary};
    }

    private static String validate(String configured) {
        if (configured.isEmpty()) return configured;
        URI candidate = URI.create(configured);
        String host = candidate.getHost();
        if (host == null || !configured.equals("https://" + host.toLowerCase(Locale.ROOT))) {
            throw new IllegalArgumentException("Frontend origins must be exact HTTPS origins with no port or path");
        }
        return configured;
    }

    String[] allowedOrigins() {
        return origins.clone();
    }

    public boolean matches(String requestOrigin) {
        for (String origin : origins) {
            if (origin.equals(requestOrigin)) return true;
        }
        return false;
    }
}
