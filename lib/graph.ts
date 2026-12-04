export type NodeType =
  | 'gate'
  | 'junction'
  | 'room'
  | 'stairs'
  | 'lift'
  | 'office'
  | 'lab'
  | 'restroom';

export type EdgeType = 'walk' | 'stairs' | 'lift';

export type Node = {
  id: string;
  floor: number;
  name: string;
  x: number;
  y: number;
  type: NodeType;
  accessible?: boolean;
  description?: string;
};

export type Edge = {
  id?: number | string;
  a: string;
  b: string;
  distance: number;
  type: EdgeType;
  accessible?: boolean;
  directed?: boolean;
};

export type Floor = {
  id: number;
  name: string;
  map_url?: string | null;
  notes?: string | null;
};

export type PlaceCategory = 'classroom' | 'lab' | 'office' | 'restroom' | 'facility';

export type Place = {
  id?: number | string;
  node_id: string;
  name: string;
  aliases: string[];
  department?: string | null;
  category: PlaceCategory;
};

// ============================================================================
// DEMO DATA (SCET Academic Building Floor Plan — Demo Geometry)
// Coordinates calibrated to SVG viewBox 0 0 540 430
// ============================================================================

export const demoFloors: Floor[] = [
  { id: 0, name: 'Ground Floor', notes: 'Main Entry Gate, Admin, Principal, Library, Canteen & Ground Labs' },
  { id: 1, name: 'First Floor', notes: 'Department of Civil Engineering (F-16 to F-28)' },
  { id: 2, name: 'Second Floor', notes: 'Electronics, Computer Labs, Seminar Hall & Classrooms (S-19 to S-44)' },
];

export const nodes: Node[] = [
  // --- Ground Floor (Floor 0) ---
  { id: 'GATE_MAIN', floor: 0, name: 'Main Entry Gate', x: 250, y: 392, type: 'gate', accessible: true },
  { id: 'GATE', floor: 0, name: 'Main Gate', x: 250, y: 392, type: 'gate', accessible: true },

  // South Wing
  { id: 'G_TRUST', floor: 0, name: 'Trust Office', x: 75, y: 355, type: 'office', accessible: true },
  { id: 'G_ADMIN', floor: 0, name: 'Admin Office', x: 150, y: 355, type: 'office', accessible: true },
  { id: 'G_PRINCIPAL', floor: 0, name: 'Principal Office', x: 215, y: 355, type: 'office', accessible: true },
  { id: 'G_RECEPTION', floor: 0, name: 'Reception', x: 270, y: 355, type: 'office', accessible: true },
  { id: 'G_CSE_LAB', floor: 0, name: 'CSE Lab', x: 335, y: 355, type: 'lab', accessible: true },
  { id: 'G_MAIN_LAB', floor: 0, name: 'Main Lab', x: 425, y: 355, type: 'lab', accessible: true },

  // West Wing
  { id: 'G_COMMUNITY_LAB', floor: 0, name: 'Community Lab', x: 95, y: 295, type: 'lab', accessible: true },
  { id: 'G_RESTROOM', floor: 0, name: 'Ground Floor Restrooms', x: 70, y: 265, type: 'restroom', accessible: true },
  { id: 'G_STAIRS_WEST', floor: 0, name: 'West Stairs', x: 70, y: 240, type: 'stairs', accessible: false },
  { id: 'G_GCR', floor: 0, name: 'Girls Common Room (GCR)', x: 70, y: 205, type: 'room', accessible: true },
  { id: 'G_STAFF_ROOM', floor: 0, name: 'Staff Room', x: 70, y: 175, type: 'office', accessible: true },
  { id: 'G_ELEC_LAB', floor: 0, name: 'Electrical Lab', x: 70, y: 125, type: 'lab', accessible: true },

  // Center Atrium (around Bappa Murti courtyard)
  { id: 'G_SPORTS', floor: 0, name: 'Sports Room', x: 215, y: 175, type: 'room', accessible: true },
  { id: 'G_STAFF_DEPT', floor: 0, name: 'Staff & Dept Block', x: 215, y: 205, type: 'office', accessible: true },

  // North Wing
  { id: 'G_BOOK_SHOP', floor: 0, name: 'Book Shop', x: 95, y: 70, type: 'room', accessible: true },
  { id: 'G_LIBRARY', floor: 0, name: 'Central Library', x: 215, y: 115, type: 'room', accessible: true },
  { id: 'G_CANTEEN', floor: 0, name: 'Canteen', x: 390, y: 70, type: 'room', accessible: true },

  // East Wing
  { id: 'G_CHEM_LAB', floor: 0, name: 'Chemistry Lab', x: 400, y: 125, type: 'lab', accessible: true },
  { id: 'G_GRAPHICS_LAB', floor: 0, name: 'Graphics Lab', x: 405, y: 175, type: 'lab', accessible: true },
  { id: 'G_AUTO_LAB', floor: 0, name: 'Automobile Lab', x: 470, y: 175, type: 'lab', accessible: true },
  { id: 'G_DESIGN_LAB', floor: 0, name: 'Design Lab', x: 400, y: 215, type: 'lab', accessible: true },
  { id: 'G_STAIRS', floor: 0, name: 'Ground Stairs', x: 445, y: 250, type: 'stairs', accessible: false },
  { id: 'G_LIFT', floor: 0, name: 'Ground Elevator', x: 445, y: 280, type: 'lift', accessible: true },

  // Corridor Junctions
  { id: 'G_J1', floor: 0, name: 'Ground Main Corridor Junction', x: 270, y: 325, type: 'junction', accessible: true },
  { id: 'G_CORR_WEST', floor: 0, name: 'Ground West Corridor', x: 125, y: 325, type: 'junction', accessible: true },
  { id: 'G_CORR_NORTH', floor: 0, name: 'Ground North Corridor', x: 270, y: 145, type: 'junction', accessible: true },
  { id: 'G_CORR_EAST', floor: 0, name: 'Ground East Corridor', x: 365, y: 275, type: 'junction', accessible: true },

  // --- First Floor (Floor 1 — Department of Civil Engineering) ---
  // West
  { id: 'F1_F16', floor: 1, name: 'Room F-16 (Geotech Lab)', x: 110, y: 305, type: 'lab', accessible: true },
  { id: 'F1_F17', floor: 1, name: 'Room F-17 (Surveying Lab)', x: 110, y: 245, type: 'lab', accessible: true },
  { id: 'F1_F18', floor: 1, name: 'Room F-18 (Structural Analysis Lab)', x: 110, y: 185, type: 'lab', accessible: true },
  { id: 'F1_F21', floor: 1, name: 'Room F-21 (Engg Mechanics Lab)', x: 100, y: 115, type: 'lab', accessible: true },

  // North-Center
  { id: 'F1_F20', floor: 1, name: 'Room F-20 (Class Room [CE])', x: 200, y: 90, type: 'room', accessible: true },
  { id: 'F1_F19', floor: 1, name: 'Room F-19 (Class Room [CE])', x: 200, y: 135, type: 'room', accessible: true },

  // East
  { id: 'F1_F22', floor: 1, name: 'Room F-22 (Concrete Tech & Transportation Lab)', x: 395, y: 105, type: 'lab', accessible: true },
  { id: 'F1_F24', floor: 1, name: 'Room F-24 (Civil Head & Dept Office)', x: 335, y: 175, type: 'office', accessible: true },
  { id: 'F1_F23', floor: 1, name: 'Room F-23 (Engg Geology Lab)', x: 420, y: 175, type: 'lab', accessible: true },
  { id: 'F1_F25', floor: 1, name: 'Room F-25 (Class Room [CE])', x: 335, y: 245, type: 'room', accessible: true },
  { id: 'F1_F26', floor: 1, name: 'Room F-26 (Environmental Engg Lab)', x: 420, y: 245, type: 'lab', accessible: true },

  // SE Transitions & Toilets
  { id: 'F1_LIFT', floor: 1, name: 'First Floor Elevator', x: 370, y: 295, type: 'lift', accessible: true },
  { id: 'F1_STAIRS', floor: 1, name: 'First Floor Stairs', x: 425, y: 295, type: 'stairs', accessible: false },
  { id: 'F1_F27', floor: 1, name: 'Room F-27 (Boys Toilet)', x: 395, y: 340, type: 'restroom', accessible: true },
  { id: 'F1_F28', floor: 1, name: 'Room F-28 (Girls Toilet)', x: 395, y: 375, type: 'restroom', accessible: true },

  // Corridors
  { id: 'F1_J1', floor: 1, name: 'First Floor Main Junction', x: 275, y: 275, type: 'junction', accessible: true },
  { id: 'F1_CORR_WEST', floor: 1, name: 'First Floor North-West Corridor', x: 275, y: 145, type: 'junction', accessible: true },

  // --- Second Floor (Floor 2) ---
  // NW
  { id: 'F2_S20', floor: 2, name: 'Room S-20 (Advance Digital System Design & Project Lab)', x: 135, y: 75, type: 'lab', accessible: true },
  { id: 'F2_S19', floor: 2, name: 'Room S-19 (Seminar Hall)', x: 135, y: 145, type: 'room', accessible: true },

  // NE
  { id: 'F2_STAIRS', floor: 2, name: 'Second Floor Stairs', x: 415, y: 85, type: 'stairs', accessible: false },
  { id: 'F2_LIFT', floor: 2, name: 'Second Floor Elevator', x: 415, y: 110, type: 'lift', accessible: true },
  { id: 'F2_S32', floor: 2, name: 'Room S-32 (Gents Toilet)', x: 465, y: 75, type: 'restroom', accessible: true },
  { id: 'F2_S33', floor: 2, name: 'Room S-33 (Ladies Toilet)', x: 465, y: 115, type: 'restroom', accessible: true },

  // East-Center
  { id: 'F2_S35', floor: 2, name: 'Room S-35 (Class Room)', x: 350, y: 175, type: 'room', accessible: true },
  { id: 'F2_S34', floor: 2, name: 'Room S-34 (Computer Lab / ODPPS & Software Workshop)', x: 455, y: 175, type: 'lab', accessible: true },
  { id: 'F2_S37', floor: 2, name: 'Room S-37 (Head & Dept Office)', x: 350, y: 230, type: 'office', accessible: true },
  { id: 'F2_S36', floor: 2, name: 'Room S-36 (Class Room)', x: 455, y: 230, type: 'room', accessible: true },

  // South
  { id: 'F2_S38', floor: 2, name: 'Room S-38 (Class Room)', x: 465, y: 325, type: 'room', accessible: true },
  { id: 'F2_S39', floor: 2, name: 'Room S-39 (Digital Circuit & DSP Lab)', x: 395, y: 325, type: 'lab', accessible: true },
  { id: 'F2_S40', floor: 2, name: 'Room S-40 (Electronics Devices & Workshop Lab)', x: 335, y: 325, type: 'lab', accessible: true },
  { id: 'F2_S41', floor: 2, name: 'Room S-41 (Comm Electronics & Digital Comm Lab)', x: 265, y: 375, type: 'lab', accessible: true },
  { id: 'F2_S42', floor: 2, name: 'Room S-42 (Analog Circuit & DSP Lab)', x: 160, y: 375, type: 'lab', accessible: true },
  { id: 'F2_S43', floor: 2, name: 'Room S-43 (Microprocessor & Network Lab)', x: 200, y: 315, type: 'lab', accessible: true },
  { id: 'F2_S44', floor: 2, name: 'Room S-44 (TV Engg & Microwave/Radar Lab)', x: 100, y: 315, type: 'lab', accessible: true },

  // Corridors
  { id: 'F2_J1', floor: 2, name: 'Second Floor Main Junction', x: 285, y: 265, type: 'junction', accessible: true },
  { id: 'F2_CORR_NORTH', floor: 2, name: 'Second Floor North Corridor', x: 285, y: 130, type: 'junction', accessible: true },
];

export const edges: Edge[] = [
  // --- Floor 0 Internal Walkways ---
  { a: 'GATE_MAIN', b: 'GATE', distance: 1, type: 'walk', accessible: true },
  { a: 'GATE_MAIN', b: 'G_J1', distance: 7, type: 'walk', accessible: true },
  { a: 'GATE', b: 'G_J1', distance: 7, type: 'walk', accessible: true },
  { a: 'GATE_MAIN', b: 'G_CORR_WEST', distance: 14, type: 'walk', accessible: true },
  { a: 'GATE', b: 'G_CORR_WEST', distance: 14, type: 'walk', accessible: true },
  { a: 'G_CORR_WEST', b: 'G_J1', distance: 15, type: 'walk', accessible: true },

  // South Wing
  { a: 'G_CORR_WEST', b: 'G_TRUST', distance: 6, type: 'walk', accessible: true },
  { a: 'G_CORR_WEST', b: 'G_ADMIN', distance: 4, type: 'walk', accessible: true },
  { a: 'G_J1', b: 'G_PRINCIPAL', distance: 6, type: 'walk', accessible: true },
  { a: 'G_J1', b: 'G_RECEPTION', distance: 3, type: 'walk', accessible: true },
  { a: 'G_J1', b: 'G_CSE_LAB', distance: 7, type: 'walk', accessible: true },
  { a: 'G_CSE_LAB', b: 'G_MAIN_LAB', distance: 9, type: 'walk', accessible: true },
  { a: 'G_CORR_EAST', b: 'G_MAIN_LAB', distance: 10, type: 'walk', accessible: true },

  // West Wing
  { a: 'G_CORR_WEST', b: 'G_COMMUNITY_LAB', distance: 4, type: 'walk', accessible: true },
  { a: 'G_COMMUNITY_LAB', b: 'G_RESTROOM', distance: 4, type: 'walk', accessible: true },
  { a: 'G_RESTROOM', b: 'G_STAIRS_WEST', distance: 3, type: 'walk', accessible: true },
  { a: 'G_STAIRS_WEST', b: 'G_GCR', distance: 4, type: 'walk', accessible: true },
  { a: 'G_GCR', b: 'G_STAFF_ROOM', distance: 3, type: 'walk', accessible: true },
  { a: 'G_STAFF_ROOM', b: 'G_ELEC_LAB', distance: 5, type: 'walk', accessible: true },
  { a: 'G_ELEC_LAB', b: 'G_BOOK_SHOP', distance: 6, type: 'walk', accessible: true },

  // Central Spine & Atrium
  { a: 'G_J1', b: 'G_CORR_NORTH', distance: 18, type: 'walk', accessible: true },
  { a: 'G_J1', b: 'G_CORR_EAST', distance: 11, type: 'walk', accessible: true },
  { a: 'G_CORR_NORTH', b: 'G_SPORTS', distance: 6, type: 'walk', accessible: true },
  { a: 'G_SPORTS', b: 'G_STAFF_DEPT', distance: 3, type: 'walk', accessible: true },
  { a: 'G_STAFF_DEPT', b: 'G_STAFF_ROOM', distance: 15, type: 'walk', accessible: true },

  // North Wing
  { a: 'G_CORR_NORTH', b: 'G_LIBRARY', distance: 6, type: 'walk', accessible: true },
  { a: 'G_LIBRARY', b: 'G_BOOK_SHOP', distance: 13, type: 'walk', accessible: true },
  { a: 'G_CORR_NORTH', b: 'G_CANTEEN', distance: 14, type: 'walk', accessible: true },
  { a: 'G_CORR_NORTH', b: 'G_CHEM_LAB', distance: 13, type: 'walk', accessible: true },

  // East Wing
  { a: 'G_CORR_EAST', b: 'G_STAIRS', distance: 8, type: 'walk', accessible: true },
  { a: 'G_CORR_EAST', b: 'G_LIFT', distance: 8, type: 'walk', accessible: true },
  { a: 'G_STAIRS', b: 'G_LIFT', distance: 3, type: 'walk', accessible: true },
  { a: 'G_CORR_EAST', b: 'G_DESIGN_LAB', distance: 7, type: 'walk', accessible: true },
  { a: 'G_DESIGN_LAB', b: 'G_GRAPHICS_LAB', distance: 4, type: 'walk', accessible: true },
  { a: 'G_GRAPHICS_LAB', b: 'G_AUTO_LAB', distance: 7, type: 'walk', accessible: true },
  { a: 'G_GRAPHICS_LAB', b: 'G_CHEM_LAB', distance: 5, type: 'walk', accessible: true },
  { a: 'G_CHEM_LAB', b: 'G_CANTEEN', distance: 6, type: 'walk', accessible: true },

  // --- Floor Transitions (Stairs vs. Lifts) ---
  { a: 'G_STAIRS', b: 'F1_STAIRS', distance: 6, type: 'stairs', accessible: false },
  { a: 'F1_STAIRS', b: 'F2_STAIRS', distance: 6, type: 'stairs', accessible: false },
  { a: 'G_LIFT', b: 'F1_LIFT', distance: 12, type: 'lift', accessible: true },
  { a: 'F1_LIFT', b: 'F2_LIFT', distance: 12, type: 'lift', accessible: true },

  // --- Floor 1 Internal Walkways ---
  { a: 'F1_STAIRS', b: 'F1_LIFT', distance: 6, type: 'walk', accessible: true },
  { a: 'F1_LIFT', b: 'F1_J1', distance: 10, type: 'walk', accessible: true },
  { a: 'F1_STAIRS', b: 'F1_J1', distance: 15, type: 'walk', accessible: true },
  { a: 'F1_STAIRS', b: 'F1_F27', distance: 5, type: 'walk', accessible: true },
  { a: 'F1_LIFT', b: 'F1_F27', distance: 5, type: 'walk', accessible: true },
  { a: 'F1_F27', b: 'F1_F28', distance: 4, type: 'walk', accessible: true },
  { a: 'F1_J1', b: 'F1_CORR_WEST', distance: 13, type: 'walk', accessible: true },

  // Floor 1 East
  { a: 'F1_J1', b: 'F1_F25', distance: 7, type: 'walk', accessible: true },
  { a: 'F1_F25', b: 'F1_F26', distance: 9, type: 'walk', accessible: true },
  { a: 'F1_CORR_WEST', b: 'F1_F24', distance: 7, type: 'walk', accessible: true },
  { a: 'F1_F24', b: 'F1_F23', distance: 9, type: 'walk', accessible: true },
  { a: 'F1_CORR_WEST', b: 'F1_F22', distance: 13, type: 'walk', accessible: true },

  // Floor 1 West & North-Center
  { a: 'F1_J1', b: 'F1_F16', distance: 17, type: 'walk', accessible: true },
  { a: 'F1_F16', b: 'F1_F17', distance: 6, type: 'walk', accessible: true },
  { a: 'F1_F17', b: 'F1_F18', distance: 6, type: 'walk', accessible: true },
  { a: 'F1_F18', b: 'F1_CORR_WEST', distance: 17, type: 'walk', accessible: true },
  { a: 'F1_F18', b: 'F1_F21', distance: 7, type: 'walk', accessible: true },
  { a: 'F1_CORR_WEST', b: 'F1_F19', distance: 8, type: 'walk', accessible: true },
  { a: 'F1_F19', b: 'F1_F20', distance: 5, type: 'walk', accessible: true },
  { a: 'F1_F20', b: 'F1_F21', distance: 10, type: 'walk', accessible: true },

  // --- Floor 2 Internal Walkways ---
  { a: 'F2_STAIRS', b: 'F2_LIFT', distance: 3, type: 'walk', accessible: true },
  { a: 'F2_STAIRS', b: 'F2_S32', distance: 5, type: 'walk', accessible: true },
  { a: 'F2_LIFT', b: 'F2_S33', distance: 5, type: 'walk', accessible: true },
  { a: 'F2_STAIRS', b: 'F2_CORR_NORTH', distance: 14, type: 'walk', accessible: true },
  { a: 'F2_LIFT', b: 'F2_CORR_NORTH', distance: 13, type: 'walk', accessible: true },
  { a: 'F2_CORR_NORTH', b: 'F2_J1', distance: 14, type: 'walk', accessible: true },

  // Floor 2 NW
  { a: 'F2_CORR_NORTH', b: 'F2_S19', distance: 15, type: 'walk', accessible: true },
  { a: 'F2_S19', b: 'F2_S20', distance: 7, type: 'walk', accessible: true },

  // Floor 2 East-Center
  { a: 'F2_CORR_NORTH', b: 'F2_S35', distance: 8, type: 'walk', accessible: true },
  { a: 'F2_S35', b: 'F2_S34', distance: 11, type: 'walk', accessible: true },
  { a: 'F2_J1', b: 'F2_S37', distance: 7, type: 'walk', accessible: true },
  { a: 'F2_S37', b: 'F2_S36', distance: 11, type: 'walk', accessible: true },
  { a: 'F2_S35', b: 'F2_S37', distance: 6, type: 'walk', accessible: true },

  // Floor 2 South
  { a: 'F2_J1', b: 'F2_S40', distance: 8, type: 'walk', accessible: true },
  { a: 'F2_S40', b: 'F2_S39', distance: 6, type: 'walk', accessible: true },
  { a: 'F2_S39', b: 'F2_S38', distance: 7, type: 'walk', accessible: true },
  { a: 'F2_J1', b: 'F2_S41', distance: 11, type: 'walk', accessible: true },
  { a: 'F2_S41', b: 'F2_S42', distance: 11, type: 'walk', accessible: true },
  { a: 'F2_J1', b: 'F2_S43', distance: 10, type: 'walk', accessible: true },
  { a: 'F2_S43', b: 'F2_S44', distance: 10, type: 'walk', accessible: true },
];

export const demoPlaces: Place[] = [
  // Ground Floor
  {
    node_id: 'GATE_MAIN',
    name: 'Main Entry Gate',
    aliases: ['Gate', 'Entrance', 'Security Check', 'Main Gate'],
    department: 'Campus Security',
    category: 'facility',
  },
  {
    node_id: 'G_ADMIN',
    name: 'Admin Office',
    aliases: ['Administration', 'Accounts', 'Registrar', 'Student Section'],
    department: 'Administration',
    category: 'office',
  },
  {
    node_id: 'G_PRINCIPAL',
    name: 'Principal Office',
    aliases: ['Principal', 'Dean Office', 'Director'],
    department: 'Administration',
    category: 'office',
  },
  {
    node_id: 'G_TRUST',
    name: 'Trust Office',
    aliases: ['Trust', 'Management Office'],
    department: 'Administration',
    category: 'office',
  },
  {
    node_id: 'G_RECEPTION',
    name: 'Reception',
    aliases: ['Help Desk', 'Front Desk', 'Enquiry'],
    department: 'Administration',
    category: 'office',
  },
  {
    node_id: 'G_CSE_LAB',
    name: 'CSE Lab (Ground Floor)',
    aliases: ['Ground CSE Lab', 'Computer Lab Ground'],
    department: 'Computer Science',
    category: 'lab',
  },
  {
    node_id: 'G_MAIN_LAB',
    name: 'Main Lab',
    aliases: ['Central Lab', 'Ground Main Lab'],
    department: 'General Engineering',
    category: 'lab',
  },
  {
    node_id: 'G_LIBRARY',
    name: 'Central Library',
    aliases: ['Library', 'Reading Hall', 'Books', 'Digital Library'],
    department: 'Library Services',
    category: 'facility',
  },
  {
    node_id: 'G_CANTEEN',
    name: 'Canteen',
    aliases: ['Cafeteria', 'Food Court', 'Mess'],
    department: 'Campus Facilities',
    category: 'facility',
  },
  {
    node_id: 'G_BOOK_SHOP',
    name: 'Book Shop',
    aliases: ['Stationery', 'Store', 'Xerox'],
    department: 'Campus Facilities',
    category: 'facility',
  },
  {
    node_id: 'G_SPORTS',
    name: 'Sports Room',
    aliases: ['Gymkhana', 'Sports', 'Bappa Murti Courtyard'],
    department: 'Student Activities',
    category: 'facility',
  },
  {
    node_id: 'G_GCR',
    name: 'Girls Common Room (GCR)',
    aliases: ['GCR', 'Girls Room'],
    department: 'Student Facilities',
    category: 'facility',
  },
  {
    node_id: 'G_RESTROOM',
    name: 'Ground Floor Restrooms',
    aliases: ['Washroom', 'Toilet', 'Lavatory'],
    department: 'Facilities',
    category: 'restroom',
  },
  {
    node_id: 'G_ELEC_LAB',
    name: 'Electrical Lab',
    aliases: ['EE Lab', 'Electrical Engineering Lab'],
    department: 'Electrical Engineering',
    category: 'lab',
  },
  {
    node_id: 'G_CHEM_LAB',
    name: 'Chemistry Lab',
    aliases: ['Applied Chemistry Lab'],
    department: 'Applied Sciences',
    category: 'lab',
  },
  {
    node_id: 'G_GRAPHICS_LAB',
    name: 'Graphics Lab',
    aliases: ['Engineering Graphics', 'Drawing Hall'],
    department: 'General Engineering',
    category: 'lab',
  },
  {
    node_id: 'G_AUTO_LAB',
    name: 'Automobile Lab',
    aliases: ['Auto Lab', 'Mechanical Auto'],
    department: 'Mechanical / Automobile',
    category: 'lab',
  },
  {
    node_id: 'G_DESIGN_LAB',
    name: 'Design Lab',
    aliases: ['CAD Lab', 'Engineering Design'],
    department: 'General Engineering',
    category: 'lab',
  },

  // First Floor (Civil Engineering)
  {
    node_id: 'F1_F16',
    name: 'Room F-16 (Geotech Lab)',
    aliases: ['F16', 'Geotech Lab', 'Geotechnical Lab'],
    department: 'Civil Engineering',
    category: 'lab',
  },
  {
    node_id: 'F1_F17',
    name: 'Room F-17 (Surveying Lab)',
    aliases: ['F17', 'Surveying Lab'],
    department: 'Civil Engineering',
    category: 'lab',
  },
  {
    node_id: 'F1_F18',
    name: 'Room F-18 (Structural Analysis Lab)',
    aliases: ['F18', 'Structural Lab', 'SOM Lab'],
    department: 'Civil Engineering',
    category: 'lab',
  },
  {
    node_id: 'F1_F19',
    name: 'Room F-19 (Class Room [CE])',
    aliases: ['F19', 'CE Class F19'],
    department: 'Civil Engineering',
    category: 'classroom',
  },
  {
    node_id: 'F1_F20',
    name: 'Room F-20 (Class Room [CE])',
    aliases: ['F20', 'CE Class F20'],
    department: 'Civil Engineering',
    category: 'classroom',
  },
  {
    node_id: 'F1_F21',
    name: 'Room F-21 (Engg Mechanics Lab)',
    aliases: ['F21', 'Mechanics Lab'],
    department: 'Civil Engineering',
    category: 'lab',
  },
  {
    node_id: 'F1_F22',
    name: 'Room F-22 (Concrete Tech & Transportation Lab)',
    aliases: ['F22', 'Concrete Lab', 'Transportation Lab'],
    department: 'Civil Engineering',
    category: 'lab',
  },
  {
    node_id: 'F1_F23',
    name: 'Room F-23 (Engg Geology Lab)',
    aliases: ['F23', 'Geology Lab'],
    department: 'Civil Engineering',
    category: 'lab',
  },
  {
    node_id: 'F1_F24',
    name: 'Room F-24 (Civil Head & Dept Office)',
    aliases: ['F24', 'Civil HOD', 'Civil Dept Office'],
    department: 'Civil Engineering',
    category: 'office',
  },
  {
    node_id: 'F1_F25',
    name: 'Room F-25 (Class Room [CE])',
    aliases: ['F25', 'CE Class F25'],
    department: 'Civil Engineering',
    category: 'classroom',
  },
  {
    node_id: 'F1_F26',
    name: 'Room F-26 (Environmental Engg Lab)',
    aliases: ['F26', 'Environmental Lab'],
    department: 'Civil Engineering',
    category: 'lab',
  },
  {
    node_id: 'F1_F27',
    name: 'Room F-27 (Boys Toilet)',
    aliases: ['F27', 'First Floor Boys Washroom'],
    department: 'Facilities',
    category: 'restroom',
  },
  {
    node_id: 'F1_F28',
    name: 'Room F-28 (Girls Toilet)',
    aliases: ['F28', 'First Floor Girls Washroom', 'First Floor Restrooms'],
    department: 'Facilities',
    category: 'restroom',
  },

  // Second Floor
  {
    node_id: 'F2_S19',
    name: 'Room S-19 (Seminar Hall)',
    aliases: ['S19', 'Seminar Hall', 'Auditorium'],
    department: 'Academics',
    category: 'facility',
  },
  {
    node_id: 'F2_S20',
    name: 'Room S-20 (Advance Digital System Design & Project Lab)',
    aliases: ['S20', 'Project Lab', 'Digital System Lab', 'Lab 204'],
    department: 'Electronics / CS',
    category: 'lab',
  },
  {
    node_id: 'F2_S32',
    name: 'Room S-32 (Gents Toilet)',
    aliases: ['S32', 'Second Floor Boys Washroom'],
    department: 'Facilities',
    category: 'restroom',
  },
  {
    node_id: 'F2_S33',
    name: 'Room S-33 (Ladies Toilet)',
    aliases: ['S33', 'Second Floor Girls Washroom'],
    department: 'Facilities',
    category: 'restroom',
  },
  {
    node_id: 'F2_S34',
    name: 'Room S-34 (Computer Lab / ODPPS & Software Workshop)',
    aliases: ['S34', 'Room S34', 'Computer Lab 201', 'ODPPS Lab', 'Software Workshop', 'CS Lab'],
    department: 'Computer Science',
    category: 'lab',
  },
  {
    node_id: 'F2_S35',
    name: 'Room S-35 (Class Room)',
    aliases: ['S35', 'Room S35'],
    department: 'Electronics / CS',
    category: 'classroom',
  },
  {
    node_id: 'F2_S36',
    name: 'Room S-36 (Class Room)',
    aliases: ['S36', 'Room S36'],
    department: 'Electronics / CS',
    category: 'classroom',
  },
  {
    node_id: 'F2_S37',
    name: 'Room S-37 (Head & Dept Office)',
    aliases: ['S37', 'HOD Office', 'Department Office', 'CS Dept'],
    department: 'Electronics / CS',
    category: 'office',
  },
  {
    node_id: 'F2_S38',
    name: 'Room S-38 (Class Room)',
    aliases: ['S38', 'Room S38'],
    department: 'Electronics',
    category: 'classroom',
  },
  {
    node_id: 'F2_S39',
    name: 'Room S-39 (Digital Circuit & DSP Lab)',
    aliases: ['S39', 'DSP Lab', 'Digital Circuit Lab'],
    department: 'Electronics',
    category: 'lab',
  },
  {
    node_id: 'F2_S40',
    name: 'Room S-40 (Electronics Devices & Workshop Lab)',
    aliases: ['S40', 'Electronics Workshop'],
    department: 'Electronics',
    category: 'lab',
  },
  {
    node_id: 'F2_S41',
    name: 'Room S-41 (Comm Electronics & Digital Comm Lab)',
    aliases: ['S41', 'Communication Lab'],
    department: 'Electronics',
    category: 'lab',
  },
  {
    node_id: 'F2_S42',
    name: 'Room S-42 (Analog Circuit & DSP Lab)',
    aliases: ['S42', 'Analog Circuit Lab'],
    department: 'Electronics',
    category: 'lab',
  },
  {
    node_id: 'F2_S43',
    name: 'Room S-43 (Microprocessor & Network Lab)',
    aliases: ['S43', 'Microprocessor Lab', 'Network Lab'],
    department: 'Electronics / CS',
    category: 'lab',
  },
  {
    node_id: 'F2_S44',
    name: 'Room S-44 (TV Engg & Microwave/Radar Lab)',
    aliases: ['S44', 'Microwave Lab', 'Radar Lab'],
    department: 'Electronics',
    category: 'lab',
  },
];

// ============================================================================
// LEGACY QR & PHYSICAL SIGNAGE ALIAS MAP
// Ensures printed/legacy QR codes resolve seamlessly to canonical SCET node IDs
// ============================================================================
export const NODE_ALIASES: Record<string, string> = {
  // Entrance
  MAIN_GATE: 'GATE_MAIN',

  // Ground Floor legacy aliases
  F2_LIBRARY: 'G_LIBRARY',
  LIBRARY: 'G_LIBRARY',
  DIGITAL_LIBRARY: 'G_LIBRARY',

  // First Floor (Civil Engg F-16..F-28)
  G_F16: 'F1_F16',
  F16: 'F1_F16',
  F_16: 'F1_F16',
  ROOM_F16: 'F1_F16',
  G_ROOM_101: 'F1_F16',
  '101': 'F1_F16',
  ROOM_101: 'F1_F16',

  F17: 'F1_F17',
  F_17: 'F1_F17',
  F18: 'F1_F18',
  F_18: 'F1_F18',
  F19: 'F1_F19',
  F_19: 'F1_F19',
  F20: 'F1_F20',
  F_20: 'F1_F20',

  G_F21: 'F1_F21',
  F21: 'F1_F21',
  F_21: 'F1_F21',
  ROOM_F21: 'F1_F21',
  G_ROOM_102: 'F1_F21',
  '102': 'F1_F21',
  ROOM_102: 'F1_F21',

  F22: 'F1_F22',
  F_22: 'F1_F22',
  F23: 'F1_F23',
  F_23: 'F1_F23',
  F24: 'F1_F24',
  F_24: 'F1_F24',
  F25: 'F1_F25',
  F_25: 'F1_F25',
  F26: 'F1_F26',
  F_26: 'F1_F26',
  F27: 'F1_F27',
  F_27: 'F1_F27',
  F1_RESTROOM: 'F1_F28',
  F28: 'F1_F28',
  F_28: 'F1_F28',

  // Second Floor (S-19..S-44)
  S19: 'F2_S19',
  S_19: 'F2_S19',
  SEMINAR_HALL: 'F2_S19',

  F2_LAB_204: 'F2_S20',
  S20: 'F2_S20',
  S_20: 'F2_S20',
  LAB_204: 'F2_S20',

  S32: 'F2_S32',
  S_32: 'F2_S32',
  S33: 'F2_S33',
  S_33: 'F2_S33',

  F1_S34: 'F2_S34',
  S34: 'F2_S34',
  S_34: 'F2_S34',
  ROOM_S34: 'F2_S34',
  F1_ROOM_S34: 'F2_S34',
  F2_LAB: 'F2_S34',
  F2_LAB_201: 'F2_S34',
  LAB_201: 'F2_S34',
  '201': 'F2_S34',
  CS_LAB: 'F2_S34',

  S35: 'F2_S35',
  S_35: 'F2_S35',

  F1_S36: 'F2_S36',
  S36: 'F2_S36',
  S_36: 'F2_S36',
  ROOM_S36: 'F2_S36',
  F1_ROOM_S36: 'F2_S36',

  F1_DEPT_CS: 'F2_S37',
  S37: 'F2_S37',
  S_37: 'F2_S37',

  S38: 'F2_S38',
  S_38: 'F2_S38',
  S39: 'F2_S39',
  S_39: 'F2_S39',
  S40: 'F2_S40',
  S_40: 'F2_S40',
  S41: 'F2_S41',
  S_41: 'F2_S41',
  S42: 'F2_S42',
  S_42: 'F2_S42',
  S43: 'F2_S43',
  S_43: 'F2_S43',
  S44: 'F2_S44',
  S_44: 'F2_S44',
};

// Helper to look up a node in the default or supplied node set
export function getNode(id: string, customNodes = nodes): Node | undefined {
  const direct = customNodes.find((n) => n.id === id);
  if (direct) return direct;

  const normalized = id.trim().toUpperCase().replace(/-/g, '_');
  if (!normalized) return undefined;

  const normalizedDirect = customNodes.find((n) => n.id === normalized);
  if (normalizedDirect) return normalizedDirect;

  const aliasedId = NODE_ALIASES[normalized];
  if (aliasedId) {
    return customNodes.find((n) => n.id === aliasedId);
  }

  return undefined;
}

// Helper to find an edge between two nodes
export function edgeBetween(a: string, b: string, customEdges = edges): Edge | undefined {
  const aNode = getNode(a);
  const bNode = getNode(b);
  const aId = aNode ? aNode.id : a;
  const bId = bNode ? bNode.id : b;

  return customEdges.find(
    (e) => (e.a === aId && e.b === bId) || (!e.directed && e.a === bId && e.b === aId)
  );
}

// Calculate total walking distance in meters for a path
export function getRouteDistance(path: string[], customEdges = edges): number {
  if (path.length <= 1) return 0;
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const e = edgeBetween(path[i], path[i + 1], customEdges);
    if (e) total += e.distance;
  }
  return total;
}

/**
 * Dijkstra Shortest Path Engine
 * - Computes the shortest walkable path across floors
 * - Respects directed edges
 * - When accessible=true, strictly excludes stairs and any edge marked accessible: false
 * - Returns ordered array of canonical node IDs: [start, ..., end]
 */
export function shortestPath(
  start: string,
  end: string,
  accessible = false,
  graphNodes = nodes,
  graphEdges = edges
): string[] {
  const startNode = getNode(start, graphNodes);
  const endNode = getNode(end, graphNodes);

  if (!startNode || !endNode) return [];
  const sId = startNode.id;
  const eId = endNode.id;
  if (sId === eId) return [sId];

  const dist: Record<string, number> = Object.fromEntries(
    graphNodes.map((n) => [n.id, Infinity])
  );
  const prev: Record<string, string | undefined> = {};
  const remaining = new Set(graphNodes.map((n) => n.id));

  dist[sId] = 0;

  while (remaining.size > 0) {
    let current: string | undefined;
    let best = Infinity;

    for (const id of remaining) {
      if (dist[id] < best) {
        best = dist[id];
        current = id;
      }
    }

    if (!current || best === Infinity) break;
    remaining.delete(current);
    if (current === eId) break;

    for (const e of graphEdges) {
      // Guard against non-positive/corrupt edge distance
      if (e.distance < 0) continue;

      // Accessibility check: exclude stairs and non-accessible edges
      if (accessible && (e.type === 'stairs' || e.accessible === false)) {
        continue;
      }

      // Check edge connectivity considering direction
      let next: string | undefined;
      if (e.a === current) {
        next = e.b;
      } else if (!e.directed && e.b === current) {
        next = e.a;
      }

      if (!next || !remaining.has(next)) continue;

      const candidate = dist[current] + e.distance;
      if (candidate < dist[next]) {
        dist[next] = candidate;
        prev[next] = current;
      }
    }
  }

  if (!prev[eId]) return [];

  const path = [eId];
  let cursor = eId;
  while (cursor !== sId) {
    const p = prev[cursor];
    if (!p) return [];
    path.unshift(p);
    cursor = p;
  }

  return path;
}
