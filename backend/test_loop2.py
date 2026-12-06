import asyncio

async def main():
    print("Inside main coroutine!")
    return 123

loop = asyncio.new_event_loop()
res = loop.run_until_complete(main())
print("Result:", res)
loop.close()
