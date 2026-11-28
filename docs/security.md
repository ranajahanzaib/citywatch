# Security Architecture & Safeguards

CityWatch adheres to defense-in-depth security principles suitable for public scientific observatories.

## Security Controls

1. **Strict Query Parameter Validation**:
   - All REST API parameters are validated using Pydantic schemas. Dates are enforced to `YYYY-MM-DD` regex patterns, numbers are bounded within physically realistic ranges (e.g. resolution $\in [6, 9]$, z-threshold $\in [1.0, 10.0]$).

2. **SQL Injection Prevention**:
   - All DuckDB queries strictly use parameterized statements (`?` placeholders) or typed ORM builders. No dynamic string concatenation of user parameters into SQL statements.

3. **Rate Limiting & Abuse Prevention**:
   - API endpoints enforce configurable request-rate limits to protect computational capacity on heavy analytical operations (e.g. ad-hoc spatial clustering or laboratory runs).

4. **Resource Constraints for Laboratory Jobs**:
   - Laboratory sandbox jobs enforce strict execution timeouts (maximum 10 seconds) and bounded candidate search spaces to prevent denial-of-service through resource exhaustion.

5. **Cross-Origin & Content Security**:
   - Configurable CORS whitelist.
   - Security response headers including `X-Content-Type-Options: nosniff` and `X-Frame-Options: DENY`.
