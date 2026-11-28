"""Socrata API client for NYC 311 service request data ingestion."""

import logging
import os
import time
from collections.abc import Generator
from typing import Any

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

logger = logging.getLogger(__name__)

class SocrataClient:
    """Production-quality Socrata Open Data API client."""

    def __init__(
        self,
        endpoint: str = "https://data.cityofnewyork.us/resource/erm2-nwe9.json",
        app_token: str | None = None,
        timeout: int = 30,
        max_retries: int = 5,
    ):
        self.endpoint = endpoint
        self.app_token = app_token or os.environ.get("NYC_311_APP_TOKEN")
        self.timeout = timeout
        
        self.session = requests.Session()
        retries = Retry(
            total=max_retries,
            backoff_factor=1.5,
            status_forcelist=[429, 500, 502, 503, 504],
            raise_on_status=False
        )
        adapter = HTTPAdapter(max_retries=retries)
        self.session.mount("https://", adapter)
        self.session.mount("http://", adapter)

    def _get_headers(self) -> dict[str, str]:
        headers = {
            "Accept": "application/json",
            "User-Agent": "CityWatch-UrbanObservatory/0.1.0"
        }
        if self.app_token:
            headers["X-App-Token"] = self.app_token
        return headers

    def fetch_records(
        self,
        start_date: str | None = None,
        end_date: str | None = None,
        limit: int = 5000,
        offset: int = 0,
        order: str = "created_date ASC",
        extra_where: str | None = None,
    ) -> list[dict[str, Any]]:
        """Fetch a page of records matching criteria."""
        where_clauses = []
        if start_date and end_date:
            where_clauses.append(f"created_date between '{start_date}' and '{end_date}'")
        elif start_date:
            where_clauses.append(f"created_date >= '{start_date}'")
        elif end_date:
            where_clauses.append(f"created_date <= '{end_date}'")
        
        if extra_where:
            where_clauses.append(extra_where)
            
        params = {
            "$limit": limit,
            "$offset": offset,
            "$order": order,
        }
        if where_clauses:
            params["$where"] = " AND ".join(where_clauses)

        logger.info(f"Querying Socrata: offset={offset}, limit={limit}, params={params}")
        resp = self.session.get(
            self.endpoint,
            headers=self._get_headers(),
            params=params,
            timeout=self.timeout
        )
        if resp.status_code == 429:
            retry_after = int(resp.headers.get("Retry-After", 10))
            logger.warning(f"Rate limited by Socrata API. Sleeping for {retry_after}s")
            time.sleep(retry_after)
            resp = self.session.get(
                self.endpoint,
                headers=self._get_headers(),
                params=params,
                timeout=self.timeout
            )
        resp.raise_for_status()
        return resp.json()

    def stream_records(
        self,
        start_date: str,
        end_date: str,
        batch_size: int = 5000,
        max_records: int | None = None,
    ) -> Generator[list[dict[str, Any]], None, None]:
        """Generator yielding batches of records with pagination until complete."""
        offset = 0
        total_fetched = 0
        while True:
            current_limit = batch_size
            if max_records and (total_fetched + current_limit > max_records):
                current_limit = max_records - total_fetched
                if current_limit <= 0:
                    break

            records = self.fetch_records(
                start_date=start_date,
                end_date=end_date,
                limit=current_limit,
                offset=offset,
            )
            if not records:
                break

            yield records
            total_fetched += len(records)
            offset += len(records)

            if len(records) < current_limit or (max_records and total_fetched >= max_records):
                break
