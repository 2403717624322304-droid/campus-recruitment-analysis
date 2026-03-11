import pandas as pd
import numpy as np
from data_loader import DataLoader
import logging
from typing import Dict, List, Any
import json
from datetime import datetime

logger = logging.getLogger(__name__)

class DataProcessor:
    def __init__(self):
        self.loader = DataLoader()
        self.raw_df = pd.DataFrame()
        self.processed_df = pd.DataFrame()
        self.insights = []
        self.overview_stats = {}

    async def refresh_data(self):
        df, changed = self.loader.fetch_data()
        if changed and df is not None:
            logger.info("New data detected. Processing...")
            self.raw_df = df
            self.process_pipeline(df)
            self.generate_insights()
            self.calculate_overview_stats()
            return True
        return False

    def parse_stipend(self, val):
        if pd.isna(val) or val == "" or str(val).lower() == 'nan':
            return 0.0
        s = str(val).replace(',', '').strip()
        
        # Handle ranges like "7000-12000"
        if '-' in s:
            try:
                parts = [float(''.join(filter(lambda x: x.isdigit() or x == '.', p))) for p in s.split('-')]
                return sum(parts) / len(parts)
            except:
                pass
        
        # Extract digits
        numeric_part = ''.join(filter(lambda x: x.isdigit() or x == '.', s))
        try:
            return float(numeric_part) if numeric_part else 0.0
        except:
            return 0.0

    def process_pipeline(self, df: pd.DataFrame):
        # 1. Standardize and ensure UNIQUE column names
        new_cols = []
        counts = {}
        for c in df.columns:
            clean = str(c).upper().strip()
            if clean in counts:
                counts[clean] += 1
                new_cols.append(f"{clean}.{counts[clean]}")
            else:
                counts[clean] = 0
                new_cols.append(clean)
        df.columns = new_cols
        
        # 2. Extract Year 
        df['YEAR_ATTR'] = 2024 

        offers = []
        # Find all Company columns
        company_cols = [c for c in df.columns if 'COMPANY' in c]
        
        for comp_col in company_cols:
            try:
                col_idx = list(df.columns).index(comp_col)
                stipend_col = None
                
                # Look ahead for a STIPEND column
                for j in range(col_idx + 1, min(col_idx + 5, len(df.columns))):
                    if 'STIPEND' in df.columns[j]:
                        stipend_col = df.columns[j]
                        break
                
                # Subset only necessary columns and handle possible duplicates manually
                # (Though our new_cols should prevent duplicates)
                temp = pd.DataFrame({
                    'Branch': df['DEPARTMENT'],
                    'Year': df['YEAR_ATTR'],
                    'Company': df[comp_col]
                })

                if stipend_col:
                    temp['Stipend'] = df[stipend_col].apply(self.parse_stipend)
                else:
                    temp['Stipend'] = 0.0
                
                # Filter out rows with no company
                temp = temp[temp['Company'].notna()]
                temp = temp[temp['Company'].astype(str).str.strip() != ""]
                offers.append(temp)
            except Exception as e:
                logger.warning(f"Error processing column {comp_col}: {e}")
        
        if not offers:
            logger.error("No internship offers found in the dataset.")
            self.processed_df = pd.DataFrame()
            return

        final_df = pd.concat(offers, ignore_index=True)

        # Standardize Branch Names
        branch_map = {
            'B E CSE': 'CSE', 'B E ECE': 'ECE', 'B E MECH': 'MECH',
            'B E EEE': 'EEE', 'B E CIVIL': 'CIVIL', 'B TECH IT': 'IT',
            'B TECH AIDS': 'AIDS', 'B TECH AIML': 'AIML', 'M C A': 'MCA',
            'MSC SS': 'MSC SS', 'MSC DS': 'MSC DS'
        }
        final_df['Branch'] = final_df['Branch'].apply(lambda x: branch_map.get(str(x).strip().upper(), str(x)))

        # Stipend Tiers
        bins = [-1, 1, 15000, 30000, float('inf')]
        labels = ['N/A', 'Medium', 'High', 'Premium']
        final_df['Stipend_Tier'] = pd.cut(final_df['Stipend'], bins=bins, labels=labels)

        # Company Category
        def detect_type(comp):
            comp_str = str(comp).lower()
            if any(kw in comp_str for kw in ['tcs', 'infosys', 'wipro', 'cts', 'accenture', 'capgemini', 'cognizant']):
                return 'Service'
            return 'Product'

        final_df['Company_Type'] = final_df['Company'].apply(detect_type)
        self.processed_df = final_df
        logger.info(f"Processed {len(final_df)} internship records.")

    def calculate_overview_stats(self):
        if self.processed_df.empty:
            self.overview_stats = {
                "total_internships": 0,
                "avg_stipend": 0,
                "max_stipend": 0,
                "total_companies": 0,
                "conversion_predicted": 0
            }
            return
        
        df = self.processed_df
        avg_stipend = df['Stipend'].mean()
        max_stipend = df['Stipend'].max()

        self.overview_stats = {
            "total_internships": int(len(df)),
            "avg_stipend": float(avg_stipend) if not pd.isna(avg_stipend) else 0.0,
            "max_stipend": float(max_stipend) if not pd.isna(max_stipend) else 0.0,
            "total_companies": int(df['Company'].nunique()),
            "conversion_predicted": 0.85 
        }

    def generate_insights(self):
        if self.processed_df.empty:
            self.insights = ["No data available to generate insights."]
            return
        
        df = self.processed_df
        insights = []
        insights.append(f"Analyzing {len(df)} internship records.")

        top_companies = df['Company'].value_counts().head(3)
        if not top_companies.empty:
            insights.append(f"Primary recruiters: {', '.join(top_companies.index)}.")

        if 'Branch' in df.columns:
            top_branch = df['Branch'].value_counts().idxmax()
            insights.append(f"{top_branch} holds the highest internship volume.")

        if 'Stipend' in df.columns:
            high_stipend_count = len(df[df['Stipend'] > 25000])
            if high_stipend_count > 0:
                insights.append(f"{high_stipend_count} interns are receiving >25K stipend.")

        self.insights = insights

    def get_raw_data(self) -> List[Dict]:
        if self.processed_df.empty:
            return []
        
        # Convert Categorical columns to string and handle NaNs
        df = self.processed_df.copy()
        for col in df.columns:
            if isinstance(df[col].dtype, pd.CategoricalDtype):
                df[col] = df[col].astype(str)
        
        # Replace NaNs with None so they become null in JSON
        df = df.replace({np.nan: None})
        
        return df.to_dict(orient='records')

    def get_overview_stats(self) -> Dict:
        return self.overview_stats

    def get_insights(self) -> List[str]:
        return self.insights
