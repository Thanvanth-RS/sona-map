
import { CampusData } from './types';

export const CAMPUS_DATA: CampusData = {
  nodes: [
    // --- DESTINATIONS (Buildings & Facilities) ---
    { id: 'main_entrance', name: 'Main Entrance Gate', type: 'entry', lat: 11.67488, lng: 78.12484, description: 'Sona College South Entrance' },
    { id: 'security_entrance', name: 'Academic Security Gate', type: 'entry', lat: 11.67727, lng: 78.12458, description: 'Main checkpoint for Academic blocks' },
    { id: 'hostel_gate', name: 'Hostel Main Gate', type: 'entry', lat: 11.67625, lng: 78.12410 },
    
    { id: 'it_dept', name: 'Information Technology (IT)', type: 'building', lat: 11.67771, lng: 78.12520, description: 'IT Department & Labs' },
    { id: 'cse_block', name: 'CSE Block', type: 'building', lat: 11.67782, lng: 78.12602, description: 'Computer Science and Engineering' },
    { id: 'mca_block', name: 'MCA Green Building', type: 'building', lat: 11.67797, lng: 78.12501, description: 'Green building housing MCA' },
    { id: 'mba_block', name: 'MBA Block', type: 'building', lat: 11.67846, lng: 78.12580, description: 'Management Studies' },
    { id: 'eee_dept', name: 'EEE Department', type: 'building', lat: 11.67833, lng: 78.12447 },
    { id: 'ece_dept', name: 'ECE Department', type: 'building', lat: 11.67910, lng: 78.12530 },
    { id: 'mech_dept', name: 'Mechanical Dept', type: 'building', lat: 11.67892, lng: 78.12475 },
    { id: 'civil_dept', name: 'Civil Dept', type: 'building', lat: 11.67889, lng: 78.12609 },
    
    { id: 'main_library', name: 'Central Library', type: 'facility', lat: 11.67786, lng: 78.12412, description: 'Sona Central Digital Library' },
    { id: 'auditorium', name: 'Valliappa Auditorium', type: 'facility', lat: 11.67809, lng: 78.12421 },
    { id: 'eng_canteen', name: 'Engineering Canteen', type: 'facility', lat: 11.67782, lng: 78.12612 },
    
    { id: 'boys_hostel', name: 'Valliappa Boys Hostel', type: 'building', lat: 11.67668, lng: 78.12240 },
    { id: 'girls_hostel', name: 'Girls Hostel', type: 'building', lat: 11.67653, lng: 78.12375 },

    // --- JUNCTIONS (The "Pathwar" Road System) ---
    // Main spine from South to North
    { id: 'j_entry_road', name: 'Entry Road Junction', type: 'junction', lat: 11.67550, lng: 78.12495 },
    { id: 'j_tpt', name: 'TPT Junction', type: 'junction', lat: 11.67620, lng: 78.12470 },
    { id: 'j_security_approach', name: 'Security Approach', type: 'junction', lat: 11.67710, lng: 78.12465 },
    { id: 'j_academic_plaza', name: 'Academic Plaza Center', type: 'junction', lat: 11.67780, lng: 78.12490 },
    
    // Road branches
    { id: 'j_library_turn', name: 'Library Walkway Turn', type: 'junction', lat: 11.67780, lng: 78.12440 },
    { id: 'j_cse_road', name: 'CSE/Canteen Road', type: 'junction', lat: 11.67785, lng: 78.12560 },
    { id: 'j_north_spine', name: 'North Campus Spine', type: 'junction', lat: 11.67830, lng: 78.12510 },
    { id: 'j_eee_turn', name: 'EEE Access Road', type: 'junction', lat: 11.67830, lng: 78.12460 },
    { id: 'j_upper_east', name: 'MBA/Civil Junction', type: 'junction', lat: 11.67885, lng: 78.12560 },
    
    // Hostel route
    { id: 'j_hostel_path_1', name: 'Hostel Road Entry', type: 'junction', lat: 11.67650, lng: 78.12410 },
    { id: 'j_hostel_path_2', name: 'Hostel Road Bend', type: 'junction', lat: 11.67655, lng: 78.12350 },
    { id: 'j_hostel_path_3', name: 'Boys Hostel Turn', type: 'junction', lat: 11.67665, lng: 78.12280 },
  ],
  edges: [
    // Main Entrance Spine
    { from: 'main_entrance', to: 'j_entry_road', distance: 70, type: 'outdoor' },
    { from: 'j_entry_road', to: 'j_tpt', distance: 80, type: 'outdoor' },
    { from: 'j_tpt', to: 'hostel_gate', distance: 60, type: 'outdoor' },
    { from: 'j_tpt', to: 'j_security_approach', distance: 100, type: 'outdoor' },
    { from: 'j_security_approach', to: 'security_entrance', distance: 20, type: 'outdoor' },
    
    // Academic Plaza Core
    { from: 'security_entrance', to: 'j_academic_plaza', distance: 60, type: 'outdoor' },
    { from: 'j_academic_plaza', to: 'it_dept', distance: 30, type: 'outdoor' },
    { from: 'j_academic_plaza', to: 'mca_block', distance: 20, type: 'outdoor' },
    { from: 'j_academic_plaza', to: 'j_library_turn', distance: 50, type: 'outdoor' },
    { from: 'j_library_turn', to: 'main_library', distance: 30, type: 'outdoor' },
    { from: 'j_library_turn', to: 'auditorium', distance: 40, type: 'outdoor' },
    
    // East Branch (CSE, MBA, Canteen)
    { from: 'j_academic_plaza', to: 'j_cse_road', distance: 70, type: 'outdoor' },
    { from: 'j_cse_road', to: 'cse_block', distance: 40, type: 'outdoor' },
    { from: 'j_cse_road', to: 'eng_canteen', distance: 50, type: 'outdoor' },
    { from: 'j_cse_road', to: 'j_north_spine', distance: 70, type: 'outdoor' },
    
    // North Spine (MBA, ECE, EEE, Civil, Mech)
    { from: 'j_academic_plaza', to: 'j_north_spine', distance: 60, type: 'outdoor' },
    { from: 'j_north_spine', to: 'j_eee_turn', distance: 50, type: 'outdoor' },
    { from: 'j_eee_turn', to: 'eee_dept', distance: 15, type: 'outdoor' },
    { from: 'j_north_spine', to: 'j_upper_east', distance: 70, type: 'outdoor' },
    { from: 'j_upper_east', to: 'mba_block', distance: 40, type: 'outdoor' },
    { from: 'j_upper_east', to: 'civil_dept', distance: 50, type: 'outdoor' },
    { from: 'j_upper_east', to: 'ece_dept', distance: 35, type: 'outdoor' },
    { from: 'j_north_spine', to: 'mech_dept', distance: 80, type: 'outdoor' },
    
    // Hostel Pathwar
    { from: 'hostel_gate', to: 'j_hostel_path_1', distance: 30, type: 'outdoor' },
    { from: 'j_hostel_path_1', to: 'j_hostel_path_2', distance: 60, type: 'outdoor' },
    { from: 'j_hostel_path_2', to: 'girls_hostel', distance: 25, type: 'outdoor' },
    { from: 'j_hostel_path_2', to: 'j_hostel_path_3', distance: 70, type: 'outdoor' },
    { from: 'j_hostel_path_3', to: 'boys_hostel', distance: 45, type: 'outdoor' },
  ]
};
