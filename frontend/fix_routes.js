const fs = require('fs');
const files = ['screens/HomeScreen.js', 'screens/BusesScreen.js', 'screens/BusDetailsScreen.js'];

const newRouteMap = \`const ROUTE_MAP = {
  '70V': 'CMBT (Koyambedu) -> KCBT (Kilambakkam)',
  '570': 'CMBT (Koyambedu) -> Siruseri IT Park',
  '104C': 'KCBT (Kilambakkam) -> CMBT (Koyambedu)',
  '21G': 'Tambaram -> Broadway',
};\`;

files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  content = content.replace(/const ROUTE_MAP = \\{[\\s\\S]*?\\};/, newRouteMap);
  
  // Also update the empty state text in BusesScreen
  if(f === 'screens/BusesScreen.js') {
     content = content.replace(/>No live buses currently available\\./, ">There is no bus available");
  }
  
  fs.writeFileSync(f, content, 'utf8');
});
