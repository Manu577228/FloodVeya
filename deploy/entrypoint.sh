#!/bin/sh
#
#  ╔══════════════════════════════════════════════════════════════════╗
#  ║                                                                  ║
#  ║              ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗              ║
#  ║              ████╗ ████║██╔══██╗████╗  ██║██║   ██║              ║
#  ║              ██╔████╔██║███████║██╔██╗ ██║██║   ██║              ║
#  ║              ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║              ║
#  ║              ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝              ║
#  ║              ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝               ║
#  ║                                                                  ║
#  ║                            FLOODVEYA                             ║
#  ║                                                                  ║
#  ╠══════════════════════════════════════════════════════════════════╣
#  ║                                                                  ║
#  ║  AUTHOR     : Manu Bharadwaj                                     ║
#  ║  GITHUB     : https://github.com/Manu577228                      ║
#  ║  YOUTUBE    : https://www.youtube.com/@code-with-Bharadwaj       ║
#  ║  PORTFOLIO  : https://manu-bharadwaj-portfolio.vercel.app/       ║
#  ║  DEPLOYMENT : https://floodveya-response.vercel.app/             ║
#  ║                                                                  ║
#  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
#  ║                                                                  ║
#  ╚══════════════════════════════════════════════════════════════════╝
#

set -eu

database_url="${FLOODVEYA_DATABASE_URL:-${HYDROGRID_DATABASE_URL:-}}"
if [ -n "$database_url" ]; then
  # Render provides credentials in this URI. Hikari receives them through separate variables.
  export SPRING_DATASOURCE_URL="jdbc:postgresql://${database_url##*@}"
  unset FLOODVEYA_DATABASE_URL HYDROGRID_DATABASE_URL database_url
fi

exec java -jar /app/floodveya.jar

