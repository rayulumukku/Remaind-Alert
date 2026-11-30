import os
import subprocess

# Let's write 3 well-crafted SVG concepts

# Concept 1: R-Flow Loop (Bold Monoline Intent Recovery)
# Geometric R with a continuous looping stroke that completes a return cycle and shoots forward.
concept_1 = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <rect width="256" height="256" rx="56" fill="#141414"/>
  <!-- Stem -->
  <path d="M68 60 V196" stroke="#FFFFFF" stroke-width="28" stroke-linecap="round"/>
  <!-- Flow Loop & Forward Launch Vector -->
  <path d="M68 60 H136 C172 60 196 82 196 112 C196 142 172 164 136 164 H76" stroke="#2BEE34" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M130 156 L192 216" stroke="#2BEE34" stroke-width="28" stroke-linecap="round"/>
</svg>'''

# Concept 2: Geometric Nexus Arrow (Solid stencil R + Recovery Arrow)
concept_2 = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <rect width="256" height="256" rx="56" fill="#141414"/>
  <!-- Left Pillar -->
  <rect x="52" y="48" width="32" height="160" rx="8" fill="#FFFFFF"/>
  <!-- Top Loop -->
  <path d="M96 48 H148 C180 48 204 70 204 100 C204 130 180 152 148 152 H96 V48 Z M128 80 V120 H146 C160 120 172 112 172 100 C172 88 160 80 146 80 H128 Z" fill="#2BEE34"/>
  <!-- Forward Recovery Vector Leg -->
  <path d="M128 140 L196 208 H152 L102 158 L128 140 Z" fill="#2BEE34"/>
  <circle cx="200" cy="56" r="10" fill="#2BEE34"/>
</svg>'''

# Concept 3: Precision Loop & Return Chevron (Pure Vector Symbol)
concept_3 = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <rect width="256" height="256" rx="56" fill="#141414"/>
  <!-- Unified Continuous R Glyphic Path -->
  <path fill-rule="evenodd" clip-rule="evenodd" d="M56 48 C56 41.3726 61.3726 36 68 36 H140 C186.392 36 220 67.608 220 110 C220 142.115 198.818 169.585 167.925 179.805 L218.485 233.155 C222.868 237.781 219.589 245.333 213.204 245.333 H172.639 C168.327 245.333 164.246 243.438 161.478 240.165 L114.184 184 H92 V236 C92 242.627 86.6274 248 80 248 H68 C61.3726 248 56 242.627 56 236 V48 Z M92 72 V148 H138 C163.405 148 184 131.405 184 110 C184 88.595 163.405 72 138 72 H92 Z" fill="#2BEE34"/>
  <!-- Internal Contrast Accenting: Vertical Core Anchor -->
  <rect x="68" y="52" width="12" height="176" rx="4" fill="#FFFFFF"/>
</svg>'''

with open('scratch/logos/concept-1.svg', 'w') as f:
    f.write(concept_1)

with open('scratch/logos/concept-2.svg', 'w') as f:
    f.write(concept_2)

with open('scratch/logos/concept-3.svg', 'w') as f:
    f.write(concept_3)

print("SVGs written successfully")
