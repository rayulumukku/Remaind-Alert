v4 = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <title>ResumeFlow Brand Mark</title>
  <!-- Background Tile (Dark Canvas #141414) -->
  <rect width="256" height="256" rx="56" fill="#141414"/>
  
  <!-- Left Anchor Stem (Pure White #FFFFFF) -->
  <rect x="44" y="44" width="34" height="168" rx="17" fill="#FFFFFF"/>
  
  <!-- Intent Loop & Forward Recovery Vector (Electric Lime #2BEE34) -->
  <!-- Top Loop -->
  <path d="M96 44 H146 C182.45 44 212 73.55 212 110 C212 146.45 182.45 176 146 176 H96 V142 H146 C163.673 142 178 127.673 178 110 C178 92.327 163.673 78 146 78 H96 V44 Z" fill="#2BEE34"/>
  
  <!-- 45-degree Forward Momentum Leg -->
  <path d="M126 150 L188 212 C192 216 189 224 183 224 H145 C141.5 224 138.2 222.2 136 219.4 L96 168 V146 H122 L126 150 Z" fill="#2BEE34"/>
  
  <!-- Intent Terminal Node (Subtle 8px node indicating active state) -->
  <circle cx="196" cy="60" r="10" fill="#2BEE34"/>
</svg>'''

# Also let's try a version without the top-right dot, completely pure vector
v5 = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <title>ResumeFlow Brand Mark</title>
  <rect width="256" height="256" rx="56" fill="#141414"/>
  
  <!-- Left Pillar: White Anchored State -->
  <rect x="48" y="42" width="36" height="172" rx="18" fill="#FFFFFF"/>
  
  <!-- Upper Loop: Electric Lime Return Loop -->
  <path d="M102 42 H152 C189.555 42 220 72.445 220 110 C220 147.555 189.555 178 152 178 H102 V142 H152 C169.673 142 184 127.673 184 110 C184 92.327 169.673 78 152 78 H102 V42 Z" fill="#2BEE34"/>
  
  <!-- Lower Vector: 45-degree Precision Stride -->
  <path d="M136 154 L196 214 C199.5 217.5 197 224 192 224 H154 C150.5 224 147.2 222.3 145 219.5 L102 166 V142 H124 L136 154 Z" fill="#2BEE34"/>
</svg>'''

# And v6: A unified single-color / dual-tone monogram without tile (transparent background master)
v6_symbol = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <title>ResumeFlow Symbol</title>
  <!-- Left Pillar -->
  <rect x="36" y="32" width="36" height="192" rx="18" fill="#FFFFFF"/>
  <!-- Upper Loop -->
  <path d="M92 32 H152 C194 32 228 66 228 108 C228 150 194 184 152 184 H92 V146 H152 C173 146 190 129 190 108 C190 87 173 70 152 70 H92 V32 Z" fill="#2BEE34"/>
  <!-- Lower Forward Leg -->
  <path d="M134 156 L202 224 C206.5 228.5 203.5 236 197 236 H154 C150 236 146.5 234 144 231 L92 172 V146 H124 L134 156 Z" fill="#2BEE34"/>
</svg>'''

with open('scratch/logos/v4.svg', 'w') as f:
    f.write(v4)
with open('scratch/logos/v5.svg', 'w') as f:
    f.write(v5)
with open('scratch/logos/v6.svg', 'w') as f:
    f.write(v6_symbol)

print("v4, v5, v6 written")
