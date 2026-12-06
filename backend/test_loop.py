import asyncio
import sys

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

async def main():
    print("Asyncio running on selector loop!")
    return 42

print("Result:", asyncio.run(main()))
