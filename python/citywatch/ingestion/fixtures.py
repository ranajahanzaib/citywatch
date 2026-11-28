"""Real snapshot downloader and demonstration fixture generator."""

import json
import logging
import random
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any

from citywatch.config import DATA_DIR
from citywatch.ingestion.socrata import SocrataClient

logger = logging.getLogger(__name__)

# Real NYC Borough Centroids and Approximate Radii (deg)
BOROUGH_SEEDS = {
    "MANHATTAN": {"center": (40.7831, -73.9712), "radius": 0.05, "weight": 0.32},
    "BROOKLYN": {"center": (40.6782, -73.9442), "radius": 0.07, "weight": 0.30},
    "QUEENS": {"center": (40.7282, -73.7949), "radius": 0.08, "weight": 0.22},
    "BRONX": {"center": (40.8448, -73.8648), "radius": 0.05, "weight": 0.12},
    "STATEN ISLAND": {"center": (40.5795, -74.1502), "radius": 0.06, "weight": 0.04},
}

COMPLAINT_SAMPLES = [
    ("Noise - Residential", "Loud Music/Party", "noise", "DEP"),
    ("Noise - Commercial", "Banging/Pounding", "noise", "DEP"),
    ("Noise - Street/Sidewalk", "Loud Talking", "noise", "NYPD"),
    ("Water System", "Dirty Water", "water", "DEP"),
    ("Water Leak", "Heavy Water Leak", "water", "DEP"),
    ("HEAT/HOT WATER", "ENTIRE BUILDING", "housing", "HPD"),
    ("PLUMBING", "WATER SUPPLY", "housing", "HPD"),
    ("PAINT/PLASTER", "CEILING", "housing", "HPD"),
    ("Dirty Conditions", "Trash/Litter", "sanitation", "DSNY"),
    ("Rodent", "Rat Sighting", "sanitation", "DOHMH"),
    ("Missed Collection", "2 Receptacle Collection Missed", "sanitation", "DSNY"),
    ("Street Condition", "Pothole", "streets", "DOT"),
    ("Sidewalk Condition", "Broken Sidewalk", "streets", "DOT"),
    ("Street Light Condition", "Street Light Out", "infrastructure", "DOT"),
    ("Traffic Signal Condition", "Controller Box Defective", "infrastructure", "DOT"),
    ("Sewer Backup", "Sewer Backup (Heavy)", "sewer", "DEP"),
    ("Catch Basin Clogged", "Catch Basin Clogged/Flooding", "sewer", "DEP"),
    ("Blocked Driveway", "No Access", "transportation", "NYPD"),
    ("Illegal Parking", "Posted Parking Sign Violation", "transportation", "NYPD"),
    ("Damaged Tree", "Branch Cracked and Will Fall", "parks", "DPR"),
    ("Dead Tree", "Dead Tree On Street", "parks", "DPR"),
    ("Air Quality", "Smoke/Odor", "environment", "DEP"),
]

def generate_synthetic_demo_records(
    num_records: int = 15000,
    days: int = 60,
    seed: int = 42,
) -> list[dict[str, Any]]:
    """Generates realistic synthetic 311 records for offline demonstration and testing.
    
    PROMINENT NOTICE: Records generated here are strictly SYNTHETIC DEMONSTRATION DATA
    modeled after authentic NYC geographic coordinate distributions and complaint taxonomy.
    """
    random.seed(seed)
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days)
    
    records = []
    boroughs = list(BOROUGH_SEEDS.keys())
    borough_weights = [BOROUGH_SEEDS[b]["weight"] for b in boroughs]
    
    for i in range(num_records):
        # Choose borough
        borough = random.choices(boroughs, weights=borough_weights, k=1)[0]
        b_info = BOROUGH_SEEDS[borough]
        
        # Jitter coordinates around borough center
        lat = b_info["center"][0] + random.gauss(0, b_info["radius"] * 0.45)
        lon = b_info["center"][1] + random.gauss(0, b_info["radius"] * 0.45)
        
        # Choose complaint
        complaint_type, descriptor, category, agency = random.choice(COMPLAINT_SAMPLES)
        
        # Choose timestamp with realistic diurnal and weekly cycles
        random_day_offset = random.uniform(0, days)
        dt = start_date + timedelta(days=random_day_offset)
        
        # Diurnal pattern: more noise at night, more sanitation/streets by day
        if category == "noise":
            hour = int(random.gauss(22, 3)) % 24
        elif category in ("sanitation", "streets"):
            hour = int(random.gauss(10, 4)) % 24
        else:
            hour = int(random.gauss(14, 5)) % 24
            
        dt = dt.replace(hour=hour, minute=random.randint(0, 59), second=random.randint(0, 59))
        
        created_str = dt.strftime("%Y-%m-%dT%H:%M:%S.000")
        closed_dt = dt + timedelta(hours=random.expovariate(1.0 / 36.0))
        closed_str = closed_dt.strftime("%Y-%m-%dT%H:%M:%S.000") if random.random() > 0.1 else None
        
        record = {
            "unique_key": f"SYNTH-{10000000 + i}",
            "created_date": created_str,
            "closed_date": closed_str,
            "agency": agency,
            "complaint_type": complaint_type,
            "descriptor": descriptor,
            "location_type": "RESIDENTIAL BUILDING" if category in ("noise", "housing") else "STREET",
            "incident_zip": f"100{random.randint(10, 99)}",
            "borough": borough,
            "latitude": str(round(lat, 6)),
            "longitude": str(round(lon, 6)),
            "status": "Closed" if closed_str else "Open",
            "source_provenance": "SYNTHETIC DEMONSTRATION DATA (CALIBRATED TO NYC DISTRIBUTIONS)"
        }
        records.append(record)

    # Inject realistic localized urban anomaly clusters for detection demonstration
    # Anomaly 1: Severe Water Leak / Main break cluster in Midtown Manhattan
    midtown_lat, midtown_lon = 40.7549, -73.9840
    for day_offset in range(1, 5):
        dt_burst = end_date - timedelta(days=day_offset, hours=14)
        for burst_i in range(25):
            records.append({
                "unique_key": f"SYNTH-BURST-WTR-{day_offset}-{burst_i}",
                "created_date": (dt_burst + timedelta(minutes=burst_i*2)).strftime("%Y-%m-%dT%H:%M:%S.000"),
                "agency": "DEP",
                "complaint_type": "Water System",
                "descriptor": "Heavy Water Leak",
                "location_type": "STREET",
                "incident_zip": "10018",
                "borough": "MANHATTAN",
                "latitude": str(round(midtown_lat + random.gauss(0, 0.003), 6)),
                "longitude": str(round(midtown_lon + random.gauss(0, 0.003), 6)),
                "status": "Open",
                "source_provenance": "SYNTHETIC DEMONSTRATION DATA (INJECTED WATER SIGNAL)"
            })

    # Anomaly 2: Weekend Noise Cluster in Williamsburg Brooklyn
    wburg_lat, wburg_lon = 40.7081, -73.9571
    for day_offset in range(2, 6):
        dt_noise = end_date - timedelta(days=day_offset, hours=23)
        for noise_i in range(30):
            records.append({
                "unique_key": f"SYNTH-BURST-NOISE-{day_offset}-{noise_i}",
                "created_date": (dt_noise + timedelta(minutes=noise_i*2)).strftime("%Y-%m-%dT%H:%M:%S.000"),
                "agency": "DEP",
                "complaint_type": "Noise - Residential",
                "descriptor": "Loud Music/Party",
                "location_type": "RESIDENTIAL BUILDING",
                "incident_zip": "11211",
                "borough": "BROOKLYN",
                "latitude": str(round(wburg_lat + random.gauss(0, 0.004), 6)),
                "longitude": str(round(wburg_lon + random.gauss(0, 0.004), 6)),
                "status": "Closed",
                "source_provenance": "SYNTHETIC DEMONSTRATION DATA (INJECTED NOISE SIGNAL)"
            })

    # Anomaly 3: Heating & Hot Water emergency cluster in Mott Haven Bronx
    bronx_lat, bronx_lon = 40.8090, -73.9180
    for day_offset in range(1, 4):
        dt_heat = end_date - timedelta(days=day_offset, hours=8)
        for heat_i in range(20):
            records.append({
                "unique_key": f"SYNTH-BURST-HEAT-{day_offset}-{heat_i}",
                "created_date": (dt_heat + timedelta(minutes=heat_i*3)).strftime("%Y-%m-%dT%H:%M:%S.000"),
                "agency": "HPD",
                "complaint_type": "HEAT/HOT WATER",
                "descriptor": "ENTIRE BUILDING",
                "location_type": "RESIDENTIAL BUILDING",
                "incident_zip": "10454",
                "borough": "BRONX",
                "latitude": str(round(bronx_lat + random.gauss(0, 0.003), 6)),
                "longitude": str(round(bronx_lon + random.gauss(0, 0.003), 6)),
                "status": "Open",
                "source_provenance": "SYNTHETIC DEMONSTRATION DATA (INJECTED HEATING SIGNAL)"
            })

    # Anomaly 4: Street conditions / Pothole cluster in Astoria Queens
    astoria_lat, astoria_lon = 40.7644, -73.9235
    for day_offset in range(3, 7):
        dt_street = end_date - timedelta(days=day_offset, hours=11)
        for st_i in range(15):
            records.append({
                "unique_key": f"SYNTH-BURST-STREET-{day_offset}-{st_i}",
                "created_date": (dt_street + timedelta(minutes=st_i*4)).strftime("%Y-%m-%dT%H:%M:%S.000"),
                "agency": "DOT",
                "complaint_type": "Street Condition",
                "descriptor": "Pothole",
                "location_type": "STREET",
                "incident_zip": "11102",
                "borough": "QUEENS",
                "latitude": str(round(astoria_lat + random.gauss(0, 0.004), 6)),
                "longitude": str(round(astoria_lon + random.gauss(0, 0.004), 6)),
                "status": "Closed",
                "source_provenance": "SYNTHETIC DEMONSTRATION DATA (INJECTED STREET SIGNAL)"
            })
        
    return records

def ingest_demo_dataset(force_synthetic: bool = False, max_records: int = 15000, target_dir: Path | None = None) -> Path:
    """Attempts to download real NYC 311 data, falling back to synthetic if offline."""
    raw_dir = (target_dir / "raw") if target_dir else (DATA_DIR / "raw")
    raw_dir.mkdir(parents=True, exist_ok=True)
    out_file = raw_dir / "demo_nyc_311.json"
    
    if not force_synthetic:
        try:
            logger.info("Attempting real NYC 311 Socrata API download...")
            client = SocrataClient(timeout=3, max_retries=1)
            end_date = datetime.now().strftime("%Y-%m-%dT00:00:00.000")
            start_date = (datetime.now() - timedelta(days=60)).strftime("%Y-%m-%dT00:00:00.000")
            
            records = client.fetch_records(
                start_date=start_date,
                end_date=end_date,
                limit=min(max_records, 10000),
                order="created_date DESC"
            )
            if records and len(records) > 100:
                with open(out_file, "w", encoding="utf-8") as f:
                    json.dump(records, f)
                logger.info(f"Downloaded {len(records)} real NYC 311 records to {out_file}")
                return out_file
        except Exception as e:  # noqa: BLE001
            logger.warning(f"Could not download live NYC 311 data ({e}). Falling back to calibrated synthetic fixture.")
            
    # Generate calibrated synthetic demo dataset
    records = generate_synthetic_demo_records(num_records=max_records, days=60)
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(records, f)
    logger.info(f"Generated {len(records)} calibrated synthetic demonstration records to {out_file}")
    return out_file
