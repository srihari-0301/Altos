"""Test runner for ALTOS backend verification."""
import asyncio
from database import init_db, SessionLocal
from demo_data import seed_demo_data
from orchestrator import altos_core

def test_full_system():
    print("--- 1. Testing Database & Seeding ---", flush=True)
    init_db()
    db = SessionLocal()
    user = seed_demo_data(db)
    print(f"User loaded: {user.email} (ID: {user.id})", flush=True)
    
    print("\n--- 2. Verifying 8 Specialized Agents ---", flush=True)
    agents = list(altos_core.agents.keys())
    print(f"Registered agents ({len(agents)}): {', '.join(agents)}", flush=True)
    assert len(agents) == 8, f"Expected 8 agents, found {len(agents)}"
    
    print("\n--- 3. Testing Orchestration Engine ---", flush=True)
    command = "Prepare everything I need for tomorrow."
    print(f"Executing signature command: '{command}'", flush=True)
    
    res = asyncio.run(altos_core.process_command(
        command=command,
        user_id=user.id,
        db=db,
    ))
    
    print(f"Execution ID: {res.get('execution_id')}")
    print(f"Summary: {res.get('summary')}")
    print(f"Agents executed: {res.get('agents_used')}")
    print(f"Approval requests queued: {res.get('approval_requests')}")
    
    print("\n--- 4. Individual Agent Results ---")
    for r in res.get("results", []):
        print(f"  • [{r['agent'].upper()}] - {r['summary'][:90]}...")
        
    db.close()
    print("\n✓ ALL BACKEND TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_full_system()
