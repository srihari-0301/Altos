import selectors
import asyncio

async def test():
    print("INSIDE TEST COROUTINE!")
    return 999

selector = selectors.SelectSelector()
loop = asyncio.SelectorEventLoop(selector)
try:
    result = loop.run_until_complete(test())
    print("SELECTOR RESULT:", result)
finally:
    loop.close()
