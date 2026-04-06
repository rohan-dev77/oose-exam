import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, MapPin, Accessibility, Info, Star, MessageSquare, 
  AlertTriangle, User, LogIn, LogOut, ChevronRight, Navigation, 
  Menu, X, Filter, Home, Hospital, GraduationCap, Building2,
  ChevronLeft, ArrowRight, Volume2, Library
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  auth, db, googleProvider, signInWithPopup, signOut, onAuthStateChanged, 
  collection, getDocs, onSnapshot, query, where, addDoc, serverTimestamp,
  OperationType, handleFirestoreError
} from './firebase';
import { Place, Feedback, Issue, DisabilityType, Coordinates } from './types';
import MapComponent from './components/MapComponent';
import VoiceAssistant from './components/VoiceAssistant';

// Initial seed data for the prototype
const SEED_PLACES: Omit<Place, 'id'>[] = [
  {
    name: "City General Hospital",
    address: "123 Medical Way, Downtown",
    category: "Hospital",
    coordinates: { lat: 40.7128, lng: -74.0060 },
    accessibilityFeatures: ["ramp", "lift", "accessible_washroom", "tactile_paving"],
    indoorFeatures: [
      { name: "Main Entrance Ramp", type: "ramp", coordinates: { x: 0, y: 0 } },
      { name: "Emergency Lift", type: "lift", coordinates: { x: 10, y: 20 } },
      { name: "Ground Floor Washroom", type: "washroom", coordinates: { x: 5, y: 15 } }
    ],
    rating: 4.8
  },
  {
    name: "St. Jude Children's Hospital",
    address: "262 Danny Thomas Pl, Memphis",
    category: "Hospital",
    coordinates: { lat: 40.7484, lng: -73.9857 },
    accessibilityFeatures: ["ramp", "lift", "accessible_washroom", "automatic_doors"],
    indoorFeatures: [
      { name: "Pediatric Wing Lift", type: "lift", coordinates: { x: 15, y: 30 } }
    ],
    rating: 4.9
  },
  {
    name: "Central Plaza Mall",
    address: "456 Shopping Blvd, Midtown",
    category: "Mall",
    coordinates: { lat: 40.7306, lng: -73.9352 },
    accessibilityFeatures: ["lift", "accessible_washroom", "wide_aisles"],
    indoorFeatures: [
      { name: "North Wing Lift", type: "lift", coordinates: { x: 50, y: 50 } },
      { name: "Food Court Washroom", type: "washroom", coordinates: { x: 20, y: 80 } }
    ],
    rating: 4.2
  },
  {
    name: "Grand Avenue Mall",
    address: "275 W Wisconsin Ave, Milwaukee",
    category: "Mall",
    coordinates: { lat: 40.7831, lng: -73.9712 },
    accessibilityFeatures: ["lift", "ramp", "accessible_washroom"],
    indoorFeatures: [
      { name: "East Entrance Ramp", type: "ramp", coordinates: { x: 5, y: 5 } }
    ],
    rating: 4.0
  },
  {
    name: "Tech University Library",
    address: "789 Campus Dr, University Heights",
    category: "College",
    coordinates: { lat: 40.7589, lng: -73.9851 },
    accessibilityFeatures: ["ramp", "lift", "braille_signage"],
    indoorFeatures: [
      { name: "Library Entrance Ramp", type: "ramp", coordinates: { x: 2, y: 5 } },
      { name: "Stacks Lift", type: "lift", coordinates: { x: 30, y: 40 } }
    ],
    rating: 4.5
  },
  {
    name: "Metropolitan Medical Center",
    address: "100 Metro Plaza",
    category: "Hospital",
    coordinates: { lat: 40.7061, lng: -74.0092 },
    accessibilityFeatures: ["ramp", "lift", "accessible_washroom", "hearing_loop"],
    rating: 4.7
  },
  {
    name: "Skyline Shopping Center",
    address: "500 Skyline Dr",
    category: "Mall",
    coordinates: { lat: 40.7282, lng: -73.9942 },
    accessibilityFeatures: ["lift", "accessible_washroom", "wheelchair_rental"],
    rating: 4.3
  },
  {
    name: "Mayo Clinic",
    address: "200 First St SW, Rochester",
    category: "Hospital",
    coordinates: { lat: 44.0225, lng: -92.4668 },
    accessibilityFeatures: ["ramp", "lift", "accessible_washroom", "tactile_paving", "hearing_loop"],
    indoorFeatures: [
      { name: "Gonda Building Lift", type: "lift", coordinates: { x: 10, y: 10 } }
    ],
    rating: 4.9
  },
  {
    name: "Mall of America",
    address: "60 E Broadway, Bloomington",
    category: "Mall",
    coordinates: { lat: 44.8549, lng: -93.2422 },
    accessibilityFeatures: ["lift", "accessible_washroom", "wide_aisles", "wheelchair_rental"],
    indoorFeatures: [
      { name: "Nickelodeon Universe Lift", type: "lift", coordinates: { x: 100, y: 100 } }
    ],
    rating: 4.7
  },
  {
    name: "Cleveland Clinic",
    address: "9500 Euclid Ave, Cleveland",
    category: "Hospital",
    coordinates: { lat: 41.5014, lng: -81.6204 },
    accessibilityFeatures: ["ramp", "lift", "accessible_washroom", "automatic_doors"],
    rating: 4.8
  },
  {
    name: "King of Prussia Mall",
    address: "160 N Gulph Rd, King of Prussia",
    category: "Mall",
    coordinates: { lat: 40.0886, lng: -75.3934 },
    accessibilityFeatures: ["lift", "accessible_washroom", "wide_aisles"],
    rating: 4.5
  },
  {
    name: "Harvard University",
    address: "Cambridge, MA 02138",
    category: "College",
    coordinates: { lat: 42.3770, lng: -71.1167 },
    accessibilityFeatures: ["ramp", "lift", "braille_signage", "tactile_paving"],
    rating: 4.8
  },
  {
    name: "Stanford University",
    address: "450 Serra Mall, Stanford",
    category: "College",
    coordinates: { lat: 37.4275, lng: -122.1697 },
    accessibilityFeatures: ["ramp", "lift", "accessible_washroom"],
    rating: 4.7
  },
  {
    name: "The Getty Center",
    address: "1200 Getty Center Dr, Los Angeles",
    category: "Museum",
    coordinates: { lat: 34.0770, lng: -118.4740 },
    accessibilityFeatures: ["lift", "ramp", "accessible_washroom", "wheelchair_rental"],
    rating: 4.9
  },
  {
    name: "Johns Hopkins Hospital",
    address: "1800 Orleans St, Baltimore",
    category: "Hospital",
    coordinates: { lat: 39.2965, lng: -76.5919 },
    accessibilityFeatures: ["ramp", "lift", "accessible_washroom", "tactile_paving", "hearing_loop"],
    rating: 4.9
  },
  {
    name: "South Coast Plaza",
    address: "3333 Bristol St, Costa Mesa",
    category: "Mall",
    coordinates: { lat: 33.6914, lng: -117.8867 },
    accessibilityFeatures: ["lift", "accessible_washroom", "wide_aisles", "wheelchair_rental"],
    rating: 4.6
  },
  {
    name: "Lincoln Center for the Performing Arts",
    address: "Lincoln Center Plaza, New York",
    category: "Other",
    coordinates: { lat: 40.7725, lng: -73.9835 },
    accessibilityFeatures: ["lift", "ramp", "accessible_washroom", "braille_signage"],
    rating: 4.8
  },
  {
    name: "Massachusetts Institute of Technology",
    address: "77 Massachusetts Ave, Cambridge",
    category: "College",
    coordinates: { lat: 42.3601, lng: -71.0942 },
    accessibilityFeatures: ["ramp", "lift", "accessible_washroom"],
    rating: 4.9
  },
  {
    name: "The British Museum",
    address: "Great Russell St, London",
    category: "Museum",
    coordinates: { lat: 51.5194, lng: -0.1270 },
    accessibilityFeatures: ["lift", "ramp", "accessible_washroom", "tactile_paving"],
    rating: 4.8
  }
];

const FALLBACK_PLACES: Place[] = SEED_PLACES.map((place, index) => ({
  ...place,
  id: `seed-${index + 1}`
}));

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [disabilityType, setDisabilityType] = useState<DisabilityType>('none');
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'search' | 'details' | 'navigation' | 'report'>('search');
  const [mapCenter, setMapCenter] = useState<Coordinates>({ lat: 40.7128, lng: -74.0060 });
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndoorFeature, setSelectedIndoorFeature] = useState<any>(null);
  const [indoorDirections, setIndoorDirections] = useState<{instruction: string, subtext: string}[]>([]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Fetch Places
  useEffect(() => {
    const q = query(collection(db, 'places'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const placesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Place));
      setPlaces(placesData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'places');
    });
    return () => unsubscribe();
  }, []);

  // Seed if empty and user is admin
  useEffect(() => {
    if (!loading && places.length === 0 && user?.email === "rohanrooswelt.27csb@licet.ac.in") {
      seedDatabase();
    }
  }, [loading, places.length, user]);

  // Fetch Feedback & Issues for selected place
  useEffect(() => {
    if (!selectedPlace) return;

    const feedbackQ = query(collection(db, `places/${selectedPlace.id}/feedback`));
    const issuesQ = query(collection(db, `places/${selectedPlace.id}/issues`));

    const unsubFeedback = onSnapshot(feedbackQ, (snapshot) => {
      setFeedback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Feedback)));
    });

    const unsubIssues = onSnapshot(issuesQ, (snapshot) => {
      setIssues(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Issue)));
    });

    return () => {
      unsubFeedback();
      unsubIssues();
    };
  }, [selectedPlace]);

  const seedDatabase = async () => {
    try {
      for (const place of SEED_PLACES) {
        await addDoc(collection(db, 'places'), place);
      }
    } catch (error) {
      console.error("Error seeding database:", error);
    }
  };

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = () => signOut(auth);

  const handleIndoorFeatureSelect = (feature: any) => {
    setSelectedIndoorFeature(feature);
    
    // Mock directions based on feature type
    let directions = [];
    if (feature.type === 'lift') {
      directions = [
        { instruction: "Go straight for 15 meters", subtext: "Towards the Main Hall" },
        { instruction: "Turn right at the reception", subtext: "The lift will be on your left" }
      ];
    } else if (feature.type === 'ramp') {
      directions = [
        { instruction: "Head towards the East Entrance", subtext: "Follow the tactile paving" },
        { instruction: "The ramp is located next to the stairs", subtext: "Clear path ahead" }
      ];
    } else if (feature.type === 'washroom') {
      directions = [
        { instruction: "Proceed to the ground floor corridor", subtext: "Pass the pharmacy" },
        { instruction: "The accessible washroom is the third door", subtext: "Look for the blue sign" }
      ];
    } else {
      directions = [
        { instruction: `Go straight for ${Math.floor(Math.random() * 20) + 5} meters`, subtext: "Towards the main corridor" },
        { instruction: `The ${feature.name} will be ahead`, subtext: "Follow the signs" }
      ];
    }
    
    setIndoorDirections(directions);
    
    // Voice feedback
    const voiceText = `Navigating to ${feature.name}. ${directions.map(d => d.instruction).join('. ')}`;
    (window as any).speakAccessibility?.(voiceText);
  };

  const handlePlaceSelect = (place: Place) => {
    setSelectedPlace(place);
    setMapCenter(place.coordinates);
    setActiveTab('details');
    setIsSidebarOpen(true);
    setSelectedIndoorFeature(null);
    setIndoorDirections([]);
    
    const features = place.accessibilityFeatures.join(', ').replace(/_/g, ' ');
    (window as any).speakAccessibility?.(`${place.name}. Accessibility features include: ${features}.`);
  };

  const handleVoiceCommand = (command: string) => {
    console.log("Voice Command:", command);
    if (command.includes('search for') || command.includes('find')) {
      const query = command.replace('search for', '').replace('find', '').trim();
      setSearchQuery(query);
      setActiveTab('search');
    } else if (command.includes('navigate to')) {
      const target = command.replace('navigate to', '').trim();
      const found = places.find(p => p.name.toLowerCase().includes(target.toLowerCase()));
      if (found) handlePlaceSelect(found);
    } else if (command.includes('help') || command.includes('what can i do')) {
      (window as any).speakAccessibility?.("You can search for places, navigate to a location, or report an issue. Try saying: find hospitals.");
    }
  };

  const searchablePlaces = places.length > 0 ? places : FALLBACK_PLACES;

  const filteredPlaces = searchablePlaces.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayPlaces = searchQuery.trim() ? filteredPlaces : searchablePlaces.slice(0, 6);

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'hospital': return <Hospital size={18} />;
      case 'college': return <GraduationCap size={18} />;
      case 'mall': return <Building2 size={18} />;
      case 'museum': return <Library size={18} />;
      default: return <MapPin size={18} />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? '400px' : '0px' }}
        className="relative h-full bg-slate-900 border-r border-slate-800 shadow-2xl z-30 flex flex-col overflow-hidden"
      >
        <div className="p-6 flex flex-col h-full w-[400px]">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-600 rounded-lg text-white">
                <Accessibility size={24} />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-white">AccessWay</h1>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400">
              <ChevronLeft size={20} />
            </button>
          </div>

          {/* User Profile & Disability Selection */}
          <div className="mb-8 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                {user ? (
                  <img src={user.photoURL} alt={user.displayName} className="w-10 h-10 rounded-full border-2 border-slate-700 shadow-sm" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-400">
                    <User size={20} />
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-white">{user ? user.displayName : 'Guest User'}</p>
                  <button 
                    onClick={user ? handleLogout : handleLogin}
                    className="text-xs text-blue-400 font-medium hover:underline flex items-center gap-1"
                  >
                    {user ? <><LogOut size={12} /> Sign Out</> : <><LogIn size={12} /> Sign In</>}
                  </button>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Disability Profile</label>
              <div className="grid grid-cols-3 gap-2">
                {(['wheelchair', 'visual', 'hearing'] as DisabilityType[]).map(type => (
                  <button
                    key={type}
                    onClick={() => setDisabilityType(type)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${disabilityType === type ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-blue-500'}`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-1 p-1 bg-slate-800 rounded-xl mb-6">
            <button 
              onClick={() => setActiveTab('search')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'search' ? 'bg-slate-700 text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <Search size={14} /> Search
            </button>
            <button 
              onClick={() => selectedPlace && setActiveTab('details')}
              disabled={!selectedPlace}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'details' ? 'bg-slate-700 text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-300 opacity-50'}`}
            >
              <Info size={14} /> Details
            </button>
            <button 
              onClick={() => selectedPlace && setActiveTab('navigation')}
              disabled={!selectedPlace}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'navigation' ? 'bg-slate-700 text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-300 opacity-50'}`}
            >
              <Navigation size={14} /> Indoor
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <AnimatePresence mode="wait">
              {activeTab === 'search' && (
                <motion.div 
                  key="search"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input 
                      type="text" 
                      placeholder="Search hospitals, malls..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white placeholder:text-slate-600"
                    />
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nearby Accessible Places</h3>
                    {displayPlaces.map(place => (
                      <button
                        key={place.id}
                        onClick={() => handlePlaceSelect(place)}
                        className={`w-full p-4 rounded-xl border text-left transition-all group ${selectedPlace?.id === place.id ? 'bg-blue-900/30 border-blue-500/50' : 'bg-slate-800/40 border-slate-700 hover:border-blue-500/50 hover:shadow-lg'}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex gap-3">
                            <div className={`p-2 rounded-lg ${selectedPlace?.id === place.id ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400 group-hover:bg-blue-900 group-hover:text-blue-400'}`}>
                              {getCategoryIcon(place.category)}
                            </div>
                            <div>
                              <h4 className="font-bold text-white">{place.name}</h4>
                              <p className="text-xs text-slate-400 mt-1">{place.address}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <div className="flex items-center gap-1 text-amber-500">
                                  <Star size={12} fill="currentColor" />
                                  <span className="text-xs font-bold">{place.rating}</span>
                                </div>
                                <span className="text-slate-600">•</span>
                                <span className="text-[10px] font-bold text-slate-500 uppercase">{place.category}</span>
                              </div>
                            </div>
                          </div>
                          <ChevronRight size={18} className="text-slate-600 group-hover:text-blue-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'details' && selectedPlace && (
                <motion.div 
                  key="details"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-8"
                >
                  <div>
                    <div className="flex items-center gap-2 text-blue-400 mb-2">
                      {getCategoryIcon(selectedPlace.category)}
                      <span className="text-xs font-bold uppercase tracking-wider">{selectedPlace.category}</span>
                    </div>
                    <h2 className="text-2xl font-bold text-white">{selectedPlace.name}</h2>
                    <p className="text-sm text-slate-400 mt-1">{selectedPlace.address}</p>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Accessibility Features</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedPlace.accessibilityFeatures.map(feature => (
                        <div key={feature} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-slate-700">
                          <div className="p-1.5 bg-slate-700 rounded-lg text-blue-400 shadow-sm">
                            <Accessibility size={16} />
                          </div>
                          <span className="text-xs font-semibold text-slate-300 capitalize">{feature.replace('_', ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">User Feedback</h3>
                      <button className="text-xs font-bold text-blue-400 hover:underline">Write Review</button>
                    </div>
                    <div className="space-y-3">
                      {feedback.length > 0 ? feedback.map(f => (
                        <div key={f.id} className="p-4 bg-slate-800 border border-slate-700 rounded-xl shadow-sm">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-1 text-amber-500">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} size={10} fill={i < f.rating ? "currentColor" : "none"} />
                              ))}
                            </div>
                            <span className="text-[10px] text-slate-500">2 days ago</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">{f.comment}</p>
                        </div>
                      )) : (
                        <p className="text-xs text-slate-500 italic">No feedback yet. Be the first to rate!</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Reported Issues</h3>
                      <button 
                        onClick={() => setActiveTab('report')}
                        className="text-xs font-bold text-red-400 hover:underline flex items-center gap-1"
                      >
                        <AlertTriangle size={12} /> Report Issue
                      </button>
                    </div>
                    <div className="space-y-3">
                      {issues.map(issue => (
                        <div key={issue.id} className="p-4 bg-red-900/20 border border-red-500/30 rounded-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${issue.status === 'open' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                              {issue.status}
                            </span>
                            <span className="text-[10px] text-slate-500">Today</span>
                          </div>
                          <p className="text-xs text-slate-200 font-medium">{issue.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'navigation' && selectedPlace && (
                <motion.div 
                  key="navigation"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-8"
                >
                  <div className="p-6 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-900/20">
                    <div className="flex items-center gap-3 mb-4">
                      <Navigation className="animate-pulse" size={24} />
                      <h3 className="text-lg font-bold">Indoor Navigation</h3>
                    </div>
                    <p className="text-sm text-blue-100 mb-6">
                      {selectedIndoorFeature 
                        ? `Navigating to ${selectedIndoorFeature.name} for ${disabilityType} users.`
                        : `Select an internal point of interest to get directions.`}
                    </p>
                    
                    <div className="space-y-4">
                      {indoorDirections.length > 0 ? indoorDirections.map((dir, idx) => (
                        <div key={idx} className="flex items-start gap-4">
                          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                            {idx === 0 ? <ArrowRight size={16} /> : <ChevronRight size={16} />}
                          </div>
                          <div>
                            <p className="text-sm font-bold">{dir.instruction}</p>
                            <p className="text-xs text-blue-200">{dir.subtext}</p>
                          </div>
                        </div>
                      )) : (
                        <div className="flex items-center gap-3 text-blue-200 italic text-sm">
                          <Info size={16} />
                          <span>No destination selected</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Internal Points of Interest</h3>
                    <div className="space-y-2">
                      {selectedPlace.indoorFeatures?.map((feature, idx) => (
                        <button 
                          key={idx} 
                          onClick={() => handleIndoorFeatureSelect(feature)}
                          className={`w-full flex items-center justify-between p-4 border rounded-xl transition-all ${selectedIndoorFeature?.name === feature.name ? 'bg-blue-900/30 border-blue-500' : 'bg-slate-800 border-slate-700 hover:border-blue-500/50'}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${selectedIndoorFeature?.name === feature.name ? 'bg-blue-600 text-white' : 'bg-slate-700 text-blue-400'}`}>
                              {feature.type === 'lift' ? <Building2 size={16} /> : feature.type === 'ramp' ? <Accessibility size={16} /> : <MapPin size={16} />}
                            </div>
                            <div className="text-left">
                              <p className="text-sm font-bold text-white">{feature.name}</p>
                              <p className="text-[10px] text-slate-500 uppercase font-bold">{feature.type}</p>
                            </div>
                          </div>
                          <div className={`p-2 rounded-lg transition-colors ${selectedIndoorFeature?.name === feature.name ? 'text-white' : 'text-blue-400'}`}>
                            <Navigation size={16} />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'report' && selectedPlace && (
                <motion.div 
                  key="report"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-lg font-bold text-white">Report an Issue</h3>
                    <p className="text-sm text-slate-400">Help others by reporting broken facilities or inaccessible paths at {selectedPlace.name}.</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Issue Description</label>
                      <textarea 
                        placeholder="e.g. The main lift is out of order..."
                        className="w-full p-4 bg-slate-800 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none h-32 resize-none text-white"
                      />
                    </div>
                    <button className="w-full py-4 bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-900/20 hover:bg-red-700 transition-all">
                      Submit Report
                    </button>
                    <button 
                      onClick={() => setActiveTab('details')}
                      className="w-full py-4 bg-slate-800 text-slate-300 font-bold rounded-xl border border-slate-700 hover:bg-slate-700 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>

      {/* Main Map Area */}
      <main className="flex-1 relative h-full bg-slate-950">
        {/* Floating Controls */}
        <div className="absolute top-6 left-6 z-20 flex items-center gap-3">
          {!isSidebarOpen && (
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-4 bg-slate-900 rounded-2xl shadow-2xl text-slate-300 hover:text-blue-400 transition-all border border-slate-800"
            >
              <Menu size={24} />
            </button>
          )}
          
          <div className="flex items-center gap-2 p-2 bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-xl border border-slate-800">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md">Map View</button>
            <button className="px-4 py-2 text-slate-400 hover:bg-slate-800 rounded-xl text-xs font-bold transition-all">Satellite</button>
          </div>
        </div>

        {/* Map */}
        <MapComponent 
          places={searchablePlaces} 
          center={mapCenter} 
          selectedPlace={selectedPlace}
          onPlaceSelect={handlePlaceSelect}
        />

        {/* Voice Assistant */}
        <VoiceAssistant 
          onCommand={handleVoiceCommand} 
          disabilityType={disabilityType} 
        />

        {/* Bottom Info Bar (Mobile/Compact) */}
        <AnimatePresence>
          {selectedPlace && !isSidebarOpen && (
            <motion.div 
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="absolute bottom-6 left-6 right-6 z-20"
            >
              <div className="p-4 bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-600 text-white rounded-xl">
                    {getCategoryIcon(selectedPlace.category)}
                  </div>
                  <div>
                    <h4 className="font-bold text-white">{selectedPlace.name}</h4>
                    <p className="text-xs text-slate-400">{selectedPlace.category} • {selectedPlace.rating} ★</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="px-6 py-3 bg-slate-100 text-slate-900 rounded-xl text-xs font-bold hover:bg-white transition-all"
                >
                  View Details
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col items-center justify-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 font-medium animate-pulse">Finding accessible paths...</p>
        </div>
      )}
    </div>
  );
}
