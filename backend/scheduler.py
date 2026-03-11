from apscheduler.schedulers.background import BackgroundScheduler
from processor import DataProcessor
import asyncio
import logging

logger = logging.getLogger(__name__)

# Note: We'll share the processor instance from main.py or create a singleton-like access
# For simplicity in this structure, we'll pass it in if needed or use a global.
# Here we'll define the starter function.

def start_scheduler():
    scheduler = BackgroundScheduler()
    
    async def job():
        from main import processor, manager
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        changed = await processor.refresh_data()
        if changed:
            logger.info("Scheduler triggered data update.")
            await manager.broadcast("update")
    
    def sync_job():
        asyncio.run(job())

    scheduler.add_job(sync_job, 'interval', minutes=2)
    scheduler.start()
    logger.info("Background scheduler started (2 minute interval).")
