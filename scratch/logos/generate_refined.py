# Candidate 1: The Precision Flow Vector R
# A unified monolithic R with a clean counter and a 45-degree forward momentum thrust.
v1 = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <rect width="256" height="256" rx="56" fill="#141414"/>
  <!-- Base R silhouette -->
  <path fill-rule="evenodd" clip-rule="evenodd" d="M52 44 C52 37.3726 57.3726 32 64 32 H148 C187.765 32 220 64.2355 220 104 C220 134.739 200.735 160.974 173.342 171.213 L215.515 219.412 C219.789 224.296 216.326 232 209.897 232 H169.213 C164.743 232 160.525 229.98 157.697 226.503 L119.537 179.667 H88 V224 C88 228.418 84.4183 232 80 232 H60 C55.5817 232 52 228.418 52 224 V44 Z M88 64 V148 H148 C172.3 148 192 128.3 192 104 C192 79.7 172.3 64 148 64 H88 Z" fill="#2BEE34"/>
  <!-- Precision return slot: creates an anchored developer glyph -->
  <rect x="74" y="50" width="8" height="164" rx="4" fill="#141414"/>
</svg>'''

# Candidate 2: The Flow State Monoline (Continuous Loop)
v2 = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <rect width="256" height="256" rx="56" fill="#141414"/>
  <!-- Continuous curved loop starting from lower left, looping through top bowl and shooting forward -->
  <path d="M64 212 V64 C64 46.3269 78.3269 32 96 32 H144 C181.555 32 212 62.4446 212 100 C212 137.555 181.555 168 144 168 H96" stroke="#2BEE34" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Forward Recovery Vector -->
  <path d="M136 156 L204 224" stroke="#2BEE34" stroke-width="28" stroke-linecap="round"/>
  <!-- Focus Anchor Dot (Intent marker) -->
  <circle cx="96" cy="100" r="14" fill="#FFFFFF"/>
</svg>'''

# Candidate 3: Architectural Intent Hex / Play (R-Play Hybrid)
v3 = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <rect width="256" height="256" rx="56" fill="#141414"/>
  <!-- Modern Clean Precision R-Play Symbol -->
  <!-- Left Spine -->
  <path d="M56 44 C56 37.373 61.373 32 68 32 H84 C90.627 32 96 37.373 96 44 V212 C96 218.627 90.627 224 84 224 H68 C61.373 224 56 218.627 56 212 V44 Z" fill="#FFFFFF"/>
  <!-- Upper Loop -->
  <path d="M96 32 H148 C185.555 32 216 62.445 216 100 C216 137.555 185.555 168 148 168 H96 V132 H148 C165.673 132 180 117.673 180 100 C180 82.327 165.673 68 148 68 H96 V32 Z" fill="#2BEE34"/>
  <!-- Forward Thrust Chevron Leg -->
  <path d="M128 146 L186 212 C189.8 216.3 186.7 224 181 224 H146 C142.6 224 139.4 222.3 137.4 219.5 L96 166 V146 H128 Z" fill="#2BEE34"/>
</svg>'''

with open('scratch/logos/v1.svg', 'w') as f:
    f.write(v1)
with open('scratch/logos/v2.svg', 'w') as f:
    f.write(v2)
with open('scratch/logos/v3.svg', 'w') as f:
    f.write(v3)

print("Refined SVGs written")
