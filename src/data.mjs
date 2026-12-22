// Everything factual on the site lives here. Sources: the shop's current website and its Google reviews.
import { readFileSync } from 'node:fs';
export const SITE = 'https://turnersautomotivefl.com';
export const TEL = 'tel:+13524733404', NUM = '(352) 473-3404';
export const MAP = 'https://www.google.com/maps/dir/?api=1&destination=TURNER%E2%80%99S+AUTOMOTIVE%2C+135+Commercial+Cir%2C+Keystone+Heights%2C+FL+32656';
export const REV = 'https://maps.app.goo.gl/gTGMU6ZF7AFFTeKB7';
export const FB = 'https://www.facebook.com/people/Turner-Automotive-Transmission-AKA-The-Transmission-Repair-Shop/100063788893662/';

export const SERVICES = [
  { id: 'transmissions', symptom: 'It slips or won’t shift', name: 'Transmissions & drivetrain', short: 'Transmissions', img: 'g09',
    line: 'Automatic and manual transmissions, differentials and gearboxes. It’s the work this shop started with.',
    title: 'Transmission Repair in Keystone Heights, FL', desc: 'Automatic and manual transmissions, differentials and gearboxes, repaired in Keystone Heights, FL.',
    intro: 'This is the work the shop was built on. Joey was rebuilding transmissions at eighteen, and the sign on the building still says The Transmission Shop.',
    does: ['Automatic transmissions', 'Manual transmissions', 'Differentials', 'Gearboxes'],
    part: 'A planetary gearset. Automatic transmissions use sets like this one to make their gears.',
    proof: ['Customers bring it up.', 'Transmission repair is one of the topics customers mention most in our Google reviews.'],
    faq: [['Do you work on manual transmissions too?', 'Yes. Automatics, manuals, differentials and gearboxes, on cars, trucks, vans and 4×4s.'], ['What should I tell you when I call?', 'The year, make and model, and how it’s shifting. Slipping, banging into gear, or not moving at all are all useful to know.']] },
  { id: 'diagnostics', symptom: 'The check engine light is on', name: 'Diagnostics', short: 'Diagnostics', img: 'g15',
    line: 'We trace the light to its cause before anyone talks about parts. Sometimes it’s one loose plug wire.',
    title: 'Check Engine Light Diagnosis in Keystone Heights, FL', desc: 'Check engine and service engine soon lights traced to the actual cause in Keystone Heights, FL.',
    intro: 'A warning light tells you something is wrong, not what. We track it down to the cause first, then talk about the fix.',
    does: ['Check engine lights', 'Service engine soon lights', 'Problem diagnosis'],
    part: 'A spark plug and its lead. When the lead works loose, the engine misfires.',
    proof: ['They expected a blown head.', 'It was a loose spark plug wire. That customer’s review says we could have charged thousands, and didn’t.'],
    faq: [['How long does a diagnosis take?', 'It depends on the vehicle. One customer wrote that theirs took less than 15 minutes, but that was one visit, not a promise.'], ['Will you show me what’s wrong?', 'Ask us to. One reviewer describes the mechanic bringing out the failed part and showing where it had melted.']] },
  { id: 'brakes-suspension', symptom: 'It squeals when I stop', name: 'Brakes, shocks & struts', short: 'Brakes & suspension', img: 'g07',
    line: 'Brakes, calipers, rotors, shocks, struts, steering and suspension.',
    title: 'Brake, Shock & Strut Repair in Keystone Heights, FL', desc: 'Brakes, calipers, rotors, shocks, struts, steering and suspension in Keystone Heights, FL.',
    intro: 'Stopping, steering and soaking up the road. We’ll tell you which parts are worn, and which ones still have life left.',
    does: ['Brakes', 'Calipers and rotors', 'Shocks and struts', 'Steering and suspension'],
    part: 'A vented rotor and caliper. The caliper squeezes two pads onto the disc to slow the wheel.',
    proof: ['Asked for all four. Needed one caliper.', 'A customer came in for a full brake job, front and back. We replaced one caliper and turned the rotors.'],
    faq: [['Do I have to replace everything at once?', 'Only what needs it. If a part has time left on it, we’ll say so.'], ['Do you do steering and suspension as well?', 'Yes. Shocks, struts, steering and suspension, and alignments on our own rack.']] },
  { id: 'ac-cooling', symptom: 'The A/C blows warm', name: 'A/C, heating & cooling', short: 'A/C & cooling', img: 'g10',
    line: 'Air conditioning, heat, radiators, coolant, water pumps and timing belts.',
    title: 'Auto A/C, Heating & Cooling Repair in Keystone Heights, FL', desc: 'Auto air conditioning, heat, radiators, coolant systems and water pumps repaired in Keystone Heights, FL.',
    intro: 'Cold air for you, and a cool engine for the car. We work on both sides of it, from the vents to the radiator.',
    does: ['Air conditioning', 'Heating', 'Radiators and coolant', 'Water pumps and timing belts'],
    part: 'A radiator fan. It pulls air through the radiator when the car isn’t moving fast enough to do it alone.',
    proof: ['Off our bench: a 2005 PT Cruiser.', 'New timing belt, tensioner, water pump and radiator cap, all in the one job.'],
    faq: [['Do you fix the heater too?', 'Yes. Air conditioning, heat and the coolant system that sits behind both.'], ['My temperature gauge is climbing. Can I drive in?', 'Call before you drive it. Overheating can hurt an engine quickly, so let’s talk it through first.']] },
  { id: 'engine-fuel', symptom: 'It runs rough', name: 'Engine & fuel systems', short: 'Engine & fuel', img: 'g08',
    line: 'Engine repair, carburetors, fuel injection and fuel pumps.',
    title: 'Engine & Fuel System Repair in Keystone Heights, FL', desc: 'Engine repair, carburetors, fuel injection and fuel pumps in Keystone Heights, FL.',
    intro: 'From carburetors to fuel injection. Joey was doing light engine repairs by the time he was twelve, so this shop goes back a way with both.',
    does: ['Engine repair', 'Carburetors', 'Fuel injection', 'Fuel pumps'],
    part: 'A piston, rod and crank. Burning fuel pushes the piston down, and the crank turns that push into rotation.',
    proof: ['Special interest vehicles welcome.', 'Our own photos include a Shelby Mustang, a C5 Corvette and a Mazda RX-7.'],
    faq: [['Do you still work on carburetors?', 'Yes. Carburetor repair, fuel injection repair and fuel pumps.'], ['Do you work on imports?', 'Yes. Domestic and import cars and trucks, vans, 4×4s and special interest vehicles.']] },
  { id: 'electrical', symptom: 'It won’t start', name: 'Electrical', short: 'Electrical', img: 'g12',
    line: 'Batteries, starters, alternators, generators and wiring.',
    title: 'Battery, Starter & Alternator Repair in Keystone Heights, FL', desc: 'Batteries, starters, alternators, generators and wiring repaired in Keystone Heights, FL.',
    intro: 'A dead car could be the battery, the starter, the alternator or one bad wire. They all feel the same from the driver’s seat, so we find out which.',
    does: ['Batteries', 'Starters', 'Alternators and generators', 'Wiring'],
    part: 'An alternator. The engine spins it with a belt, and it keeps the battery charged.',
    proof: ['A few extra minutes for one more wire.', 'A reviewer remembers the mechanic taking the time to replace a wire along with the part that had failed.'],
    faq: [['Is it the battery or the alternator?', 'If a jump start gets you going but it dies again, tell us that when you call. It helps narrow it down.'], ['Do you repair wiring?', 'Yes, along with batteries, starters, alternators and generators.']] },
  { id: 'maintenance', symptom: 'It’s due for an oil change', name: 'Oil, tune-up & fluids', short: 'Oil & tune-up', img: 'g05',
    line: 'Oil changes, tune-ups, filters, fluids, belts and hoses.',
    title: 'Oil Change & Tune-Up in Keystone Heights, FL', desc: 'Oil changes, tune-ups, filters, fluids, belts and hoses in Keystone Heights, FL.',
    intro: 'The cheap work that saves you from the expensive work. Oil, filters, fluids, belts and hoses, Monday to Friday.',
    does: ['Oil changes, synthetic included', 'Lube and tune-ups', 'Filters and fluids', 'Belts and hoses'],
    part: 'A spin-on oil filter. It catches the grit so the oil can keep moving.',
    proof: ['Told to bring it in anytime.', 'One customer called around, dropped the car off with us, and had lunch nearby while the oil was changed.'],
    faq: [['Do I need an appointment for an oil change?', 'Call first and we’ll tell you how the day looks. We’re open Monday to Friday, 8 to 5.'], ['Do you do synthetic oil?', 'Yes. Tell us the vehicle when you call.']] },
  { id: 'alignment', symptom: 'It pulls to one side', name: 'Alignment & tires', short: 'Alignment & tires', img: 'g14',
    line: 'Wheel alignments on our drive-on rack, plus tire work.',
    title: 'Wheel Alignment & Tires in Keystone Heights, FL', desc: 'Wheel alignments on a drive-on rack, plus tire work, in Keystone Heights, FL.',
    intro: 'If you’re holding the wheel off-center to go straight, your tires are paying for it. We set alignments on our own drive-on rack.',
    does: ['Wheel alignments', 'Tire work', 'Trailer tires'],
    part: 'A wheel drifting out of line, then set straight again.',
    proof: ['A rack that takes the big stuff.', 'It has held pickups, SUVs and a Class C motorhome. The photos are in our gallery.'],
    faq: [['Can you align a truck?', 'Yes. Our photos show an F-150 and a Silverado up on the rack.'], ['Do you do trailer tires?', 'Customers have mentioned trailer tire work. Call with the size and we’ll go over it.']] },
];

export const PHOTOS = [['g24', 'Jayco Class C motorhome', 'A Jayco Class C motorhome up on the drive-on rack'], ['g22', 'Chevy Silverado', 'A white Chevrolet Silverado raised on the rack against a blue sky'], ['g06', 'Ford F-150', 'A red Ford F-150 on the alignment rack beside the alignment machine'], ['g19', 'C5 Corvette', 'A white C5 Corvette in the lot with an SUV raised behind it'], ['g08', 'Shelby Mustang', 'A black Shelby Mustang with the hood open in the shop'], ['g09', 'Honda, drivetrain out', 'A silver Honda on a lift mid-repair with drivetrain parts on a stand'], ['g07', 'Mercedes-Benz', 'A silver Mercedes-Benz on a two-post lift with the hood up'], ['g04', 'Chevy Silverado', 'A dark blue Chevrolet Silverado parked between the lift posts'],
  ['g17', 'The shop', 'The Turner’s Automotive lot, with the shop building and the long covered bays'], ['g01', 'Lifted Chevy pickup', 'A lifted black pickup beside a blue two-post lift outside the covered bays'], ['g16', 'Jeep Wrangler', 'A lifted black Jeep Wrangler on off-road tires outside the bays'], ['g14', 'GMC Acadia', 'A black GMC Acadia up on the alignment rack with the hood open'], ['g15', 'Ram dually', 'A white Ram dually pickup with the hood open for engine work'], ['g20', 'Mazda RX-7', 'A red Mazda RX-7 with the hood up and the engine showing'], ['g10', 'Class C motorhome', 'A Class C motorhome with the hood open for engine work'], ['g23', 'Mustang GT', 'A white Ford Mustang GT parked between the lift posts'], ['g05', 'Chevy Silverado', 'A Chevrolet Silverado raised on a lift with the hood open'], ['g12', 'Ford Escape', 'A silver Ford Escape inside the enclosed bay beside lift posts and tools'], ['g25', 'Lifted Chevy pickup', 'A lifted black Chevrolet pickup next to a blue two-post lift'], ['g21', 'Honda Civic', 'A black Honda Civic coupe with the hood up under the canopy'], ['g11', 'Ford F-150', 'An older maroon Ford F-150 waiting under the shop canopy']];

// Short excerpts, word for word, from the shop's five-star Google reviews.
export const REVIEWS = [
  ['You will NOT get ripped off here!', 'Adam Batchelor', 'xl'],
  ['They got my business for life!', 'YuMad Bro?', 'm'],
  ['the mechanic took the time to show me the broken part', 'Joy Davis', 'l'],
  ['They didn’t pressure us into any extra work', 'Stephanie Roop', 'l'],
  ['great work, quick turnaround, and great prices!!', 'Steven Skinner', 'm'],
  ['My car was ready quick.', 'Deanna shea', 'm'],
  ['5 stars are not enough to say about Joey and his team', 'Kevin Takach', 'l'],
  ['Their service is fast and reliable.', 'Ashley Nicole', 'm'],
  ['plus they helped getting me to and from my camp site', 'Paul Davis', 'l'],
  ['I will definitely be returning!', 'Yordanos Afework', 'm'],
];
export const TOPICS = [['Courteous staff', 14], ['Problem diagnosis', 13], ['Transmission repair', 5], ['Check engine light repair', 2]];

export const AREAS = JSON.parse(readFileSync(new URL('./areas.json', import.meta.url)));
export const GROUPS = {
  'melrose-florahome': { h: 'Melrose, Florahome and the lakes', where: 'South and southeast', t: 'Melrose, Florahome & Putnam Hall', p: 'The closest towns to the shop. State Road 100 runs east through Putnam Hall, Grandin and Florahome, and Melrose sits to the south.' },
  'interlachen-hawthorne': { h: 'Interlachen, McMeekin and Hawthorne', where: 'South, along SR 20', t: 'Interlachen, Hawthorne & nearby Putnam towns', p: 'State Road 20 ties these together, running through Hawthorne and Interlachen on its way to Palatka.' },
  'palatka': { h: 'Palatka and the St. Johns River', where: 'East and southeast', t: 'Palatka & the St. Johns River', p: 'Palatka is the biggest town to the southeast. Past it, the river adds miles, so check the drive and not just the map.' },
  'lochloosa-citra': { h: 'Lochloosa, Cross Creek and north Marion', where: 'South and southwest', t: 'Lochloosa, Cross Creek & Citra', p: 'Lake country. The roads bend around the water, so some of these drives run well past the straight-line distance.' },
  'starke-bradford-union': { h: 'Starke, Bradford and Union County', where: 'West and northwest', t: 'Starke, Hampton & Lake Butler', p: 'State Road 100 runs from Keystone Heights through Starke and on toward Lake Butler. Theressa is the closest of the group.' },
  'waldo': { h: 'Waldo and east Alachua', where: 'West', t: 'Waldo & East Alachua', p: 'Close on the map, longer on the road. Waldo sits on US 301, and Bell is a good deal farther out in Gilchrist County.' },
  'northeast-clay': { h: 'Northeast Clay', where: 'North and northeast', t: 'Penney Farms, Middleburg & Green Cove Springs', p: 'State Road 21 heads north to Middleburg. Penney Farms, Asbury Lake and Green Cove Springs sit farther up that side of the county.' },
};
export const TOWNS = {
  grandin: 'Grandin is on State Road 100, east of Keystone Heights. Putnam Hall comes first on the way in, and Florahome is a few miles farther out.',
  florahome: 'Florahome is the far end of this stretch of State Road 100. You’ll pass Grandin and Putnam Hall on the way to us.',
  melrose: 'Melrose sits where Putnam, Alachua, Bradford and Clay counties meet, and it’s one of the closest towns to the shop.',
  'orange-heights': 'Orange Heights is on the Alachua County side, southwest of us and closer in than Hawthorne.',
  hawthorne: 'Hawthorne is on State Road 20 in Alachua County. Orange Heights is on the way, a little closer to the shop.',
  interlachen: 'Interlachen is on State Road 20 in Putnam County, southeast of Keystone Heights.',
  palatka: 'Palatka is the largest town to our southeast, on the St. Johns River.',
  earleton: 'Earleton is only a few miles off in a straight line. The road takes the long way round, so allow a bit more time than the map suggests.',
  waldo: 'Waldo is on US 301, west of Keystone Heights. The drive is about twice the straight-line distance.',
  bell: 'Bell is our farthest listed town, out on US 129 in Gilchrist County. Call before you make the trip so we’re ready for you.',
  hampton: 'Hampton is in Bradford County, and it’s closer to us than Starke is.',
  starke: 'Starke is the Bradford County seat, where State Road 100 crosses US 301. Take SR 100 and it’s one road to Keystone Heights.',
  lawtey: 'Lawtey is north of Starke on US 301. Come down through Starke, then pick up State Road 100.',
  raiford: 'Raiford is in Union County, out past Starke.',
  'lake-butler': 'Lake Butler is the Union County seat. State Road 100 brings you through Starke and on to Keystone Heights.',
  middleburg: 'Middleburg is north of us in Clay County. State Road 21 runs straight down to Keystone Heights.',
};
export const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-');
