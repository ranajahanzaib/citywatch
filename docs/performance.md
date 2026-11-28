# Performance & Reliability Architecture

CityWatch is engineered for interactive, sub-second responses across multi-million row historical datasets.

## Analytical Acceleration

1. **Parquet & GeoParquet Format**:
   - SNAPPY column-compressed storage with dictionary encoding.
   - Predicate pushdown via DuckDB enables querying 100,000s of rows in $< 15$ms without memory bloat.

2. **DuckDB Query Engine**:
   - Vectorized execution engine executing directly over partitioned Parquet files on disk.
   - Ephemeral in-memory views avoid maintaining heavyweight dedicated relational database processes.

3. **GPU-Accelerated Rendering (deck.gl)**:
   - Client-side WebGL2 rendering via deck.gl `H3HexagonLayer`.
   - Thousands of hexagonal polygons rendered simultaneously at 60 FPS with hardware-accelerated vertex extrusion and hover picking.

4. **Response Caching**:
   - HTTP response caching headers (`Cache-Control: public, max-age=300`) on immutable historical date partitions.
   - TanStack Query on the frontend with stale-time heuristics avoiding duplicate network roundtrips.
