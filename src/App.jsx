import React, { useState, useEffect } from 'react';
import { Navigation, X, Clock, Menu, Phone, Home as HomeIcon, Car, ArrowRight, MapPin, Zap, Accessibility, MoveRight, Play, Square, Receipt, Timer, ChevronRight, Info, AlertTriangle, Shield, EyeOff, Mail } from 'lucide-react';
import parkingImage from './parkingImage.jpg';

const RESERVATION_EXPIRY_MINS = 15;
const PENALTY_RATE = 1;

const Navbar = ({ setPage }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <nav className="bg-[#0a0f1a] border-b border-slate-800 px-6 py-3 flex justify-between items-center sticky top-0 z-50 w-full">
            <div className="relative">
                <button onClick={() => setIsOpen(!isOpen)} className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"><Menu size={18} /></button>
                {isOpen && (
                    <div className="absolute left-0 mt-2 w-48 bg-[#161e2d] border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in duration-150">
                        <button onClick={() => {setPage('home'); setIsOpen(false)}} className="w-full text-left px-4 py-2.5 hover:bg-slate-800 flex items-center gap-3 text-xs font-bold border-b border-slate-800 text-slate-300"><HomeIcon size={14}/> Home</button>
                        <button onClick={() => {setPage('garage'); setIsOpen(false)}} className="w-full text-left px-4 py-2.5 hover:bg-slate-800 flex items-center gap-3 text-xs font-bold border-b border-slate-800 text-slate-300"><Car size={14}/> Garage Grid</button>
                        <button onClick={() => {setPage('my-bookings'); setIsOpen(false)}} className="w-full text-left px-4 py-2.5 hover:bg-slate-800 flex items-center gap-3 text-xs font-bold border-b border-slate-800 text-slate-300"><Clock size={14}/> My Bookings</button>
                        <button onClick={() => {setPage('contact'); setIsOpen(false)}} className="w-full text-left px-4 py-2.5 hover:bg-slate-800 flex items-center gap-3 text-xs font-bold text-slate-300"><Phone size={14}/> Contact</button>
                    </div>
                )}
            </div>
            <div className="font-black italic tracking-tighter text-xl text-white cursor-pointer" onClick={() => setPage('home')}>PRP GARAGE</div>
            <div className="w-8"></div>
        </nav>
    );
};

const MyBookingsPage = ({ spots, setSpots }) => {
    const myReservations = spots.filter(s => s.status === 'reserved' || s.status === 'occupied' || s.showBill);

    const startParking = (id) => {
        setSpots(spots.map(s => s.id === id ? { ...s, isParkingActive: true, parkingStartTime: Date.now(), status: 'occupied' } : s));
    };

    const stopParking = (id) => {
        setSpots(spots.map(s => s.id === id ? { ...s, showBill: true, isParkingActive: false, parkingEndTime: Date.now() } : s));
    };

    const closeBill = (id) => {
        setSpots(spots.map(s => s.id === id ? { 
            ...s, status: 'available', isOccupied: false, isParkingActive: false, 
            parkingStartTime: null, parkingEndTime: null, startTime: null,
            reservedUntil: null, expiryTime: null, showBill: false, durationHrs: 1
        } : s));
    };

    const getDirections = (spot) => {
        const dist = spot.aisle * 20; 
        const spotOrder = (spot.id % 2 === 0) ? "2nd" : "1st";
        return [
            "Enter through North Gate.",
            "Turn left at the first junction.",
            `Drive ${dist}m forward along the main path.`,
            `Turn right into Aisle ${spot.aisle}.`,
            `Your spot is the ${spotOrder} one on the ${spot.side}.`
        ];
    };

    return (
        <div className="min-h-screen bg-[#0a0f1a] p-6 max-w-4xl mx-auto">
            <h2 className="text-3xl font-black italic text-white uppercase tracking-tighter mb-8">My Live Session</h2>
            {myReservations.length === 0 ? (
                <div className="bg-[#161e2d] border border-dashed border-slate-700 rounded-3xl p-20 text-center">
                    <Car size={48} className="mx-auto text-slate-700 mb-4" />
                    <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">No active sessions found</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {myReservations.map(spot => {
                        const endTime = spot.parkingEndTime || Date.now();
                        const usageMs = spot.parkingStartTime ? endTime - spot.parkingStartTime : 0;
                        const hours = Math.floor(usageMs / 3600000);
                        const minutes = Math.floor((usageMs % 3600000) / 60000);
                        
                        const allowedDurationMs = (spot.durationHrs || 1) * 3600000;
                        const exceededMs = Math.max(0, usageMs - allowedDurationMs);
                        const exHours = Math.floor(exceededMs / 3600000);
                        const exMins = Math.floor((exceededMs % 3600000) / 60000);
                        const penalty = Math.ceil(exceededMs / 60000) * PENALTY_RATE;

                        return (
                            <div key={spot.id} className="bg-[#161e2d] border border-slate-800 rounded-[2.5rem] p-8 relative overflow-hidden shadow-2xl">
                                {spot.showBill && (
                                    <div className="absolute inset-0 bg-white z-50 p-10 flex flex-col justify-center text-black animate-in fade-in duration-300">
                                        <div className="flex items-center gap-3 mb-8">
                                            <Receipt size={32} className="text-emerald-600" />
                                            <h3 className="text-3xl font-black uppercase italic tracking-tighter">Final Invoice</h3>
                                        </div>
                                        <div className="space-y-6 mb-10">
                                            <div className="flex justify-between border-b border-slate-200 pb-3">
                                                <span className="text-xs font-black uppercase text-slate-500">Duration Limit</span>
                                                <span className="font-mono font-bold text-xl">{spot.durationHrs}h 0m</span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-200 pb-3">
                                                <span className="text-xs font-black uppercase text-slate-500">Actual Time</span>
                                                <span className="font-mono font-bold text-xl">{hours}h {minutes}m</span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-200 pb-3 text-rose-600">
                                                <span className="text-xs font-black uppercase">Exceeded Time</span>
                                                <span className="font-mono font-bold text-xl">+{exHours}h {exMins}m</span>
                                            </div>
                                            <div className="flex justify-between pt-4">
                                                <span className="text-lg font-black uppercase">Amount Due</span>
                                                <span className="text-4xl font-black">Rs {penalty}</span>
                                            </div>
                                        </div>
                                        <button onClick={() => closeBill(spot.id)} className="w-full bg-black text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all">Pay & Exit Garage</button>
                                    </div>
                                )}

                                <div className="flex justify-between items-start mb-8">
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <h3 className="text-5xl font-black text-white italic">#{spot.id}</h3>
                                            {spot.type === 'EV' && <Zap className="text-emerald-500" size={24} />}
                                            {spot.type === 'Handicap' && <Accessibility className="text-blue-500" size={24} />}
                                        </div>
                                        <span className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em]">Aisle {spot.aisle} • {spot.side} Side</span>
                                    </div>
                                    <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700">
                                        <Timer size={20} className="text-slate-400 mb-1" />
                                        <p className="text-white font-mono font-bold">{hours}h {minutes}m</p>
                                    </div>
                                </div>

                                <div className="mb-8 p-6 bg-[#0a0f1a] rounded-3xl border border-slate-800">
                                    <div className="flex items-center gap-2 mb-4 text-emerald-500">
                                        <Navigation size={16} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Get to your spot</span>
                                    </div>
                                    <div className="space-y-3">
                                        {getDirections(spot).map((step, i) => (
                                            <div key={i} className="flex gap-3 items-start">
                                                <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-400 shrink-0 mt-0.5">{i+1}</div>
                                                <p className="text-slate-400 text-xs font-bold leading-relaxed">{step}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {!spot.isParkingActive ? (
                                    <button onClick={() => startParking(spot.id)} className="w-full bg-emerald-500 py-5 rounded-[1.5rem] font-black uppercase flex items-center justify-center gap-3 text-black transition hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 group">
                                        <Play size={20} fill="black" className="group-hover:scale-110 transition-transform" /> Start Parking Timer
                                    </button>
                                ) : (
                                    <button onClick={() => stopParking(spot.id)} className="w-full bg-rose-500 py-5 rounded-[1.5rem] font-black uppercase flex items-center justify-center gap-3 text-white transition hover:bg-rose-400 shadow-lg shadow-rose-500/20 group">
                                        <Square size={20} fill="white" className="group-hover:scale-110 transition-transform" /> Stop & Check Out
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const GaragePage = ({ spots, setSpots }) => {
    const [selectedType, setSelectedType] = useState("All"); 
    const [selectedSlot, setSelectedSlot] = useState("Now"); 
    const [hideFull, setHideFull] = useState(false);
    const [duration, setDuration] = useState(1);
    const [showBookingModal, setShowBookingModal] = useState(null);
    const [formData, setFormData] = useState({ name: '', age: '', carNum: '' });
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, []);

    const handleFinalSubmit = (e) => {
        e.preventDefault();
        let startTime = new Date();
        if(selectedSlot !== "Now") {
            const [h, m] = selectedSlot.split(':');
            startTime.setHours(parseInt(h), parseInt(m), 0, 0);
        }
        const startTs = startTime.getTime();
        setSpots(spots.map(s => s.id === showBookingModal.id ? { 
            ...s, status: 'reserved', reservedBy: formData.name, startTime: startTs,
            durationHrs: duration,
            reservedUntil: startTs + (duration * 3600000),
            expiryTime: startTs + (RESERVATION_EXPIRY_MINS * 60 * 1000)
        } : s));
        setShowBookingModal(null);
        setFormData({ name: '', age: '', carNum: '' });
    };

    const getRoundedTimeOptions = () => {
        const options = ["Now"];
        let base = new Date();
        base.setMinutes(Math.ceil(base.getMinutes() / 15) * 15);
        for(let i=0; i<5; i++) {
            const t = new Date(base.getTime() + (i * 30 * 60000));
            options.push(t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
        }
        return options;
    };

    return (
        <div className="min-h-screen bg-[#0a0f1a] w-full p-6 max-w-6xl mx-auto">
            <div className="mb-4">
                <p className="text-[9px] font-black uppercase text-emerald-500 tracking-widest italic">
                    Book Max 2h in Advance • 15m No-Show Expiry • Overstay Penalty: 1 Rs/min.
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex items-center gap-2 bg-slate-900/50 p-1 rounded-xl border border-slate-800">
                    <span className="text-[8px] font-black text-slate-500 uppercase px-2">Time:</span>
                    <select className="bg-transparent text-white font-black text-[9px] outline-none px-2 cursor-pointer" value={selectedSlot} onChange={e => setSelectedSlot(e.target.value)}>
                        {getRoundedTimeOptions().map(t => <option key={t} value={t} className="bg-[#0a0f1a]">{t}</option>)}
                    </select>
                </div>
                <div className="flex gap-2">
                    {['All', 'Standard', 'EV', 'Handicap'].map(type => (
                        <button key={type} onClick={() => setSelectedType(type)} className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase transition ${selectedType === type ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400'}`}>{type}</button>
                    ))}
                </div>
                <button 
                    onClick={() => setHideFull(!hideFull)} 
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[9px] font-black uppercase transition border ${hideFull ? 'bg-rose-500 border-rose-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'}`}
                >
                    <EyeOff size={12} /> {hideFull ? 'Full Hidden' : 'Hide Full'}
                </button>
            </div>

            <div className="mb-8 bg-[#161e2d] border border-slate-800 rounded-[2.5rem] p-6 shadow-xl relative">
                <div className="bg-[#0a0f1a] rounded-3xl p-10 border border-slate-800 flex justify-center items-center overflow-x-auto no-scrollbar relative">
                    <div className="absolute left-4 flex flex-col items-center gap-2">
                        <MoveRight size={20} className="text-emerald-500" />
                        <span className="text-[10px] font-black text-emerald-500 uppercase [writing-mode:vertical-lr]">ENTRY</span>
                    </div>

                    <div className="flex gap-8 px-10">
                        {[1, 2, 3, 4, 5].map(aisleNum => (
                            <div key={aisleNum} className="relative">
                                {aisleNum === 2 && (
                                    <div className="absolute -top-8 left-0 right-0 flex justify-around">
                                        <div className="flex flex-col items-center"><Zap size={10} className="text-emerald-500" /><span className="text-[6px] text-emerald-500 font-bold">STATION</span></div>
                                        <div className="flex flex-col items-center"><Zap size={10} className="text-emerald-500" /><span className="text-[6px] text-emerald-500 font-bold">STATION</span></div>
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-2">
                                    {spots.filter(s => s.aisle === aisleNum).map((spot) => {
                                        const isTypeMatch = selectedType === 'All' || spot.type === selectedType;
                                        const isAvailable = spot.status === 'available';
                                        const shouldFade = !isTypeMatch || (hideFull && !isAvailable) || (selectedSlot !== "Now" && !isAvailable);
                                        return (
                                            <div key={spot.id} className={`w-10 h-14 rounded-lg border-2 flex flex-col items-center justify-center transition-all ${spot.status === 'occupied' ? 'bg-rose-500/10 border-rose-500/20' : spot.status === 'reserved' ? 'bg-[#fef9c3] border-yellow-200' : 'bg-slate-800 border-slate-700'} ${shouldFade ? 'opacity-10 grayscale blur-[1px]' : 'opacity-100 scale-105'}`}>
                                                <span className={`text-[7px] font-bold ${spot.status === 'reserved' ? 'text-black' : 'text-white'}`}>{spot.id}</span>
                                                {spot.type === 'EV' ? <Zap size={10} className="text-emerald-500"/> : spot.type === 'Handicap' ? <Accessibility size={10} className="text-blue-500"/> : <Car size={10} className="text-slate-400"/>}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="absolute right-4 flex flex-col items-center gap-2">
                        <span className="text-[10px] font-black text-rose-500 uppercase [writing-mode:vertical-lr]">EXIT</span>
                        <MoveRight size={20} className="text-rose-500" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 pb-12">
                {spots
                    .filter(s => {
                        const typeMatch = selectedType === 'All' || s.type === selectedType;
                        const isAvailable = s.status === 'available';
                        if ((hideFull || selectedSlot !== "Now") && !isAvailable) return false;
                        if (!typeMatch) return false;
                        return true;
                    })
                    .map(spot => {
                        const isReserved = spot.status === 'reserved';
                        const timeLeft = isReserved ? Math.max(0, Math.floor((spot.expiryTime - now) / 1000)) : 0;
                        const mins = Math.floor(timeLeft / 60);
                        const secs = timeLeft % 60;

                        return (
                            <div key={spot.id} className={`p-5 rounded-[2rem] border transition-all h-56 relative flex flex-col justify-between ${spot.status === 'occupied' ? 'bg-[#111827] border-slate-900 opacity-80' : isReserved ? 'bg-[#fef9c3] border-yellow-300 text-black' : 'bg-[#161e2d] border-slate-800 text-slate-300'}`}>
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-bold text-xl">#{spot.id}</span>
                                        {spot.type === 'EV' ? <Zap size={14} className="text-emerald-500" /> : spot.type === 'Handicap' ? <Accessibility size={14} className="text-blue-500" /> : null}
                                    </div>
                                    <Info size={14} className="text-slate-600" />
                                </div>
                                <div className="mt-auto">
                                    {spot.status === 'occupied' ? (
                                        <div className="text-rose-500 font-black uppercase text-[10px]">Active</div>
                                    ) : isReserved ? (
                                        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold bg-white/40 px-2 py-0.5 rounded-md w-fit">
                                            <Clock size={10}/> {mins}:{secs < 10 ? `0${secs}` : secs}
                                        </div>
                                    ) : (
                                        <button onClick={() => setShowBookingModal(spot)} className="w-full bg-slate-800 text-white text-[9px] font-black uppercase py-2.5 rounded-xl border border-slate-700 hover:bg-slate-700 transition">Reserve</button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
            </div>

            {showBookingModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
                    <div className="bg-[#161e2d] border border-slate-700 w-full max-w-md rounded-[2.5rem] p-8">
                        <div className="flex justify-between mb-4">
                            <h2 className="text-2xl font-black italic text-white uppercase tracking-tighter">Spot #{showBookingModal.id}</h2>
                            <button onClick={() => setShowBookingModal(null)} className="text-slate-400"><X/></button>
                        </div>

                        <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-start gap-3">
                            <AlertTriangle className="text-rose-500 shrink-0 mt-0.5" size={18} />
                            <div>
                                <p className="text-white text-xs font-black uppercase tracking-wider mb-0.5">Reservation Policy</p>
                                <p className="text-slate-400 text-[10px] font-bold leading-relaxed">
                                    Penalty of <span className="text-rose-500">Rs 40/hr</span> applies for overstaying your selected duration.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleFinalSubmit} className="space-y-4">
                            <input required placeholder="Name" className="w-full bg-[#0a0f1a] border border-slate-800 rounded-2xl py-3 px-4 text-white outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}/>
                            
                            <div className="flex items-center gap-3 bg-[#0a0f1a] border border-slate-800 rounded-2xl py-3 px-4">
                                <span className="text-[10px] font-black uppercase text-slate-500">Duration (Hrs):</span>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4].map(h => (
                                        <button key={h} type="button" onClick={() => setDuration(h)} className={`w-8 h-8 rounded-lg text-xs font-black transition ${duration === h ? 'bg-emerald-500 text-black' : 'bg-slate-800 text-slate-400'}`}>{h}</button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <input required type="number" min="18" placeholder="Age" className="w-full bg-[#0a0f1a] border border-slate-800 rounded-2xl py-3 px-4 text-white outline-none" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})}/>
                                <input required pattern="^[a-zA-Z]{2}[0-9]{2}[a-zA-Z]{2}[0-9]{4}$" placeholder="MP09CW9090" className="w-full bg-[#0a0f1a] border border-slate-800 rounded-2xl py-3 px-4 text-white outline-none uppercase" value={formData.carNum} onChange={e => setFormData({...formData, carNum: e.target.value})}/>
                            </div>
                            <button type="submit" className="w-full bg-emerald-500 text-black font-black uppercase py-4 rounded-2xl shadow-lg">Confirm</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const HomePage = ({ setPage, spots }) => {
    const counts = {
        Standard: spots.filter(s => s.type === 'Standard' && s.status === 'available').length,
        EV: spots.filter(s => s.type === 'EV' && s.status === 'available').length,
        Handicap: spots.filter(s => s.type === 'Handicap' && s.status === 'available').length,
    };
    return (
        <div className="min-h-screen bg-[#0a0f1a] p-6 space-y-6">
            <div className="bg-[#161e2d] border border-slate-800 rounded-[2.5rem] p-12 max-w-6xl mx-auto shadow-2xl">
                <div className="text-center mb-10">
                    <h1 className="text-5xl font-black text-white uppercase tracking-tighter mb-4">
                        PEARL RESEARCH PARK PARKING
                    </h1>
                    <p className="text-slate-400 text-sm font-bold max-w-2xl mx-auto leading-relaxed">
                        Real-time dashboard for campus. Monitor occupancy and reserve your spot before arrival.
                    </p>
                </div>

                <div className="relative rounded-[2rem] overflow-hidden group max-w-5xl mx-auto">
                    <img 
                    src={parkingImage} 
                    alt="Pearl Research Park"
                    style={{
                        width: '100%',
                        height: '400px',
                        objectFit: 'cover',
                        borderRadius: '12px'
                    }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-10 left-10">
                        <button 
                            onClick={() => setPage('garage')}
                            className="bg-white text-black px-10 py-4 rounded-full font-black uppercase text-xs flex items-center gap-3 hover:bg-emerald-500 transition-all shadow-xl"
                        >
                            View Grid <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-10 py-6 bg-[#161e2d]/50 border border-slate-800/50 rounded-[2rem] flex items-center justify-center gap-4">
                <Shield className="text-slate-500" size={20} />
                <div className="text-center">
                    <p className="text-white font-black uppercase text-[10px] tracking-widest">Security First</p>
                    <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest">24/7 Surveillance • Secure Infrastructure</p>
                </div>
            </div>
            
            <div className="max-w-6xl mx-auto px-6 -mt-24 relative z-20 mb-24">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {Object.entries(counts).map(([label, count]) => (
                        <div key={label} className="bg-[#161e2d] border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl backdrop-blur-md">
                            <div className="flex justify-between items-start h-12 mb-2">
                                <div className="h-full flex flex-col justify-center">
                                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">{label} Available</span>
                                </div>
                                <div className="w-8 h-8 flex items-center justify-center">
                                    {label === 'EV' ? <Zap className="text-emerald-500" size={24} /> : label === 'Handicap' ? <Accessibility className="text-blue-500" size={24} /> : <Car className="text-slate-400" size={24} />}
                                </div>
                            </div>
                            <div className="flex items-baseline gap-2 pt-2">
                                <h3 className="text-5xl font-black text-white italic leading-none">{count}</h3>
                                <span className="text-sm font-normal text-slate-500 uppercase leading-none">Free</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-[#161e2d] border border-slate-800 rounded-[2.5rem] p-10 max-w-6xl mx-auto overflow-hidden">
                <div className="text-center mb-6">
                    <p className="text-slate-500 font-black uppercase text-[10px] tracking-[0.3em]">Location • PRP Block</p>
                </div>
                <div className="rounded-[2rem] overflow-hidden border border-slate-800 h-[400px] w-full shadow-inner">
                    <iframe 
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.0256424911075!2d79.15555027581977!3d12.970221315570958!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bad47a4698501e7%3A0xc3f982956f7e4f1a!2sVellore%20Institute%20of%20Technology!5e0!3m2!1sen!2sin!4v1712421350616!5m2!1sen!2sin" 
                        width="100%" 
                        height="100%" 
                        style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)' }} 
                        allowFullScreen="" 
                        loading="lazy"
                    />
                </div>
            </div>
        </div>
    );
};

export default function App() {
    const [page, setPage] = useState('home');

    const [spots, setSpots] = useState(() => {
        const saved = localStorage.getItem("spots");
        if (saved) return JSON.parse(saved);

        return Array.from({ length: 20 }, (_, i) => {
            const id = 101 + i;
            return {
                id, type: id <= 104 ? 'Handicap' : id <= 108 ? 'EV' : 'Standard',
                aisle: Math.floor(i / 4) + 1, side: (i % 4) < 2 ? 'Left' : 'Right',
                status: 'available', isOccupied: false,
                startTime: null, expiryTime: null, isParkingActive: false, parkingStartTime: null, parkingEndTime: null, showBill: false, durationHrs: 1
            };
        });
    });

    // 🔹 SAVE TO LOCAL STORAGE (NEW)
    useEffect(() => {
        localStorage.setItem("spots", JSON.stringify(spots));
    }, [spots]);

    useEffect(() => {
        const interval = setInterval(() => {
            const currentTime = Date.now();
            setSpots(current => current.map(s => 
                (s.status === 'reserved' && s.expiryTime && currentTime > s.expiryTime && !s.isParkingActive) 
                ? { ...s, status: 'available', startTime: null, expiryTime: null } 
                : s
            ));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen w-full bg-[#0a0f1a]">
            <Navbar setPage={setPage} />
            <main>
                {page === 'home' && <HomePage setPage={setPage} spots={spots} />}
                {page === 'garage' && <GaragePage spots={spots} setSpots={setSpots} />}
                {page === 'my-bookings' && <MyBookingsPage spots={spots} setSpots={setSpots} />}
                {page === 'contact' && (
                    <div className="min-h-[calc(100vh-70px)] bg-[#0a0f1a] flex flex-col items-center justify-center p-6">
                        <div className="max-w-3xl w-full text-center mb-12">
                            <h2 className="text-4xl md:text-6xl font-black italic text-white uppercase tracking-tighter mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                                Need Support or Assistance?
                            </h2>
                            <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">
                                Our team is available 24/7 for parking guidance and technical issues.
                            </p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
                            <div className="bg-[#161e2d] border border-slate-800 p-10 rounded-[2.5rem] shadow-2xl group hover:border-emerald-500/30 transition-all duration-300">
                                <div className="bg-slate-800/50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-emerald-500 group-hover:scale-110 transition-transform">
                                    <Phone size={28} />
                                </div>
                                <h3 className="text-slate-500 font-black uppercase text-[10px] tracking-widest mb-2">Emergency Hotline</h3>
                                <p className="text-white text-2xl font-mono font-bold tracking-tight">+91 416 220 2011</p>
                            </div>

                            <div className="bg-[#161e2d] border border-slate-800 p-10 rounded-[2.5rem] shadow-2xl group hover:border-emerald-500/30 transition-all duration-300">
                                <div className="bg-slate-800/50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-emerald-500 group-hover:scale-110 transition-transform">
                                    <Mail size={28} />
                                </div>
                                <h3 className="text-slate-500 font-black uppercase text-[10px] tracking-widest mb-2">Official Email</h3>
                                <p className="text-white text-2xl font-mono font-bold tracking-tight">support@prp.vit.ac.in</p>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}