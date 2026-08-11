import asyncio
from app.llm_engine.engine import GeminiEngine

async def main():
    engine = GeminiEngine()
    print(await engine.extract_parameters(file_path='test_image.png'))

asyncio.run(main())
