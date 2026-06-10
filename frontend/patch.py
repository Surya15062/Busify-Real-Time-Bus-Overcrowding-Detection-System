import os

files = ['screens/HomeScreen.js', 'screens/BusesScreen.js', 'screens/BusDetailsScreen.js']
new_map = """const ROUTE_MAP = {
  '70V': 'CMBT (Koyambedu) -> KCBT (Kilambakkam)',
  '570': 'CMBT (Koyambedu) -> Siruseri IT Park',
  '104C': 'KCBT (Kilambakkam) -> CMBT (Koyambedu)',
  '21G': 'Tambaram -> Broadway',
};"""

import re

for f in files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    # Replace the ROUTE_MAP block
    content = re.sub(r'const ROUTE_MAP = \{.*?\};', new_map, content, flags=re.DOTALL)
    
    # Also update the empty bus message string in BusesScreen
    if 'BusesScreen.js' in f:
        content = content.replace("No live buses currently available.", "There is no bus available")
        
    with open(f, 'w', encoding='utf-8') as file:
        file.write(content)
        
print("Successfully patched ROUTE_MAP.")
