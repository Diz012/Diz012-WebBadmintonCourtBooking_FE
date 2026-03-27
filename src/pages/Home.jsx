import { useState, useEffect } from 'react';
import { Search, MapPin, Clock, ArrowRight, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { Link } from 'react-router-dom';

const Home = () => {
    const [facilities, setFacilities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchString, setSearchString] = useState('');

    useEffect(() => {
        const fetchFacilities = async () => {
            setLoading(true);
            try {
                const { data } = await api.get(`/facilities?searchString=${encodeURIComponent(searchString)}`);
                setFacilities(data);
            } catch (error) { console.error('Error fetching facilities', error); }
            finally { setLoading(false); }
        };

        const timer = setTimeout(() => {
            fetchFacilities();
        }, 500);

        return () => clearTimeout(timer);
    }, [searchString]);

    return (
        <div className="p-6 md:p-12 space-y-12">
            {/* Hero Section */}
            <section className="text-center space-y-4 max-w-3xl mx-auto">
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl md:text-7xl font-bold tracking-tight"
                >
                    Sân cầu lông <span className="text-primary underline decoration-primary/30">Đẳng cấp</span>
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-400 text-lg"
                >
                    Hệ thống đặt sân cầu lông chuyên nghiệp, nhanh chóng và uy tín hàng đầu.
                    Khám phá những cơ sở tốt nhất quanh bạn.
                </motion.p>
            </section>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" />
                <input
                    type="text"
                    placeholder="Tìm tên sân, khu vực..."
                    value={searchString}
                    onChange={(e) => setSearchString(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-lg glass"
                />
            </div>

            {/* Facility Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [1, 2, 3].map(i => (
                        <div key={i} className="h-[400px] glass rounded-3xl animate-pulse" />
                    ))
                ) : (
                    facilities.map((fac, index) => (
                        <motion.div
                            key={fac.facilityID}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="group relative glass rounded-3xl overflow-hidden hover:border-primary/50 transition-all duration-300"
                        >
                            {/* Facility Image */}
                            <div className="h-48 bg-gradient-to-br from-dark-800 to-dark-700 relative overflow-hidden">
                                {fac.imageUrl ? (
                                    <img
                                        src={fac.imageUrl}
                                        alt={fac.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                )}
                                <div className="absolute bottom-4 left-4 bg-dark-900/80 backdrop-blur px-3 py-1 rounded-lg text-sm font-semibold border border-white/10 text-primary">
                                    {fac.courts?.length || 0} Sân
                                </div>
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-black text-white group-hover:text-primary transition-colors truncate pr-4">
                                        {fac.name}
                                    </h3>
                                    <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg border border-white/10 shrink-0">
                                        <Star size={14} className="text-primary fill-primary" />
                                        <span className="text-xs font-black text-white">4.8</span>
                                    </div>
                                </div>
                                <p className="text-gray-400 flex items-center gap-1 text-sm">
                                    <MapPin size={14} /> {fac.address}
                                </p>

                                <div className="flex items-center gap-4 text-xs text-gray-400 border-t border-white/5 pt-4">
                                    <span className="flex items-center gap-1">
                                        <Clock size={14} /> {fac.openTime?.slice(0, 5) || "00:00"} - {fac.closeTime?.slice(0, 5) || "00:00"}
                                    </span>
                                </div>

                                <Link
                                    to={`/facility/${fac.facilityID}`}
                                    className="w-full flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-xl group-hover:bg-primary group-hover:text-black font-semibold transition-all"
                                >
                                    Đặt sân ngay <ArrowRight size={18} />
                                </Link>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Home;
