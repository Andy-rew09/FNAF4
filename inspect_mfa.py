#!/usr/bin/env python3
"""Plain-text inspection of FiveNights4-90.mfa — reads strings only, runs nothing.
Usage: python3 inspect_mfa.py [path-to-mfa] [output-dir]
Finds animatronic object names and location/movement keywords in the .mfa.
"""
import re, sys, os
from pathlib import Path

MFA = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent / "mfa" / "FiveNights4-90.mfa"
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).parent / "mfa-inspection"
OUT.mkdir(parents=True, exist_ok=True)

data = MFA.read_bytes()
print(f"{MFA}: {len(data)} bytes")
# printable ASCII strings >= 4 chars, with offsets
strings = []
for m in re.finditer(rb"[\x20-\x7e]{4,}", data):
    strings.append((m.start(), m.group().decode("ascii", "replace")))
print(f"strings: {len(strings)}")
with open(OUT / "strings.txt", "w") as f:
    for off, s in strings:
        f.write(f"{off}: {s}\n")

TERMS = [
    "Nightmare", "Freddy", "Bonnie", "Chica", "Foxy", "Fredbear", "Plushtrap",
    "Nightmare Freddy", "Nightmare Bonnie", "Nightmare Chica", "Nightmare Foxy",
    "Door", "Closet", "Bed", "Hall", "Bedroom", "Left", "Right",
    "Location", "Room", "Move", "Position", "AI", "Aggression", "Difficulty",
    "Jumpscare", "Attack", "Breath", "Closet", "Cupboard",
]
for term in TERMS:
    hits = [(off, s) for off, s in strings if term.lower() in s.lower()]
    with open(OUT / f"hits-{term.lower()}.txt", "w") as f:
        for off, s in hits:
            f.write(f"{off}: {s}\n")
    print(f"{term}: {len(hits)} hits")

# UTF-16LE strings too (Fusion stores names in UTF-16 sometimes)
u16 = []
for m in re.finditer(rb"(?:[\x20-\x7e]\x00){4,}", data):
    try:
        s = m.group().decode("utf-16le")
    except Exception:
        continue
    u16.append((m.start(), s))
print(f"utf16 strings: {len(u16)}")
with open(OUT / "strings-utf16.txt", "w") as f:
    for off, s in u16:
        f.write(f"{off}: {s}\n")
for term in ["Nightmare", "Freddy", "Bonnie", "Chica", "Foxy", "Fredbear", "Plushtrap"]:
    hits = [(off, s) for off, s in u16 if term.lower() in s.lower()]
    print(f"utf16 {term}: {len(hits)} hits")
print(f"wrote {OUT}")
