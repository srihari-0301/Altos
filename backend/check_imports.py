"""Quick import check for ALTOS backend."""
import sys
errors = []

modules = [
    ("fastapi", "fastapi"),
    ("sqlalchemy", "sqlalchemy"),
    ("pydantic", "pydantic"),
    ("jose", "python-jose"),
    ("passlib", "passlib"),
    ("dotenv", "python-dotenv"),
    ("aiofiles", "aiofiles"),
    ("google.genai", "google-genai"),
]

for mod, pkg in modules:
    try:
        __import__(mod)
        print(f"  OK: {pkg}")
    except ImportError as e:
        print(f"  MISSING: {pkg} -> {e}")
        errors.append(pkg)

print()
if errors:
    print(f"Missing packages: {errors}")
    sys.exit(1)
else:
    print("All imports OK!")
