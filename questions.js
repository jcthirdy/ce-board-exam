// Format: [subject, question, [choices, correct one FIRST], explanation]
const QUESTIONS = [
 ["Math & Surveying","A distance measured as 100 m with a 30 m tape that is actually 30.05 m long. What is the true distance?",["100.17 m","99.83 m","100.05 m","99.95 m"],"True = 100 × 30.05 / 30 = 100.17 m"],
 ["Math & Surveying","Combined curvature and refraction correction for a 2 km sight distance?",["0.27 m","0.135 m","0.31 m","0.54 m"],"h = 0.0675K² = 0.0675 × 4 = 0.27 m"],
 ["Math & Surveying","Simple curve with R = 200 m and I = 60°. What is the tangent distance?",["115.47 m","100.00 m","209.44 m","346.41 m"],"T = R tan(I/2) = 200 tan 30° = 115.47 m"],
 ["Math & Surveying","A simple curve has R = 200 m and I = 60°. What is the length of the curve?",["209.44 m","200.00 m","115.47 m","418.88 m"],"L = R × I in radians = 200 × π/3 = 209.44 m"],
 ["Math & Surveying","What is the derivative of x³ at x = 2?",["12","8","6","4"],"3x² = 3 × 4 = 12"],
 ["Hydraulics & Geotech","Gauge pressure 5 m below the surface of fresh water?",["49.05 kPa","5.00 kPa","24.53 kPa","98.10 kPa"],"p = γh = 9.81 × 5 = 49.05 kPa"],
 ["Hydraulics & Geotech","A vertical gate 2 m wide and 3 m high has its top at the water surface. Total hydrostatic force?",["88.29 kN","58.86 kN","176.58 kN","44.15 kN"],"F = γ × h̄ × A = 9.81 × 1.5 × 6 = 88.29 kN"],
 ["Hydraulics & Geotech","A vertical gate 2 m wide and 3 m high has its top at the water surface. How deep is the center of pressure?",["2.0 m","1.5 m","1.0 m","2.5 m"],"For a rectangle starting at the surface, depth = 2/3 × 3 = 2.0 m"],
 ["Hydraulics & Geotech","A soil has a void ratio of 0.60. What is its porosity?",["0.375","0.600","0.400","1.500"],"n = e / (1 + e) = 0.6 / 1.6 = 0.375"],
 ["Hydraulics & Geotech","Saturated soil with Gs = 2.70 and water content 20%. Void ratio?",["0.54","0.20","0.74","1.35"],"Se = wGs, so e = 0.20 × 2.70 = 0.54"],
 ["Hydraulics & Geotech","Rankine active earth pressure coefficient for φ = 30° (level backfill)?",["1/3","1/2","1","3"],"Ka = (1 − sin φ) / (1 + sin φ) = 0.5 / 1.5 = 1/3"],
 ["Structural","Maximum moment of a 6 m simple beam carrying 10 kN/m over the whole span?",["45 kN·m","30 kN·m","60 kN·m","90 kN·m"],"M = wL²/8 = 10 × 36 / 8 = 45 kN·m"],
 ["Structural","Maximum moment of a 3 m cantilever with a 5 kN load at the free end?",["15 kN·m","7.5 kN·m","5 kN·m","45 kN·m"],"M = PL = 5 × 3 = 15 kN·m"],
 ["Structural","Axial stress from a 100 kN load on a 2000 mm² section?",["50 MPa","5 MPa","20 MPa","200 MPa"],"σ = P/A = 100,000 N / 2000 mm² = 50 MPa"],
 ["Structural","Theoretical effective length factor K for a column fixed at one end and free at the other?",["2.0","0.5","0.7","1.0"],"A flagpole-type column has K = 2.0"]
];
