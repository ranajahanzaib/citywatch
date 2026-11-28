# Data Dictionary

## Canonical Schemas

### `NormalizedServiceRequest`

| Field                 | Type         | Description                                                         |
| --------------------- | ------------ | ------------------------------------------------------------------- |
| `request_id`          | String       | Unique identifier from municipal source                             |
| `city_id`             | String       | Standard city code (`nyc`)                                          |
| `created_at_utc`      | DateTime     | Timestamp converted to UTC                                          |
| `created_at_local`    | DateTime     | Civil timestamp in `America/New_York`                               |
| `calendar_date`       | String       | YYYY-MM-DD in local time                                            |
| `hour_of_day`         | Integer      | Local hour (0–23)                                                   |
| `day_of_week`         | Integer      | Local day (0=Monday, 6=Sunday)                                      |
| `agency`              | String       | Reporting municipal agency (e.g. DEP, HPD, DSNY)                    |
| `raw_category`        | String       | Source complaint type label                                         |
| `normalized_category` | String       | Mapped canonical category family (e.g. `noise`, `water`, `housing`) |
| `latitude`            | Float        | Validated WGS84 latitude                                            |
| `longitude`           | Float        | Validated WGS84 longitude                                           |
| `borough`             | String       | Standardized borough name                                           |
| `neighborhood_id`     | String       | 2020 NTA Code (e.g. `MN17`, `BK73`)                                 |
| `h3_res6`             | String       | H3 Index at Resolution 6 (~36 km²)                                  |
| `h3_res7`             | String       | H3 Index at Resolution 7 (~5.1 km²)                                 |
| `h3_res8`             | String       | H3 Index at Resolution 8 (~0.73 km²)                                |
| `h3_res9`             | String       | H3 Index at Resolution 9 (~0.10 km²)                                |
| `quality_flags`       | List[String] | Data quality audit tags                                             |

### `EmergingEventRecord`

| Field                    | Type         | Description                                                                |
| ------------------------ | ------------ | -------------------------------------------------------------------------- |
| `event_id`               | String       | Deterministic event key (`EVT-{CAT}-{DATE}-{CELL}`)                        |
| `category_id`            | String       | Associated complaint category                                              |
| `primary_borough`        | String       | Dominant borough affected                                                  |
| `affected_cells`         | List[String] | Spatially connected H3 resolution 8 cells                                  |
| `affected_neighborhoods` | List[String] | Statistical neighborhood tabulation areas                                  |
| `duration_periods`       | Integer      | Number of consecutive anomalous daily intervals                            |
| `peak_excess`            | Float        | Maximum single-cell excess complaints                                      |
| `total_excess`           | Float        | Aggregate excess complaints across the event footprint                     |
| `lifecycle`              | String       | `candidate`, `emerging`, `persistent`, `declining`, `returned_to_baseline` |
| `severity`               | Object       | 0–100 score breakdown across 6 components                                  |
| `explanation`            | String       | Deterministic, evidence-based natural language summary                     |
