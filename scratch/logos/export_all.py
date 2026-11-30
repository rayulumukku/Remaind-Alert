import os
import subprocess

# SVG without background tile for inline transparent usages
logo_svg_transparent = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <title>ResumeFlow</title>
  <!-- Left Pillar: White Anchored State -->
  <rect x="48" y="42" width="36" height="172" rx="18" fill="#FFFFFF"/>
  <!-- Upper Loop: Electric Lime Return Loop -->
  <path d="M102 42 H152 C189.555 42 220 72.445 220 110 C220 147.555 189.555 178 152 178 H102 V142 H152 C169.673 142 184 127.673 184 110 C184 92.327 169.673 78 152 78 H102 V42 Z" fill="#2BEE34"/>
  <!-- Lower Vector: 45-degree Precision Stride -->
  <path d="M136 154 L196 214 C199.5 217.5 197 224 192 224 H154 C150.5 224 147.2 222.3 145 219.5 L102 166 V142 H124 L136 154 Z" fill="#2BEE34"/>
</svg>'''

# SVG with dark container tile for favicon and app icons
logo_svg_tile = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="none">
  <title>ResumeFlow</title>
  <rect width="256" height="256" rx="56" fill="#141414"/>
  <!-- Left Pillar: White Anchored State -->
  <rect x="48" y="42" width="36" height="172" rx="18" fill="#FFFFFF"/>
  <!-- Upper Loop: Electric Lime Return Loop -->
  <path d="M102 42 H152 C189.555 42 220 72.445 220 110 C220 147.555 189.555 178 152 178 H102 V142 H152 C169.673 142 184 127.673 184 110 C184 92.327 169.673 78 152 78 H102 V42 Z" fill="#2BEE34"/>
  <!-- Lower Vector: 45-degree Precision Stride -->
  <path d="M136 154 L196 214 C199.5 217.5 197 224 192 224 H154 C150.5 224 147.2 222.3 145 219.5 L102 166 V142 H124 L136 154 Z" fill="#2BEE34"/>
</svg>'''

# Save masters
with open('src/assets/logo.svg', 'w', encoding='utf-8') as f:
    f.write(logo_svg_transparent)

with open('public/favicon.svg', 'w', encoding='utf-8') as f:
    f.write(logo_svg_tile)

with open('scratch/logos/master-tile.svg', 'w', encoding='utf-8') as f:
    f.write(logo_svg_tile)

print("Saved SVG masters")
