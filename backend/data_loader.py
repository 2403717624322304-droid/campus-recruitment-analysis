import requests
import hashlib
import pandas as pd
from io import StringIO
import logging

logger = logging.getLogger(__name__)

class DataLoader:
    def __init__(self):
        # Converting pubhtml to CSV export URL
        self.base_url = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRQyFOXTxctJMYf8wCCZK6omteWTZuKGuDxkobO8KiKstgjKRpakM4eFWaOGdLU4cPtWNIVOByxSznf/pub?gid=0&single=true&output=csv"
        self.last_hash = None

    def fetch_data(self):
        try:
            response = requests.get(self.base_url)
            response.raise_for_status()
            content = response.text
            
            # Calculate hash for change detection
            current_hash = hashlib.md5(content.encode('utf-8')).hexdigest()
            
            if current_hash == self.last_hash:
                logger.info("Data has not changed.")
                return None, False
            
            self.last_hash = current_hash
            df = pd.read_csv(StringIO(content))
            return df, True
        except Exception as e:
            logger.error(f"Error fetching data: {e}")
            return None, False
